import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { bearer } from './utils/auth.js';
import { createTestApp } from './utils/create-app.js';
import { enDias } from './utils/fechas.js';

// RF-09: dos reservas simultáneas de la misma habitación y fechas, solo una se confirma
describe('Concurrencia de reservas (e2e)', () => {
  let app: INestApplication<App>;
  const http = () => request(app.getHttpServer());
  const base = 400 + (Date.now() % 150);
  const checkIn = enDias(base);
  const checkOut = enDias(base + 3);
  const habitacion = { roomTypeId: 1, roomId: 1, checkIn, checkOut, guests: 1 };

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('confirma solo una de dos reservas simultáneas', async () => {
    const [ana, recepcion] = await Promise.all([
      bearer(app, 'huesped'),
      bearer(app, 'recepcion'),
    ]);

    // dos personas dejan pendiente la misma habitación para las mismas noches
    const pendientes = await Promise.all(
      [ana, recepcion].map(async (token) => {
        const res = await http()
          .post('/reservations')
          .set('Authorization', token)
          .send(habitacion)
          .expect(201);
        return { token, id: (res.body as { id: number }).id };
      }),
    );

    // y las confirman exactamente al mismo tiempo
    const respuestas = await Promise.all(
      pendientes.map(({ token, id }) =>
        http().post(`/reservations/${id}/confirm`).set('Authorization', token),
      ),
    );

    expect(respuestas.map((r) => r.status).sort()).toEqual([200, 409]);

    const filas: { total: string }[] = await app.get(DataSource).query(
      `SELECT count(*) AS total FROM reservations
          WHERE room_id = 1 AND status = 'CONFIRMADA'
            AND check_in < $2 AND check_out > $1`,
      [checkIn, checkOut],
    );
    expect(Number(filas[0].total)).toBe(1);
  });
});
