import { BadRequestException, ConflictException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { pgError } from '../../test/utils/pg-error.js';
import {
  type Reservation,
  ReservationStatus as E,
} from '../database/entities/reservation.entity.js';
import { RoomStatus } from '../database/entities/room.entity.js';
import type { ReservationsService } from '../reservations/reservations.service.js';
import type { RoomsService } from '../rooms/rooms.service.js';
import type { StockService } from '../stock/stock.service.js';
import { ReceptionService } from './reception.service.js';

function crear(reserva: object, transaction = vi.fn()) {
  const reservations = {
    findOneOrFail: vi.fn().mockResolvedValue(reserva),
    findOne: vi.fn().mockResolvedValue(reserva),
    setStatus: vi.fn(),
  };
  const rooms = {
    updateStatus: vi.fn(),
    assertReservable: vi.fn((id: number) =>
      Promise.resolve({ id, number: `30${id}`, roomType: { capacity: 2 } }),
    ),
  };
  const stock = { consumptionsOf: vi.fn().mockResolvedValue([]) };
  const service = new ReceptionService(
    { manager: { transaction } } as unknown as Repository<Reservation>,
    reservations as unknown as ReservationsService,
    rooms as unknown as RoomsService,
    stock as unknown as StockService,
  );
  return { service, reservations, rooms };
}

const base = {
  id: 1,
  roomId: 4,
  guests: 2,
  checkIn: '2026-12-14',
  checkOut: '2026-12-16',
  total: 100,
  cancellationFee: 0,
};

describe('ReceptionService', () => {
  it('check-in pasa a en curso y ocupa la habitación', async () => {
    const { service, reservations, rooms } = crear({
      ...base,
      status: E.CONFIRMADA,
    });
    await service.checkIn(1, '2026-12-14');
    expect(reservations.setStatus).toHaveBeenCalledWith(
      expect.anything(),
      E.EN_CURSO,
    );
    expect(rooms.updateStatus).toHaveBeenCalledWith(4, RoomStatus.OCUPADA);
  });

  it('no deja hacer check-in antes de la llegada', async () => {
    const { service } = crear({ ...base, status: E.CONFIRMADA });
    await expect(service.checkIn(1, '2026-12-13')).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('check-out finaliza y manda la habitación a limpieza', async () => {
    const { service, rooms } = crear({ ...base, status: E.EN_CURSO });
    const cuenta = await service.checkOut(1);
    expect(rooms.updateStatus).toHaveBeenCalledWith(4, RoomStatus.EN_LIMPIEZA);
    expect(cuenta.total).toBe(100);
  });

  it('cambia de habitación y actualiza los estados si está en curso', async () => {
    const { service, rooms } = crear({ ...base, status: E.EN_CURSO });
    await service.changeRoom(1, 7);
    expect(rooms.updateStatus).toHaveBeenCalledWith(4, RoomStatus.EN_LIMPIEZA);
    expect(rooms.updateStatus).toHaveBeenCalledWith(7, RoomStatus.OCUPADA);
  });

  it('rechaza cambios de habitación inválidos', async () => {
    await expect(
      crear({ ...base, status: E.PENDIENTE }).service.changeRoom(1, 7),
    ).rejects.toBeInstanceOf(ConflictException);
    await expect(
      crear({ ...base, status: E.CONFIRMADA }).service.changeRoom(1, 4),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      crear({ ...base, guests: 3, status: E.CONFIRMADA }).service.changeRoom(
        1,
        7,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      crear(
        { ...base, status: E.CONFIRMADA },
        vi.fn().mockRejectedValue(pgError('23P01')),
      ).service.changeRoom(1, 7),
    ).rejects.toThrow('ocupada en esas fechas');
    await expect(
      crear(
        { ...base, status: E.CONFIRMADA },
        vi.fn().mockRejectedValue(new Error('x')),
      ).service.changeRoom(1, 7),
    ).rejects.toThrow('x');
  });

  it('la cuenta valida al dueño cuando la pide un usuario', async () => {
    const { service, reservations } = crear({ ...base, status: E.EN_CURSO });
    await service.account(1, { sub: 1 } as never);
    expect(reservations.findOne).toHaveBeenCalled();
  });
});
