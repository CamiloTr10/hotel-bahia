import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type FindOptionsWhere, Repository } from 'typeorm';
import {
  PG_FOREIGN_KEY_VIOLATION,
  PG_UNIQUE_VIOLATION,
  rethrowAsConflict,
} from '../common/db-errors.js';
import { Room, RoomStatus } from '../database/entities/room.entity.js';
import { RoomTypesService } from '../room-types/room-types.service.js';
import { CreateRoomDto } from './dto/create-room.dto.js';
import { FilterRoomsDto } from './dto/filter-rooms.dto.js';
import { UpdateRoomDto } from './dto/update-room.dto.js';
import { isReservable } from './room-rules.js';

const NUMERO_REPETIDO = {
  [PG_UNIQUE_VIOLATION]: 'Ya existe una habitación con ese número',
};

@Injectable()
export class RoomsService {
  constructor(
    @InjectRepository(Room) private readonly repo: Repository<Room>,
    private readonly roomTypes: RoomTypesService,
  ) {}

  findAll({ status, typeId }: FilterRoomsDto) {
    // TypeORM 1 no acepta undefined en el where, solo se ponen los filtros que llegan
    const where: FindOptionsWhere<Room> = {};
    if (status) where.status = status;
    if (typeId) where.roomTypeId = typeId;
    return this.repo.find({
      where,
      relations: { roomType: true },
      order: { number: 'ASC' },
    });
  }

  async findOne(id: number) {
    const room = await this.repo.findOne({
      where: { id },
      relations: { roomType: true },
    });
    if (!room) throw new NotFoundException(`No existe la habitación ${id}`);
    return room;
  }

  async create(dto: CreateRoomDto) {
    await this.roomTypes.findOne(dto.roomTypeId);
    try {
      const saved = await this.repo.save(this.repo.create(dto));
      return this.findOne(saved.id);
    } catch (err) {
      rethrowAsConflict(err, NUMERO_REPETIDO);
    }
  }

  async update(id: number, dto: UpdateRoomDto) {
    const room = await this.findOne(id);
    if (Object.keys(dto).length === 0) return room;
    if (dto.roomTypeId !== undefined)
      await this.roomTypes.findOne(dto.roomTypeId);
    try {
      await this.repo.update(id, dto);
    } catch (err) {
      rethrowAsConflict(err, NUMERO_REPETIDO);
    }
    return this.findOne(id);
  }

  async updateStatus(id: number, status: RoomStatus) {
    const room = await this.findOne(id);
    room.status = status;
    await this.repo.update(id, { status });
    return room;
  }

  async remove(id: number) {
    const room = await this.findOne(id);
    try {
      await this.repo.remove(room);
    } catch (err) {
      rethrowAsConflict(err, {
        [PG_FOREIGN_KEY_VIOLATION]:
          'No se puede borrar: la habitación tiene reservas',
      });
    }
  }

  /** Para reservas (RF-03): devuelve la habitación o 409 si está en mantenimiento. */
  async assertReservable(id: number) {
    const room = await this.findOne(id);
    if (!isReservable(room.status)) {
      throw new ConflictException(
        `La habitación ${room.number} está en mantenimiento`,
      );
    }
    return room;
  }
}
