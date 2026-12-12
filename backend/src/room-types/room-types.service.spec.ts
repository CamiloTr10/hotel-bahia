import { ConflictException, NotFoundException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { pgError } from '../../test/utils/pg-error.js';
import type { RoomType } from '../database/entities/room-type.entity.js';
import { RoomTypesService } from './room-types.service.js';

function crear(repo: Partial<Repository<RoomType>>) {
  return new RoomTypesService(repo as Repository<RoomType>);
}

describe('RoomTypesService', () => {
  it('lista ordenado por tarifa con los filtros aplicados', async () => {
    const find = vi.fn().mockResolvedValue([]);
    await crear({ find }).findAll({ typeId: 1 });

    expect(find).toHaveBeenCalledWith({
      where: { id: 1 },
      order: { baseRate: 'ASC' },
    });
  });

  it('devuelve el tipo pedido', async () => {
    const tipo = { id: 1, name: 'Sencilla' } as RoomType;
    const service = crear({ findOneBy: vi.fn().mockResolvedValue(tipo) });

    await expect(service.findOne(1)).resolves.toBe(tipo);
  });

  it('404 si el tipo no existe', async () => {
    const service = crear({ findOneBy: vi.fn().mockResolvedValue(null) });

    await expect(service.findOne(99)).rejects.toBeInstanceOf(NotFoundException);
  });
});

describe('RoomTypesService escritura', () => {
  const tipo = { id: 1, name: 'Sencilla' } as RoomType;
  const base = () => ({
    findOneBy: vi.fn().mockResolvedValue(tipo),
    create: vi.fn((x: unknown) => x),
    merge: vi.fn((a: object, b: object) => ({ ...a, ...b })),
  });

  it('crea un tipo', async () => {
    const save = vi.fn().mockResolvedValue({ id: 4 });
    await expect(
      crear({ ...base(), save } as never).create({
        name: 'Familiar',
        capacity: 5,
        baseRate: 500000,
      }),
    ).resolves.toEqual({ id: 4 });
  });

  it('409 si el nombre ya existe al crear o editar', async () => {
    const save = vi.fn().mockRejectedValue(pgError('23505'));
    const service = crear({ ...base(), save } as never);

    await expect(
      service.create({ name: 'Doble', capacity: 2, baseRate: 1 }),
    ).rejects.toBeInstanceOf(ConflictException);
    await expect(service.update(1, { name: 'Doble' })).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('edita un tipo existente', async () => {
    const save = vi.fn((x: unknown) => Promise.resolve(x));
    await expect(
      crear({ ...base(), save } as never).update(1, { capacity: 2 }),
    ).resolves.toMatchObject({ id: 1, capacity: 2 });
  });

  it('no deja borrar un tipo con habitaciones', async () => {
    const remove = vi.fn().mockRejectedValue(pgError('23503'));
    await expect(
      crear({ ...base(), remove } as never).remove(1),
    ).rejects.toThrow('hay habitaciones');
  });

  it('borra un tipo sin habitaciones', async () => {
    const remove = vi.fn();
    await crear({ ...base(), remove } as never).remove(1);
    expect(remove).toHaveBeenCalledWith(tipo);
  });
});
