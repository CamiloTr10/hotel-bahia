import { Type } from 'class-transformer';
import { IsInt, IsOptional, Matches, Min } from 'class-validator';
import { FECHA, FECHA_MSG } from './create-reservation.dto.js';

export class AvailabilityQueryDto {
  @Matches(FECHA, { message: `checkIn ${FECHA_MSG}` })
  checkIn: string;

  @Matches(FECHA, { message: `checkOut ${FECHA_MSG}` })
  checkOut: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  guests?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  typeId?: number;
}

export class CalendarQueryDto {
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, { message: 'month debe ser AAAA-MM' })
  month: string;
}
