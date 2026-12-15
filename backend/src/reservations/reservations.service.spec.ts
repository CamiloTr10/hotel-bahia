import { ConflictException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { pgError } from '../../test/utils/pg-error.js';
import type { AuthUser } from '../auth/auth.types.js';
import {
  type Reservation,
  ReservationStatus as E,
} from '../database/entities/reservation.entity.js';
import type { Room } from '../database/entities/room.entity.js';
import type { Season } from '../database/entities/season.entity.js';
import { UserRole } from '../database/entities/user.entity.js';
import type { RoomTypesService } from '../room-types/room-types.service.js';
import type { RoomsService } from '../rooms/rooms.service.js';
import { ReservationsService } from './reservations.service.js';

const huesped = { sub: 7, role: UserRole.HUESPED } as AuthUser;
const doble = { id: 2, name: 'Doble', capacity: 3, baseRate: 100000 };
const sencilla = { id: 1, name: 'Sencilla', capacity: 1, baseRate: 50000 };
const hab = (id: number, tipo = doble) =>
  ({ id, number: `20${id}`, roomTypeId: tipo.id, roomType: tipo }) as Room;

function crear(repo: object = {}, extra: { rooms?: object } = {}) {
  const seasons = { find: vi.fn().mockResolvedValue([]) };
  const rooms = {
    assertReservable: vi.fn((id: number) => Promise.resolve(hab(id))),
    ...extra.rooms,
  };
  const roomTypes = { findOne: vi.fn().mockResolvedValue(doble) };
  const service = new ReservationsService(
    repo as Repository<Reservation>,
    {} as Repository<Room>,
    seasons as unknown as Repository<Season>,
    rooms as unknown as RoomsService,
    roomTypes as unknown as RoomTypesService,
  );
  return { service, rooms };
}

// fechas lejanas para que la validación de "no en el pasado" no moleste
const pedido = {
  roomTypeId: 2,
  checkIn: '2030-03-10',
  checkOut: '2030-03-12',
  guests: 2,
};

describe('ReservationsService', () => {
  it('agrupa la disponibilidad por tipo y descarta los que no caben', async () => {
    const { service } = crear();
    vi.spyOn(service, 'libres').mockResolvedValue([
      hab(1),
      hab(2),
      hab(9, sencilla),
    ]);
    const res = await service.availability({
      checkIn: pedido.checkIn,
      checkOut: pedido.checkOut,
      guests: 2,
    });
    expect(res).toHaveLength(1);
    expect(res[0]).toMatchObject({ available: 2, nights: 2, total: 200000 });
  });

  it('crea la reserva pendiente en una habitación libre con su total', async () => {
    const save = vi.fn((r: Reservation) => Promise.resolve({ ...r, id: 3 }));
    const { service } = crear({
      create: vi.fn((r: object) => r),
      save,
      findOne: vi.fn().mockResolvedValue({ id: 3 }),
    });
    vi.spyOn(service, 'libres').mockResolvedValue([hab(4)]);
    await service.create(huesped, pedido);
    expect(save.mock.calls[0][0]).toMatchObject({
      userId: 7,
      roomId: 4,
      total: 200000,
    });
  });

  it('si el código sale repetido intenta con otro', async () => {
    const save = vi
      .fn()
      .mockRejectedValueOnce(pgError('23505'))
      .mockResolvedValueOnce({ id: 3 });
    const { service } = crear({
      create: vi.fn((r: object) => r),
      save,
      findOne: vi.fn().mockResolvedValue({ id: 3 }),
    });
    vi.spyOn(service, 'libres').mockResolvedValue([hab(4)]);
    await service.create(huesped, pedido);
    expect(save).toHaveBeenCalledTimes(2);
  });

  it('sin habitaciones libres responde 409', async () => {
    const { service } = crear();
    vi.spyOn(service, 'libres').mockResolvedValue([]);
    await expect(service.create(huesped, pedido)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('habitación pedida de otro tipo u ocupada responde 409', async () => {
    const { service } = crear(
      {},
      {
        rooms: {
          assertReservable: vi.fn().mockResolvedValue(hab(9, sencilla)),
        },
      },
    );
    await expect(
      service.create(huesped, { ...pedido, roomId: 9 }),
    ).rejects.toThrow('no es del tipo pedido');

    const otro = crear();
    vi.spyOn(otro.service, 'libres').mockResolvedValue([hab(5)]);
    await expect(
      otro.service.create(huesped, { ...pedido, roomId: 4 }),
    ).rejects.toThrow('ya está reservada');
  });

  it('si la base detecta el solapamiento al confirmar responde 409', async () => {
    const reserva = { id: 1, userId: 7, roomId: 4, status: E.PENDIENTE };
    const { service } = crear({
      findOne: vi.fn().mockResolvedValue(reserva),
      manager: { transaction: vi.fn().mockRejectedValue(pgError('23P01')) },
    });
    await expect(service.confirm(1, huesped)).rejects.toThrow(
      'ya fue reservada',
    );
  });

  it('cancelar una pendiente no cobra; una confirmada a última hora cobra una noche', async () => {
    const update = vi.fn();
    const base = {
      id: 1,
      userId: 7,
      checkIn: '2030-03-10',
      room: { roomType: doble },
    };
    const pendiente = crear({
      findOne: vi.fn().mockResolvedValue({ ...base, status: E.PENDIENTE }),
      update,
    });
    await pendiente.service.cancel(1, huesped);
    expect(update).toHaveBeenLastCalledWith(1, {
      status: E.CANCELADA,
      cancellationFee: 0,
    });

    const confirmada = crear({
      findOne: vi.fn().mockResolvedValue({ ...base, status: E.CONFIRMADA }),
      update,
    });
    await confirmada.service.cancel(
      1,
      huesped,
      new Date('2030-03-09T12:00:00Z'),
    );
    expect(update).toHaveBeenLastCalledWith(1, {
      status: E.CANCELADA,
      cancellationFee: 100000,
    });
  });
});
