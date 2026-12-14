import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import type { Repository } from 'typeorm';
import { ReservationStatus } from '../database/entities/reservation.entity.js';
import {
  type Consumption,
  RoomStock,
  type StockItem,
  StockKind,
} from '../database/entities/stock.entity.js';
import type { RoomsService } from '../rooms/rooms.service.js';
import { StockService } from './stock.service.js';

const agua = { id: 3, name: 'Agua', kind: StockKind.MINIBAR, price: 5000 };
const enCurso = { id: 1, roomId: 4, status: ReservationStatus.EN_CURSO };

/** Manager falso: devuelve la reserva, el artículo y la fila de existencias. */
function manager(
  reserva: object | null,
  item: object | null,
  fila: object | null,
) {
  const m = {
    findOneBy: vi.fn((ent: { name: string }) =>
      Promise.resolve(ent.name === 'Reservation' ? reserva : item),
    ),
    getRepository: () => ({
      createQueryBuilder: () => {
        const qb = {
          setLock: () => qb,
          where: () => qb,
          getOne: () => Promise.resolve(fila),
        };
        return qb;
      },
    }),
    update: vi.fn(),
    create: vi.fn((_e: unknown, v: object) => v),
    save: vi.fn((v: object) => Promise.resolve({ id: 10, ...v })),
  };
  return m;
}

function crear(
  m: ReturnType<typeof manager> | object = {},
  extra: object = {},
) {
  const stock = {
    manager: { transaction: (fn: (x: unknown) => unknown) => fn(m) },
    ...extra,
  };
  return new StockService(
    {
      existsBy: vi.fn().mockResolvedValue(true),
    } as unknown as Repository<StockItem>,
    stock as unknown as Repository<RoomStock>,
    {} as Repository<Consumption>,
    { findOne: vi.fn() } as unknown as RoomsService,
  );
}

describe('StockService', () => {
  it('descuenta la existencia y carga el consumo con el precio del momento', async () => {
    const m = manager(enCurso, agua, { roomId: 4, itemId: 3, quantity: 4 });
    const res = await crear(m).consume(1, { itemId: 3, quantity: 2 });
    expect(m.update).toHaveBeenCalledWith(
      RoomStock,
      { roomId: 4, itemId: 3 },
      { quantity: 2 },
    );
    expect(res).toMatchObject({ reservationId: 1, roomId: 4, unitPrice: 5000 });
  });

  it('rechaza consumos que no se pueden cargar', async () => {
    const casos: [ReturnType<typeof manager>, unknown][] = [
      [manager(null, agua, null), NotFoundException],
      [
        manager(
          { ...enCurso, status: ReservationStatus.CONFIRMADA },
          agua,
          null,
        ),
        ConflictException,
      ],
      [manager(enCurso, null, null), NotFoundException],
      [
        manager(enCurso, { ...agua, kind: StockKind.TOALLA }, null),
        BadRequestException,
      ],
      [manager(enCurso, agua, { quantity: 1 }), ConflictException],
      [manager(enCurso, agua, null), ConflictException],
    ];
    for (const [m, error] of casos) {
      await expect(
        crear(m).consume(1, { itemId: 3, quantity: 2 }),
      ).rejects.toBeInstanceOf(error);
    }
  });

  it('marca como bajas las existencias en el mínimo', async () => {
    const service = crear(
      {},
      {
        find: vi.fn().mockResolvedValue([
          { itemId: 1, quantity: 1, minQuantity: 1 },
          { itemId: 2, quantity: 5, minQuantity: 1 },
        ]),
      },
    );
    const res = await service.roomStock(4);
    expect(res.map((r) => r.low)).toEqual([true, false]);
  });

  it('al ajustar conserva el mínimo si no se envía', async () => {
    const save = vi.fn();
    const service = crear(
      {},
      {
        findOneBy: vi.fn().mockResolvedValue({ minQuantity: 2 }),
        save,
        find: vi.fn().mockResolvedValue([]),
      },
    );
    await service.setStock(4, 3, { quantity: 6 });
    expect(save).toHaveBeenCalledWith({
      roomId: 4,
      itemId: 3,
      quantity: 6,
      minQuantity: 2,
    });
  });
});
