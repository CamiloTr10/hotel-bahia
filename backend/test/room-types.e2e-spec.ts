import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { createTestApp } from './utils/create-app.js';

interface TipoResp {
  id: number;
  name: string;
  capacity: number;
  baseRate: number;
  amenities: string[];
  images: string[];
}

describe('Catálogo /room-types (e2e)', () => {
  let app: INestApplication<App>;
  const get = (url: string) => request(app.getHttpServer()).get(url);

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('lista los tipos del seed ordenados por tarifa', async () => {
    const res = await get('/room-types').expect(200);
    const tipos = res.body as TipoResp[];

    expect(tipos.map((t) => t.name)).toEqual(
      expect.arrayContaining(['Sencilla', 'Doble', 'Suite']),
    );
    const tarifas = tipos.map((t) => t.baseRate);
    expect(tarifas).toEqual([...tarifas].sort((a, b) => a - b));
    expect(typeof tipos[0].baseRate).toBe('number');
    expect(tipos[0].amenities.length).toBeGreaterThan(0);
  });

  it('filtra por número de huéspedes', async () => {
    const res = await get('/room-types?guests=4').expect(200);
    const tipos = res.body as TipoResp[];

    expect(tipos.length).toBeGreaterThan(0);
    expect(tipos.every((t) => t.capacity >= 4)).toBe(true);
  });

  it('filtra por rango de precio', async () => {
    const res = await get('/room-types?minPrice=200000&maxPrice=300000').expect(
      200,
    );
    const tipos = res.body as TipoResp[];

    expect(
      tipos.every((t) => t.baseRate >= 200000 && t.baseRate <= 300000),
    ).toBe(true);
  });

  it('400 con filtros inválidos', async () => {
    await get('/room-types?guests=abc').expect(400);
    await get('/room-types?minPrice=500000&maxPrice=100').expect(400);
    await get('/room-types?otro=1').expect(400);
  });

  it('devuelve un tipo por id y 404 si no existe', async () => {
    const lista = (await get('/room-types').expect(200)).body as TipoResp[];
    const res = await get(`/room-types/${lista[0].id}`).expect(200);

    expect((res.body as TipoResp).name).toBe(lista[0].name);
    await get('/room-types/999999').expect(404);
  });
});
