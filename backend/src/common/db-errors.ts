import { ConflictException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';

// Códigos de error de PostgreSQL que nos interesan
export const PG_UNIQUE_VIOLATION = '23505';
export const PG_FOREIGN_KEY_VIOLATION = '23503';

export function pgCode(err: unknown): string | undefined {
  if (err instanceof QueryFailedError) {
    return (err.driverError as { code?: string }).code;
  }
  return undefined;
}

/** Convierte una violación de restricción de la base en un 409 con mensaje claro. */
export function rethrowAsConflict(
  err: unknown,
  messages: Record<string, string>,
): never {
  const code = pgCode(err);
  if (code && messages[code]) throw new ConflictException(messages[code]);
  throw err;
}
