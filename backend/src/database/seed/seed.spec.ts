import type { DataSource } from 'typeorm';
import { Season } from '../entities/season.entity.js';
import { User } from '../entities/user.entity.js';
import { roomTypes, rooms, seasons, users } from './seed-data.js';
import { runSeed } from './seed.js';

describe('datos semilla', () => {
  it('trae 3 tipos y 15 habitaciones como pide el enunciado', () => {
    expect(roomTypes).toHaveLength(3);
    expect(rooms).toHaveLength(15);
  });

  it('cada habitación apunta a un tipo que existe', () => {
    const nombres = new Set(roomTypes.map((t) => t.name));
    expect(rooms.every((r) => nombres.has(r.type))).toBe(true);
  });

  it('no repite números de habitación', () => {
    const numeros = rooms.map((r) => r.number);
    expect(new Set(numeros).size).toBe(numeros.length);
  });

  it('el número empieza por el piso', () => {
    expect(rooms.every((r) => r.number.startsWith(String(r.floor)))).toBe(true);
  });

  it('hay un usuario por cada rol', () => {
    expect(new Set(users.map((u) => u.role)).size).toBe(3);
  });
});

const passwords = {
  SEED_ADMIN_PASSWORD: 'a',
  SEED_RECEPCION_PASSWORD: 'r',
  SEED_HUESPED_PASSWORD: 'h',
};

// Imita lo justo del EntityManager para ver qué se intenta insertar
function fakeManager(correosExistentes: string[]) {
  const values: unknown[] = [];
  const builder = {
    insert: () => builder,
    into: () => builder,
    values: (v: unknown) => (values.push(v), builder),
    orIgnore: () => builder,
    execute: vi.fn(),
  };
  const m = {
    createQueryBuilder: () => builder,
    find: vi
      .fn()
      .mockResolvedValue(
        roomTypes.map((t, i) => ({ id: i + 1, name: t.name })),
      ),
    existsBy: vi.fn((_e, where: { email: string }) =>
      Promise.resolve(correosExistentes.includes(where.email)),
    ),
    insert: vi.fn(),
  };
  const ds = {
    transaction: (fn: (mgr: typeof m) => Promise<void>) => fn(m),
  } as unknown as DataSource;
  return { ds, m, values };
}

describe('runSeed', () => {
  it('inserta tipos, habitaciones con su tipo y los usuarios con contraseña cifrada', async () => {
    const { ds, m, values } = fakeManager([]);
    await runSeed(ds, passwords);

    expect(values[0]).toEqual(roomTypes);
    const habitaciones = values[1] as { number: string; roomTypeId: number }[];
    expect(habitaciones).toHaveLength(15);
    expect(habitaciones.find((h) => h.number === '301')?.roomTypeId).toBe(3);

    const usuarios = m.insert.mock.calls.filter((c) => c[0] === User);
    expect(usuarios).toHaveLength(3);
    const admin = usuarios[0][1] as { passwordHash: string };
    // y las temporadas altas
    expect(m.insert.mock.calls.filter((c) => c[0] === Season)).toHaveLength(
      seasons.length,
    );
    expect(admin.passwordHash).toMatch(/^\$2b\$/);
    expect(admin.passwordHash).not.toBe('a');
  });

  it('no vuelve a crear usuarios que ya existen', async () => {
    const { ds, m } = fakeManager([
      'admin@hotelbahia.test',
      'huesped@hotelbahia.test',
    ]);
    await runSeed(ds, passwords);
    expect(m.insert.mock.calls.filter((c) => c[0] === User)).toHaveLength(1);
  });

  it('no arranca si falta alguna contraseña', async () => {
    const transaction = vi.fn();
    const ds = { transaction } as unknown as DataSource;

    await expect(runSeed(ds, { SEED_ADMIN_PASSWORD: 'x' })).rejects.toThrow(
      'SEED_RECEPCION_PASSWORD, SEED_HUESPED_PASSWORD',
    );
    expect(transaction).not.toHaveBeenCalled();
  });
});
