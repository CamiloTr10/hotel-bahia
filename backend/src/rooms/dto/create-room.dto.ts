import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Matches, Min } from 'class-validator';
import { RoomStatus } from '../../database/entities/room.entity.js';

export class CreateRoomDto {
  @Matches(/^\d{3,4}$/, {
    message: 'number debe tener 3 o 4 dígitos, por ejemplo 204',
  })
  number: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  floor: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  roomTypeId: number;

  @IsOptional()
  @IsEnum(RoomStatus)
  status?: RoomStatus;
}
