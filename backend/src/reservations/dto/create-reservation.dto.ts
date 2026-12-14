import { IsInt, IsOptional, Matches, Min } from 'class-validator';

export const FECHA = /^\d{4}-\d{2}-\d{2}$/;
export const FECHA_MSG = 'debe tener el formato AAAA-MM-DD';

export class CreateReservationDto {
  @IsInt()
  @Min(1)
  roomTypeId: number;

  @Matches(FECHA, { message: `checkIn ${FECHA_MSG}` })
  checkIn: string;

  @Matches(FECHA, { message: `checkOut ${FECHA_MSG}` })
  checkOut: string;

  @IsInt()
  @Min(1)
  guests: number;

  // opcional: recepción puede escoger la habitación exacta
  @IsOptional()
  @IsInt()
  @Min(1)
  roomId?: number;
}
