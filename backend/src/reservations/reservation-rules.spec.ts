import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types.js';
import { ReservationStatus as E } from '../database/entities/reservation.entity.js';
import { UserRole } from '../database/entities/user.entity.js';
import {
  esPersonal,
  validarCapacidad,
  validarDueno,
  validarFechas,
  validarTransicion,
} from './reservation-rules.js';

const usuario = (role: UserRole, sub = 5) => ({ sub, role }) as AuthUser;

describe('reglas de reservas', () => {
  it('valida el rango de fechas', () => {
    const hoy = '2026-12-14';
    expect(() => validarFechas('2026-12-20', '2026-12-22', hoy)).not.toThrow();
    expect(() => validarFechas('2026-12-14', '2026-12-15', hoy)).not.toThrow();
    for (const [a, b] of [
      ['2026-12-20', '2026-12-20'],
      ['2026-12-22', '2026-12-20'],
      ['2026-12-13', '2026-12-15'],
      ['2026-12-20', '2027-01-25'],
    ]) {
      expect(() => validarFechas(a, b, hoy)).toThrow(BadRequestException);
    }
  });

  it('valida la capacidad', () => {
    expect(() => validarCapacidad(3, 3)).not.toThrow();
    expect(() => validarCapacidad(4, 3)).toThrow(BadRequestException);
  });

  it('solo permite las transiciones del flujo', () => {
    expect(() => validarTransicion(E.PENDIENTE, E.CONFIRMADA)).not.toThrow();
    expect(() => validarTransicion(E.CONFIRMADA, E.EN_CURSO)).not.toThrow();
    expect(() => validarTransicion(E.EN_CURSO, E.FINALIZADA)).not.toThrow();
    expect(() => validarTransicion(E.CANCELADA, E.CONFIRMADA)).toThrow(
      ConflictException,
    );
    expect(() => validarTransicion(E.PENDIENTE, E.EN_CURSO)).toThrow(
      ConflictException,
    );
  });

  it('el huésped solo opera sus reservas, el personal todas', () => {
    expect(esPersonal(usuario(UserRole.RECEPCIONISTA))).toBe(true);
    expect(esPersonal(usuario(UserRole.HUESPED))).toBe(false);
    expect(() => validarDueno(usuario(UserRole.HUESPED, 5), 5)).not.toThrow();
    expect(() => validarDueno(usuario(UserRole.ADMIN, 1), 5)).not.toThrow();
    expect(() => validarDueno(usuario(UserRole.HUESPED, 6), 5)).toThrow(
      ForbiddenException,
    );
  });
});
