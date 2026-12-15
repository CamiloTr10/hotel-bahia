import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { bearer } from './utils/auth.js';
import { createTestApp } from './utils/create-app.js';

interface Tipo {
  id: number;
  name: string;
}
interface Habitacion {
  id: number;
  number: string;
  status: string;
  roomType: Tipo;
}

describe('Inventario: CRUD de tipos y habitaciones (e2e)', () => {
  let app: INestApplication<App>;
  let admin: string;
  const http = () => request(app.getHttpServer());
  // nombres únicos para no chocar con el seed ni con otras corridas
  const sufijo = Date.now().toString().slice(-6);
  const numero = `9${sufijo.slice(-3)}`;

  beforeAll(async () => {
    app = await createTestApp();
    admin = await bearer(app, 'admin');
  });

  afterAll(async () => {
    await app.close();
  });

  it('flujo completo: crear, editar, cambiar estado y borrar', async () => {
    const tipo = (
      await http()
        .post('/room-types')
        .set('Authorization', admin)
        .send({
          name: `Familiar ${sufijo}`,
          capacity: 5,
          baseRate: 520000,
          amenities: ['Wi-Fi'],
        })
        .expect(201)
    ).body as Tipo;

    // el nombre no se puede repetir
    await http()
      .post('/room-types')
      .set('Authorization', admin)
      .send({ name: tipo.name, capacity: 2, baseRate: 1 })
      .expect(409);

    const hab = (
      await http()
        .post('/rooms')
        .set('Authorization', admin)
        .send({ number: numero, floor: 9, roomTypeId: tipo.id })
        .expect(201)
    ).body as Habitacion;
    expect(hab).toMatchObject({
      status: 'DISPONIBLE',
      roomType: { id: tipo.id },
    });

    await http()
      .post('/rooms')
      .set('Authorization', admin)
      .send({ number: numero, floor: 9, roomTypeId: tipo.id })
      .expect(409);

    // con habitaciones el tipo no se puede borrar
    await http()
      .delete(`/room-types/${tipo.id}`)
      .set('Authorization', admin)
      .expect(409);

    const editada = (
      await http()
        .patch(`/rooms/${hab.id}`)
        .set('Authorization', admin)
        .send({ floor: 8 })
        .expect(200)
    ).body as Habitacion & { floor: number };
    expect(editada.floor).toBe(8);

    const mant = (
      await http()
        .patch(`/rooms/${hab.id}/status`)
        .set('Authorization', admin)
        .send({ status: 'EN_MANTENIMIENTO' })
        .expect(200)
    ).body as Habitacion;
    expect(mant.status).toBe('EN_MANTENIMIENTO');

    const filtradas = (
      await http()
        .get(`/rooms?status=EN_MANTENIMIENTO&typeId=${tipo.id}`)
        .expect(200)
    ).body as Habitacion[];
    expect(filtradas.map((h) => h.number)).toEqual([numero]);

    await http()
      .delete(`/rooms/${hab.id}`)
      .set('Authorization', admin)
      .expect(204);
    await http().get(`/rooms/${hab.id}`).expect(404);
    await http()
      .delete(`/room-types/${tipo.id}`)
      .set('Authorization', admin)
      .expect(204);
  });

  it('valida los datos de entrada', async () => {
    await http()
      .post('/room-types')
      .set('Authorization', admin)
      .send({ name: '', capacity: 0 })
      .expect(400);
    await http()
      .post('/rooms')
      .set('Authorization', admin)
      .send({ number: 'A1', floor: 1, roomTypeId: 1 })
      .expect(400);
    await http()
      .patch('/rooms/1/status')
      .set('Authorization', admin)
      .send({ status: 'ROTA' })
      .expect(400);
  });

  it('404 si el tipo de la habitación no existe', async () => {
    await http()
      .post('/rooms')
      .set('Authorization', admin)
      .send({ number: '8888', floor: 8, roomTypeId: 999999 })
      .expect(404);
  });

  it('lista las 15 habitaciones del seed con su tipo', async () => {
    const res = await http().get('/rooms').expect(200);
    const habs = res.body as Habitacion[];

    expect(habs.length).toBeGreaterThanOrEqual(15);
    expect(habs.find((h) => h.number === '301')?.roomType.name).toBe('Suite');
  });

  it('sin sesión o sin rol no deja modificar el inventario', async () => {
    await http().post('/room-types').send({}).expect(401);
    const huesped = await bearer(app, 'huesped');
    await http()
      .post('/room-types')
      .set('Authorization', huesped)
      .send({ name: 'X', capacity: 1, baseRate: 1 })
      .expect(403);
    const recepcion = await bearer(app, 'recepcion');
    await http()
      .patch('/rooms/1/status')
      .set('Authorization', recepcion)
      .send({ status: 'DISPONIBLE' })
      .expect(200);
  });
});
