import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';

const cuentas = {
  admin: ['admin@hotelbahia.test', 'SEED_ADMIN_PASSWORD'],
  recepcion: ['recepcion@hotelbahia.test', 'SEED_RECEPCION_PASSWORD'],
  huesped: ['huesped@hotelbahia.test', 'SEED_HUESPED_PASSWORD'],
} as const;

/** Inicia sesión con un usuario del seed y devuelve el header Authorization. */
export async function bearer(
  app: INestApplication<App>,
  quien: keyof typeof cuentas,
) {
  const [email, env] = cuentas[quien];
  const res = await request(app.getHttpServer())
    .post('/auth/login')
    .send({ email, password: process.env[env] })
    .expect(200);
  return `Bearer ${(res.body as { accessToken: string }).accessToken}`;
}
