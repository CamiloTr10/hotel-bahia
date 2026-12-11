import { NotFoundException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import type { RoomType } from '../database/entities/room-type.entity.js';
import { RoomTypesService } from './room-types.service.js';

function crear(repo: Partial<Repository<RoomType>>) {
  return new RoomTypesService(repo as Repository<RoomType>);
}

describe('RoomTypesService', () => {
  it('lista ordenado por tarifa con los filtros aplicados', async () => {
    const find = vi.fn().mockResolvedValue([]);
    await crear({ find }).findAll({ typeId: 1 });

    expect(find).toHaveBeenCalledWith({ where: { id: 1 }, order: { baseRate: 'ASC' } });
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
