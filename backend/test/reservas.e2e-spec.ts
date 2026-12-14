import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { bearer } from './utils/auth.js';
import { createTestApp } from './utils/create-app.js';
import { enDias } from './utils/fechas.js';

interface Reserva {
  id: number;
  code: string;
  status: string;
  total: number;
  cancellationFee: number;
  room: { number: string };
}

describe('Disponibilidad y reservas (e2e)', () => {
  let app: INestApplication<App>;
  let huesped: string;
  let recepcion: string;
  const http = () => request(app.getHttpServer());
  // rango lejano y distinto en cada corrida para no chocar con otras pruebas
  const base = 200 + (Date.now() % 150);
  const llegada = enDias(base);
  const salida = enDias(base + 2);

  beforeAll(async () => {
    app = await createTestApp();
    huesped = await bearer(app, 'huesped');
    recepcion = await bearer(app, 'recepcion');
  });

  afterAll(async () => {
    await app.close();
  });

  it('consulta disponibilidad por fechas y huéspedes', async () => {
    const res = await http()
      .get('/availability')
      .query({ checkIn: llegada, checkOut: salida, guests: 3 })
      .expect(200);
    const tipos = res.body as { roomType: { name: string }; nights: number }[];
    expect(tipos.map((t) => t.roomType.name).sort()).toEqual([
      'Doble',
      'Suite',
    ]);
    expect(tipos[0].nights).toBe(2);
  });

  it('valida fechas y capacidad', async () => {
    await http()
      .get('/availability')
      .query({ checkIn: salida, checkOut: llegada })
      .expect(400);
    await http()
      .post('/reservations')
      .set('Authorization', huesped)
      .send({ roomTypeId: 1, checkIn: llegada, checkOut: salida, guests: 2 })
      .expect(400);
  });

  it('reserva, confirma y cancela sin cargo con más de 48 h', async () => {
    const creada = (
      await http()
        .post('/reservations')
        .set('Authorization', huesped)
        .send({ roomTypeId: 2, checkIn: llegada, checkOut: salida, guests: 2 })
        .expect(201)
    ).body as Reserva;
    expect(creada.code).toMatch(/^HB-/);
    expect(creada.status).toBe('PENDIENTE');
    expect(creada.total).toBeGreaterThanOrEqual(520000);

    const confirmada = (
      await http()
        .post(`/reservations/${creada.id}/confirm`)
        .set('Authorization', huesped)
        .expect(200)
    ).body as Reserva;
    expect(confirmada.status).toBe('CONFIRMADA');

    const mias = (
      await http()
        .get('/reservations/mine')
        .set('Authorization', huesped)
        .expect(200)
    ).body as Reserva[];
    expect(mias.some((r) => r.id === creada.id)).toBe(true);

    const cancelada = (
      await http()
        .post(`/reservations/${creada.id}/cancel`)
        .set('Authorization', huesped)
        .expect(200)
    ).body as Reserva;
    expect(cancelada.status).toBe('CANCELADA');
    expect(cancelada.cancellationFee).toBe(0);

    // cancelada no se puede volver a confirmar
    await http()
      .post(`/reservations/${creada.id}/confirm`)
      .set('Authorization', huesped)
      .expect(409);
  });

  it('el calendario del mes es solo para el personal', async () => {
    const month = llegada.slice(0, 7);
    await http()
      .get('/availability/calendar')
      .query({ month })
      .set('Authorization', huesped)
      .expect(403);
    const res = await http()
      .get('/availability/calendar')
      .query({ month })
      .set('Authorization', recepcion)
      .expect(200);
    expect((res.body as { rooms: unknown[] }).rooms).toHaveLength(15);
  });

  it('una habitación en mantenimiento no se puede reservar', async () => {
    const admin = await bearer(app, 'admin');
    await http()
      .patch('/rooms/15/status')
      .set('Authorization', admin)
      .send({ status: 'EN_MANTENIMIENTO' })
      .expect(200);
    await http()
      .post('/reservations')
      .set('Authorization', recepcion)
      .send({
        roomTypeId: 3,
        roomId: 15,
        checkIn: llegada,
        checkOut: salida,
        guests: 2,
      })
      .expect(409);
    await http()
      .patch('/rooms/15/status')
      .set('Authorization', admin)
      .send({ status: 'DISPONIBLE' })
      .expect(200);
  });
});
