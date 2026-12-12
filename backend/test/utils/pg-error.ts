import { QueryFailedError } from 'typeorm';

// Simula el error que lanza TypeORM cuando PostgreSQL rechaza una consulta
export function pgError(code: string) {
  return new QueryFailedError(
    'INSERT ...',
    [],
    Object.assign(new Error('pg'), { code }),
  );
}
