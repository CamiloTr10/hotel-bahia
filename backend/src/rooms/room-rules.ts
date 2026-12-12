import { RoomStatus } from '../database/entities/room.entity.js';

// RF-04: una habitación en mantenimiento no se puede reservar.
// Ocupada o en limpieza sí, porque la reserva es para fechas futuras.
export function isReservable(status: RoomStatus): boolean {
  return status !== RoomStatus.EN_MANTENIMIENTO;
}
