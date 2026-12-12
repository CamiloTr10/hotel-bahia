import { ConflictException } from '@nestjs/common';
import { pgError } from '../../test/utils/pg-error.js';
import { PG_UNIQUE_VIOLATION, pgCode, rethrowAsConflict } from './db-errors.js';

describe('errores de la base', () => {
  it('lee el código de PostgreSQL', () => {
    expect(pgCode(pgError('23505'))).toBe('23505');
    expect(pgCode(new Error('otra cosa'))).toBeUndefined();
  });

  it('convierte el código conocido en 409 con el mensaje dado', () => {
    expect(() =>
      rethrowAsConflict(pgError(PG_UNIQUE_VIOLATION), {
        [PG_UNIQUE_VIOLATION]: 'repetido',
      }),
    ).toThrow(new ConflictException('repetido'));
  });

  it('deja pasar los errores que no conoce', () => {
    const err = pgError('99999');
    expect(() =>
      rethrowAsConflict(err, { [PG_UNIQUE_VIOLATION]: 'repetido' }),
    ).toThrow(err);
  });
});
