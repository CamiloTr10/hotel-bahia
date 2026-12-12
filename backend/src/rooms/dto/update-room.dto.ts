import { OmitType, PartialType } from '@nestjs/mapped-types';
import { IsEnum } from 'class-validator';
import { RoomStatus } from '../../database/entities/room.entity.js';
import { CreateRoomDto } from './create-room.dto.js';

// El estado se cambia con su propia ruta (PATCH /rooms/:id/status)
export class UpdateRoomDto extends PartialType(
  OmitType(CreateRoomDto, ['status'] as const),
) {}

export class UpdateRoomStatusDto {
  @IsEnum(RoomStatus)
  status: RoomStatus;
}
