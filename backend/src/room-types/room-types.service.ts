import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoomType } from '../database/entities/room-type.entity.js';
import { FilterRoomTypesDto } from './dto/filter-room-types.dto.js';
import { buildRoomTypeWhere } from './room-types.filters.js';

@Injectable()
export class RoomTypesService {
  constructor(@InjectRepository(RoomType) private readonly repo: Repository<RoomType>) {}

  findAll(filters: FilterRoomTypesDto) {
    return this.repo.find({
      where: buildRoomTypeWhere(filters),
      order: { baseRate: 'ASC' },
    });
  }

  async findOne(id: number) {
    const type = await this.repo.findOneBy({ id });
    if (!type) throw new NotFoundException(`No existe el tipo de habitación ${id}`);
    return type;
  }
}
