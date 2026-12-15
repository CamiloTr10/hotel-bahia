import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { bearer } from './utils/auth.js';
import { createTestApp } from './utils/create-app.js';
import { enDias } from './utils/fechas.js';

interface Reserva {
  id: number;
  roomId: number;
  status: string;
  total: number;
}
interface Articulo {
  id: number;
  name: string;
  kind: string;
}

describe('Recepción, dotación y panel (e2e)', () => {
  let app: INestApplication<App>;
  let recepcion: string;
  let admin: string;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    app = await createTestApp();
    [recepcion, admin] = await Promise.all([
      bearer(app, 'recepcion'),
      bearer(app, 'admin'),
    ]);
  });

  afterAll(async () => {
    await app.close();
  });

  it('flujo de estadía: check-in, minibar, cuenta en PDF, cambio y check-out', async () => {
    const auth = { Authorization: recepcion };
    const reserva = (
      await http()
        .post('/reservations')
        .set(auth)
        .send({
          roomTypeId: 2,
          checkIn: enDias(0),
          checkOut: enDias(1),
          guests: 2,
        })
        .expect(201)
    ).body as Reserva;
    await http()
      .post(`/reservations/${reserva.id}/confirm`)
      .set(auth)
      .expect(200);

    // no se cargan consumos antes del check-in
    const articulos = (await http().get('/stock/items').set(auth).expect(200))
      .body as Articulo[];
    const agua = articulos.find((a) => a.name === 'Agua 600 ml')!;
    const toallas = articulos.find((a) => a.kind === 'TOALLA')!;
    await http()
      .post(`/reservations/${reserva.id}/consumptions`)
      .set(auth)
      .send({ itemId: agua.id, quantity: 1 })
      .expect(409);

    const enCurso = (
      await http()
        .post(`/reservations/${reserva.id}/check-in`)
        .set(auth)
        .expect(200)
    ).body as Reserva;
    expect(enCurso.status).toBe('EN_CURSO');

    // deja 3 aguas y consume 2: quedan 1, que es el mínimo → alerta
    await http()
      .put(`/rooms/${reserva.roomId}/stock/${agua.id}`)
      .set(auth)
      .send({ quantity: 3, minQuantity: 1 })
      .expect(200);
    await http()
      .post(`/reservations/${reserva.id}/consumptions`)
      .set(auth)
      .send({ itemId: agua.id, quantity: 2 })
      .expect(201);
    await http()
      .post(`/reservations/${reserva.id}/consumptions`)
      .set(auth)
      .send({ itemId: agua.id, quantity: 5 })
      .expect(409);
    await http()
      .post(`/reservations/${reserva.id}/consumptions`)
      .set(auth)
      .send({ itemId: toallas.id, quantity: 1 })
      .expect(400);

    const existencias = (
      await http().get(`/rooms/${reserva.roomId}/stock`).set(auth).expect(200)
    ).body as { itemId: number; quantity: number; low: boolean }[];
    expect(existencias.find((e) => e.itemId === agua.id)).toMatchObject({
      quantity: 1,
      low: true,
    });
    const alertas = (await http().get('/stock/alerts').set(auth).expect(200))
      .body as { roomId: number; itemId: number }[];
    expect(
      alertas.some((a) => a.roomId === reserva.roomId && a.itemId === agua.id),
    ).toBe(true);

    const cuenta = (
      await http()
        .get(`/reservations/${reserva.id}/account`)
        .set(auth)
        .expect(200)
    ).body as { consumptionsTotal: number; total: number };
    expect(cuenta.consumptionsTotal).toBe(10000);
    expect(cuenta.total).toBe(reserva.total + 10000);

    const pdf = await http()
      .get(`/reservations/${reserva.id}/account.pdf`)
      .set(auth)
      .expect(200)
      .expect('Content-Type', /application\/pdf/);
    expect(pdf.body).toBeInstanceOf(Buffer);

    // cambio a otra doble libre
    const libres = (
      await http()
        .get('/availability')
        .query({ checkIn: enDias(0), checkOut: enDias(1), typeId: 2 })
        .expect(200)
    ).body as { rooms: { id: number }[] }[];
    const otra = libres[0].rooms.find((r) => r.id !== reserva.roomId)!;
    const movida = (
      await http()
        .post(`/reservations/${reserva.id}/change-room`)
        .set(auth)
        .send({ roomId: otra.id })
        .expect(200)
    ).body as Reserva;
    expect(movida.roomId).toBe(otra.id);

    const final = (
      await http()
        .post(`/reservations/${reserva.id}/check-out`)
        .set(auth)
        .expect(200)
    ).body as { reservation: { status: string } };
    expect(final.reservation.status).toBe('FINALIZADA');
    await http()
      .post(`/reservations/${reserva.id}/check-out`)
      .set(auth)
      .expect(409);
  });

  it('el check-in no se puede hacer antes de la fecha de llegada', async () => {
    const auth = { Authorization: recepcion };
    const futura = (
      await http()
        .post('/reservations')
        .set(auth)
        .send({
          roomTypeId: 1,
          checkIn: enDias(600),
          checkOut: enDias(601),
          guests: 1,
        })
        .expect(201)
    ).body as Reserva;
    await http()
      .post(`/reservations/${futura.id}/confirm`)
      .set(auth)
      .expect(200);
    await http()
      .post(`/reservations/${futura.id}/check-in`)
      .set(auth)
      .expect(409);
    await http()
      .post(`/reservations/${futura.id}/cancel`)
      .set(auth)
      .expect(200);
  });

  it('panel solo para el administrador', async () => {
    await http().get('/dashboard').set('Authorization', recepcion).expect(403);
    const panel = (
      await http().get('/dashboard').set('Authorization', admin).expect(200)
    ).body as {
      totalRooms: number;
      dailyOccupancy: unknown[];
      monthlyRevenue: unknown[];
      reservationsByStatus: { status: string }[];
    };
    expect(panel.totalRooms).toBeGreaterThanOrEqual(15);
    expect(panel.dailyOccupancy).toHaveLength(30);
    expect(panel.monthlyRevenue).toHaveLength(12);
    expect(panel.reservationsByStatus).toHaveLength(5);
  });
});
