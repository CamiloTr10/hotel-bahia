import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { pgCode } from '../common/db-errors.js';
import {
  Reservation,
  ReservationStatus as E,
} from '../database/entities/reservation.entity.js';
import { RoomStatus } from '../database/entities/room.entity.js';
import { hoyColombia } from '../reservations/pricing.js';
import {
  PG_EXCLUSION_VIOLATION,
  ReservationsService,
} from '../reservations/reservations.service.js';
import { validarCapacidad } from '../reservations/reservation-rules.js';
import { RoomsService } from '../rooms/rooms.service.js';
import { StockService } from '../stock/stock.service.js';
import { armarCuenta } from './account.js';
import type { AuthUser } from '../auth/auth.types.js';

// Recepción (RF-06)
@Injectable()
export class ReceptionService {
  constructor(
    @InjectRepository(Reservation)
    private readonly repo: Repository<Reservation>,
    private readonly reservations: ReservationsService,
    private readonly rooms: RoomsService,
    private readonly stock: StockService,
  ) {}

  async checkIn(id: number, hoy = hoyColombia()) {
    const reserva = await this.reservations.findOneOrFail(id);
    if (reserva.checkIn > hoy) {
      throw new ConflictException(
        `El check-in de esta reserva es desde el ${reserva.checkIn}`,
      );
    }
    await this.reservations.setStatus(reserva, E.EN_CURSO);
    await this.rooms.updateStatus(reserva.roomId, RoomStatus.OCUPADA);
    return this.reservations.findOneOrFail(id);
  }

  async checkOut(id: number) {
    const reserva = await this.reservations.findOneOrFail(id);
    await this.reservations.setStatus(reserva, E.FINALIZADA);
    await this.rooms.updateStatus(reserva.roomId, RoomStatus.EN_LIMPIEZA);
    return this.account(id);
  }

  /** Mueve la reserva a otra habitación; la base sigue impidiendo solapamientos. */
  async changeRoom(id: number, roomId: number) {
    const reserva = await this.reservations.findOneOrFail(id);
    if (![E.CONFIRMADA, E.EN_CURSO].includes(reserva.status)) {
      throw new ConflictException(
        'Solo se cambia de habitación una reserva confirmada o en curso',
      );
    }
    if (reserva.roomId === roomId) {
      throw new BadRequestException('La reserva ya está en esa habitación');
    }
    const nueva = await this.rooms.assertReservable(roomId);
    validarCapacidad(reserva.guests, nueva.roomType.capacity);
    try {
      await this.repo.manager.transaction(async (m) => {
        await m.query('SELECT id FROM rooms WHERE id = $1 FOR UPDATE', [
          roomId,
        ]);
        await m.update(Reservation, id, { roomId });
      });
    } catch (err) {
      if (pgCode(err) === PG_EXCLUSION_VIOLATION) {
        throw new ConflictException(
          `La habitación ${nueva.number} está ocupada en esas fechas`,
        );
      }
      throw err;
    }
    if (reserva.status === E.EN_CURSO) {
      await this.rooms.updateStatus(reserva.roomId, RoomStatus.EN_LIMPIEZA);
      await this.rooms.updateStatus(roomId, RoomStatus.OCUPADA);
    }
    return this.reservations.findOneOrFail(id);
  }

  async account(id: number, user?: AuthUser) {
    const reserva = user
      ? await this.reservations.findOne(id, user)
      : await this.reservations.findOneOrFail(id);
    return armarCuenta(reserva, await this.stock.consumptionsOf(id));
  }
}
