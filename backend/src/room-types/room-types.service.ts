import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  PG_FOREIGN_KEY_VIOLATION,
  PG_UNIQUE_VIOLATION,
  rethrowAsConflict,
} from '../common/db-errors.js';
import { RoomType } from '../database/entities/room-type.entity.js';
import { CreateRoomTypeDto } from './dto/create-room-type.dto.js';
import { FilterRoomTypesDto } from './dto/filter-room-types.dto.js';
import { UpdateRoomTypeDto } from './dto/update-room-type.dto.js';
import { buildRoomTypeWhere } from './room-types.filters.js';

const NOMBRE_REPETIDO = {
  [PG_UNIQUE_VIOLATION]: 'Ya existe un tipo de habitación con ese nombre',
};

@Injectable()
export class RoomTypesService {
  constructor(
    @InjectRepository(RoomType) private readonly repo: Repository<RoomType>,
  ) {}

  findAll(filters: FilterRoomTypesDto) {
    return this.repo.find({
      where: buildRoomTypeWhere(filters),
      order: { baseRate: 'ASC' },
    });
  }

  async findOne(id: number) {
    const type = await this.repo.findOneBy({ id });
    if (!type)
      throw new NotFoundException(`No existe el tipo de habitación ${id}`);
    return type;
  }

  async create(dto: CreateRoomTypeDto) {
    try {
      return await this.repo.save(this.repo.create(dto));
    } catch (err) {
      rethrowAsConflict(err, NOMBRE_REPETIDO);
    }
  }

  async update(id: number, dto: UpdateRoomTypeDto) {
    const type = await this.findOne(id);
    try {
      return await this.repo.save(this.repo.merge(type, dto));
    } catch (err) {
      rethrowAsConflict(err, NOMBRE_REPETIDO);
    }
  }

  async remove(id: number) {
    const type = await this.findOne(id);
    try {
      await this.repo.remove(type);
    } catch (err) {
      rethrowAsConflict(err, {
        [PG_FOREIGN_KEY_VIOLATION]:
          'No se puede borrar: hay habitaciones de este tipo',
      });
    }
  }
}
