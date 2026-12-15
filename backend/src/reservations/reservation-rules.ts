import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types.js';
import { ReservationStatus as E } from '../database/entities/reservation.entity.js';
import { UserRole } from '../database/entities/user.entity.js';
import { noches } from './pricing.js';

export const MAX_NOCHES = 30;

export const esPersonal = (u: Pick<AuthUser, 'role'>) =>
  u.role === UserRole.ADMIN || u.role === UserRole.RECEPCIONISTA;

/** RF-03: fechas válidas, desde hoy y máximo 30 noches. */
export function validarFechas(checkIn: string, checkOut: string, hoy: string) {
  if (checkOut <= checkIn) {
    throw new BadRequestException('La salida debe ser después de la llegada');
  }
  if (checkIn < hoy) {
    throw new BadRequestException('La llegada no puede ser en el pasado');
  }
  if (noches(checkIn, checkOut) > MAX_NOCHES) {
    throw new BadRequestException(`Máximo ${MAX_NOCHES} noches por reserva`);
  }
}

export function validarCapacidad(guests: number, capacidad: number) {
  if (guests > capacidad) {
    throw new BadRequestException(
      `Este tipo de habitación admite máximo ${capacidad} huéspedes`,
    );
  }
}

// De qué estado se puede pasar a cuál
const TRANSICIONES: Record<E, E[]> = {
  [E.PENDIENTE]: [E.CONFIRMADA, E.CANCELADA],
  [E.CONFIRMADA]: [E.EN_CURSO, E.CANCELADA],
  [E.EN_CURSO]: [E.FINALIZADA],
  [E.FINALIZADA]: [],
  [E.CANCELADA]: [],
};

const NOMBRES: Record<E, string> = {
  [E.PENDIENTE]: 'pendiente',
  [E.CONFIRMADA]: 'confirmada',
  [E.EN_CURSO]: 'en curso',
  [E.FINALIZADA]: 'finalizada',
  [E.CANCELADA]: 'cancelada',
};

export function validarTransicion(actual: E, nuevo: E) {
  if (!TRANSICIONES[actual].includes(nuevo)) {
    throw new ConflictException(
      `Una reserva ${NOMBRES[actual]} no puede pasar a ${NOMBRES[nuevo]}`,
    );
  }
}

/** El huésped solo ve y opera sus reservas; recepción y admin, todas. */
export function validarDueno(user: AuthUser, userId: number) {
  if (!esPersonal(user) && user.sub !== userId) {
    throw new ForbiddenException('Esta reserva no es tuya');
  }
}
