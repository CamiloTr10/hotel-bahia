import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ReservationStatus } from '../../database/entities/reservation.entity.js';

export class FilterReservationsDto {
  @IsOptional()
  @IsEnum(ReservationStatus)
  status?: ReservationStatus;

  @IsOptional()
  @IsString()
  code?: string;
}
