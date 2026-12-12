import { BadRequestException } from '@nestjs/common';
import {
  Between,
  type FindOptionsWhere,
  LessThanOrEqual,
  MoreThanOrEqual,
} from 'typeorm';
import type { RoomType } from '../database/entities/room-type.entity.js';
import type { FilterRoomTypesDto } from './dto/filter-room-types.dto.js';

export function buildRoomTypeWhere(
  f: FilterRoomTypesDto,
): FindOptionsWhere<RoomType> {
  const { guests, typeId, minPrice, maxPrice } = f;
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    throw new BadRequestException('minPrice no puede ser mayor que maxPrice');
  }

  const where: FindOptionsWhere<RoomType> = {};
  if (guests !== undefined) where.capacity = MoreThanOrEqual(guests);
  if (typeId !== undefined) where.id = typeId;

  if (minPrice !== undefined && maxPrice !== undefined) {
    where.baseRate = Between(minPrice, maxPrice);
  } else if (minPrice !== undefined) {
    where.baseRate = MoreThanOrEqual(minPrice);
  } else if (maxPrice !== undefined) {
    where.baseRate = LessThanOrEqual(maxPrice);
  }
  return where;
}
