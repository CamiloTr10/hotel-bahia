import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type FindOptionsWhere, In, Repository } from 'typeorm';
import type { AuthUser } from '../auth/auth.types.js';
import { pgCode, PG_UNIQUE_VIOLATION } from '../common/db-errors.js';
import {
  ESTADOS_QUE_OCUPAN,
  Reservation,
  ReservationStatus as E,
} from '../database/entities/reservation.entity.js';
import { Room, RoomStatus } from '../database/entities/room.entity.js';
import { Season } from '../database/entities/season.entity.js';
import { RoomTypesService } from '../room-types/room-types.service.js';
import { RoomsService } from '../rooms/rooms.service.js';
import { AvailabilityQueryDto } from './dto/availability-query.dto.js';
import { CreateReservationDto } from './dto/create-reservation.dto.js';
import { FilterReservationsDto } from './dto/filter-reservations.dto.js';
import {
  calcularTotal,
  cargoCancelacion,
  generarCodigo,
  hoyColombia,
  noches,
  tarifaNoche,
} from './pricing.js';
import {
  validarCapacidad,
  validarDueno,
  validarFechas,
  validarTransicion,
} from './reservation-rules.js';

// Código de PostgreSQL cuando se viola la restricción anti-solapamiento
export const PG_EXCLUSION_VIOLATION = '23P01';

@Injectable()
export class ReservationsService {
  constructor(
    @InjectRepository(Reservation)
    private readonly repo: Repository<Reservation>,
    @InjectRepository(Room) private readonly roomRepo: Repository<Room>,
    @InjectRepository(Season) private readonly seasons: Repository<Season>,
    private readonly rooms: RoomsService,
    private readonly roomTypes: RoomTypesService,
  ) {}

  /**
   * Habitaciones sin reservas en esos estados que se crucen con el rango
   * y que no estén en mantenimiento.
   */
  libres(checkIn: string, checkOut: string, estados: E[], typeId?: number) {
    const q = this.roomRepo
      .createQueryBuilder('r')
      .innerJoinAndSelect('r.roomType', 't')
      .where('r.status <> :mant', { mant: RoomStatus.EN_MANTENIMIENTO })
      .andWhere(
        `NOT EXISTS (SELECT 1 FROM reservations x WHERE x.room_id = r.id
          AND x.status IN (:...estados)
          AND x.check_in < :checkOut AND x.check_out > :checkIn)`,
        { estados, checkIn, checkOut },
      )
      .orderBy('r.number', 'ASC');
    if (typeId) q.andWhere('r.room_type_id = :typeId', { typeId });
    return q.getMany();
  }

  /** RF-02: tipos con habitaciones libres en el rango y lo que costaría. */
  async availability({
    checkIn,
    checkOut,
    guests,
    typeId,
  }: AvailabilityQueryDto) {
    validarFechas(checkIn, checkOut, hoyColombia());
    const [libres, temporadas] = await Promise.all([
      this.libres(checkIn, checkOut, ESTADOS_QUE_OCUPAN, typeId),
      this.seasons.find(),
    ]);
    const porTipo = new Map<
      number,
      { roomType: Room['roomType']; rooms: Room[] }
    >();
    for (const room of libres) {
      if (guests && room.roomType.capacity < guests) continue;
      const grupo = porTipo.get(room.roomTypeId) ?? {
        roomType: room.roomType,
        rooms: [],
      };
      grupo.rooms.push(room);
      porTipo.set(room.roomTypeId, grupo);
    }
    return [...porTipo.values()].map(({ roomType, rooms }) => ({
      roomType,
      available: rooms.length,
      rooms: rooms.map((r) => ({ id: r.id, number: r.number })),
      nights: noches(checkIn, checkOut),
      total: calcularTotal(checkIn, checkOut, roomType.baseRate, temporadas),
    }));
  }

  /** RF-02: calendario del mes para recepción (reservas no canceladas por habitación). */
  async calendar(month: string) {
    const [y, m] = month.split('-').map(Number);
    const desde = `${month}-01`;
    const hasta = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10);
    const [rooms, reservas] = await Promise.all([
      this.roomRepo.find({
        relations: { roomType: true },
        order: { number: 'ASC' },
      }),
      this.repo
        .createQueryBuilder('x')
        .leftJoinAndSelect('x.user', 'u')
        .where('x.status <> :c', { c: E.CANCELADA })
        .andWhere('x.check_in < :hasta AND x.check_out > :desde', {
          desde,
          hasta,
        })
        .orderBy('x.check_in')
        .getMany(),
    ]);
    return {
      month,
      days: new Date(Date.UTC(y, m, 0)).getUTCDate(),
      rooms: rooms.map((room) => ({
        id: room.id,
        number: room.number,
        type: room.roomType?.name,
        status: room.status,
        reservations: reservas
          .filter((x) => x.roomId === room.id)
          .map((x) => ({
            id: x.id,
            code: x.code,
            checkIn: x.checkIn,
            checkOut: x.checkOut,
            status: x.status,
            guest: x.user?.name,
          })),
      })),
    };
  }

  async create(user: AuthUser, dto: CreateReservationDto) {
    validarFechas(dto.checkIn, dto.checkOut, hoyColombia());
    const tipo = await this.roomTypes.findOne(dto.roomTypeId);
    validarCapacidad(dto.guests, tipo.capacity);

    const room = dto.roomId
      ? await this.habitacionPedida(dto)
      : await this.escogerHabitacion(dto);

    const total = calcularTotal(
      dto.checkIn,
      dto.checkOut,
      tipo.baseRate,
      await this.seasons.find(),
    );

    // el código es único; si por azar se repite se intenta con otro
    for (let intento = 0; ; intento++) {
      try {
        const saved = await this.repo.save(
          this.repo.create({
            code: generarCodigo(),
            userId: user.sub,
            roomId: room.id,
            checkIn: dto.checkIn,
            checkOut: dto.checkOut,
            guests: dto.guests,
            total,
          }),
        );
        return this.findOneOrFail(saved.id);
      } catch (err) {
        if (pgCode(err) !== PG_UNIQUE_VIOLATION || intento >= 4) throw err;
      }
    }
  }

  private async habitacionPedida(dto: CreateReservationDto) {
    const room = await this.rooms.assertReservable(dto.roomId!);
    if (room.roomTypeId !== dto.roomTypeId) {
      throw new ConflictException(
        `La habitación ${room.number} no es del tipo pedido`,
      );
    }
    const libres = await this.libres(
      dto.checkIn,
      dto.checkOut,
      ESTADOS_QUE_OCUPAN,
    );
    if (!libres.some((r) => r.id === room.id)) {
      throw new ConflictException(
        `La habitación ${room.number} ya está reservada en esas fechas`,
      );
    }
    return room;
  }

  /** Prefiere una habitación sin reservas pendientes para evitar choques al confirmar. */
  private async escogerHabitacion(dto: CreateReservationDto) {
    const sinNada = await this.libres(
      dto.checkIn,
      dto.checkOut,
      [...ESTADOS_QUE_OCUPAN, E.PENDIENTE],
      dto.roomTypeId,
    );
    const room =
      sinNada[0] ??
      (
        await this.libres(
          dto.checkIn,
          dto.checkOut,
          ESTADOS_QUE_OCUPAN,
          dto.roomTypeId,
        )
      )[0];
    if (!room) {
      throw new ConflictException(
        'No hay habitaciones de ese tipo disponibles en esas fechas',
      );
    }
    return room;
  }

  findMine(user: AuthUser) {
    return this.repo.find({
      where: { userId: user.sub },
      relations: { room: { roomType: true } },
      order: { checkIn: 'DESC' },
    });
  }

  findAll({ status, code }: FilterReservationsDto) {
    const where: FindOptionsWhere<Reservation> = {};
    if (status) where.status = status;
    if (code) where.code = code.trim().toUpperCase();
    return this.repo.find({
      where,
      relations: { room: { roomType: true }, user: true },
      order: { checkIn: 'ASC' },
      take: 200,
    });
  }

  async findOneOrFail(id: number) {
    const reserva = await this.repo.findOne({
      where: { id },
      relations: { room: { roomType: true }, user: true },
    });
    if (!reserva) throw new NotFoundException(`No existe la reserva ${id}`);
    return reserva;
  }

  async findOne(id: number, user: AuthUser) {
    const reserva = await this.findOneOrFail(id);
    validarDueno(user, reserva.userId);
    return reserva;
  }

  /**
   * Confirmar es donde se aparta la habitación. Si otra reserva ya la tomó
   * para esas fechas, la restricción de la base lo impide y respondemos 409 (RF-09).
   */
  async confirm(id: number, user: AuthUser) {
    const reserva = await this.findOne(id, user);
    validarTransicion(reserva.status, E.CONFIRMADA);
    await this.rooms.assertReservable(reserva.roomId);
    try {
      await this.repo.manager.transaction(async (m) => {
        // Bloquea la habitación: si dos confirman a la vez, la segunda espera a la
        // primera y luego choca con la restricción (sin esto PostgreSQL da deadlock)
        await m.query('SELECT id FROM rooms WHERE id = $1 FOR UPDATE', [
          reserva.roomId,
        ]);
        await m.update(
          Reservation,
          { id, status: E.PENDIENTE },
          { status: E.CONFIRMADA },
        );
      });
    } catch (err) {
      if (pgCode(err) === PG_EXCLUSION_VIOLATION) {
        throw new ConflictException(
          'La habitación ya fue reservada para esas fechas',
        );
      }
      throw err;
    }
    return this.findOneOrFail(id);
  }

  /** Sin cargo hasta 48 h antes; después se cobra la primera noche. */
  async cancel(id: number, user: AuthUser, ahora = new Date()) {
    const reserva = await this.findOne(id, user);
    validarTransicion(reserva.status, E.CANCELADA);
    const cargo =
      reserva.status === E.PENDIENTE
        ? 0
        : cargoCancelacion(
            reserva.checkIn,
            tarifaNoche(
              reserva.checkIn,
              reserva.room!.roomType.baseRate,
              await this.seasons.find(),
            ),
            ahora,
          );
    await this.repo.update(id, { status: E.CANCELADA, cancellationFee: cargo });
    return this.findOneOrFail(id);
  }

  /** Cambia el estado validando el flujo (lo usa recepción). */
  async setStatus(reserva: Reservation, nuevo: E) {
    validarTransicion(reserva.status, nuevo);
    await this.repo.update(reserva.id, { status: nuevo });
  }

  activasDeHabitacion(roomId: number) {
    return this.repo.find({
      where: { roomId, status: In(ESTADOS_QUE_OCUPAN) },
    });
  }
}
