import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { bearer } from './utils/auth.js';
import { createTestApp } from './utils/create-app.js';

describe('Autenticación (e2e)', () => {
  let app: INestApplication<App>;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('inicia sesión y devuelve el usuario con su rol', async () => {
    const token = await bearer(app, 'recepcion');
    const me = await http()
      .get('/auth/me')
      .set('Authorization', token)
      .expect(200);
    expect(me.body).toMatchObject({
      email: 'recepcion@hotelbahia.test',
      role: 'RECEPCIONISTA',
    });
  });

  it('rechaza una contraseña incorrecta', async () => {
    await http()
      .post('/auth/login')
      .send({ email: 'admin@hotelbahia.test', password: 'mala' })
      .expect(401);
  });

  it('registra un huésped nuevo y no permite repetir el correo', async () => {
    const email = `nuevo${Date.now()}@correo.test`;
    const res = await http()
      .post('/auth/register')
      .send({ name: 'Ana Pérez', email, password: 'secreta1' })
      .expect(201);
    expect((res.body as { user: { role: string } }).user.role).toBe('HUESPED');
    await http()
      .post('/auth/register')
      .send({ name: 'Ana', email, password: 'secreta1' })
      .expect(409);
  });

  it('sin token responde 401', async () => {
    await http().get('/auth/me').expect(401);
  });
});
