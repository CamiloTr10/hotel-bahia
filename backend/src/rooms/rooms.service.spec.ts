import { ConflictException, NotFoundException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { pgError } from '../../test/utils/pg-error.js';
import { type Room, RoomStatus } from '../database/entities/room.entity.js';
import type { RoomTypesService } from '../room-types/room-types.service.js';
import { RoomsService } from './rooms.service.js';

const habitacion = (extra: Partial<Room> = {}) =>
  ({
    id: 1,
    number: '101',
    floor: 1,
    roomTypeId: 1,
    status: RoomStatus.DISPONIBLE,
    ...extra,
  }) as Room;

function crear(repo: Record<string, unknown>, tipoExiste = true) {
  const roomTypes = {
    findOne: tipoExiste
      ? vi.fn().mockResolvedValue({ id: 1 })
      : vi.fn().mockRejectedValue(new NotFoundException()),
  };
  const fullRepo = {
    findOne: vi.fn().mockResolvedValue(habitacion()),
    create: vi.fn((x: unknown) => x),
    ...repo,
  };
  return {
    service: new RoomsService(
      fullRepo as unknown as Repository<Room>,
      roomTypes as unknown as RoomTypesService,
    ),
    repo: fullRepo,
    roomTypes,
  };
}

describe('RoomsService', () => {
  it('solo pone en el where los filtros que llegan', async () => {
    const find = vi.fn().mockResolvedValue([]);
    await crear({ find }).service.findAll({ typeId: 2 });
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({ where: { roomTypeId: 2 } }),
    );
  });

  it('lista con filtros, el tipo y ordenado por número', async () => {
    const find = vi.fn().mockResolvedValue([]);
    await crear({ find }).service.findAll({ status: RoomStatus.DISPONIBLE });

    expect(find).toHaveBeenCalledWith({
      where: { status: RoomStatus.DISPONIBLE },
      relations: { roomType: true },
      order: { number: 'ASC' },
    });
  });

  it('404 si la habitación no existe', async () => {
    const { service } = crear({ findOne: vi.fn().mockResolvedValue(null) });
    await expect(service.findOne(9)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('crea la habitación si el tipo existe', async () => {
    const save = vi.fn().mockResolvedValue({ id: 1 });
    const { service } = crear({ save });

    await expect(
      service.create({ number: '101', floor: 1, roomTypeId: 1 }),
    ).resolves.toMatchObject({ id: 1 });
  });

  it('no crea la habitación si el tipo no existe', async () => {
    const save = vi.fn();
    const { service } = crear({ save }, false);

    await expect(
      service.create({ number: '101', floor: 1, roomTypeId: 9 }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(save).not.toHaveBeenCalled();
  });

  it('409 si el número ya existe', async () => {
    const { service } = crear({
      save: vi.fn().mockRejectedValue(pgError('23505')),
    });

    await expect(
      service.create({ number: '101', floor: 1, roomTypeId: 1 }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('actualiza y revisa el tipo nuevo', async () => {
    const update = vi.fn();
    const { service, roomTypes } = crear({ update });

    await service.update(1, { roomTypeId: 2, floor: 2 });
    expect(roomTypes.findOne).toHaveBeenCalledWith(2);
    expect(update).toHaveBeenCalledWith(1, { roomTypeId: 2, floor: 2 });
  });

  it('una actualización vacía no toca la base', async () => {
    const update = vi.fn();
    const { service } = crear({ update });

    await service.update(1, {});
    expect(update).not.toHaveBeenCalled();
  });

  it('409 al cambiar a un número repetido', async () => {
    const { service } = crear({
      update: vi.fn().mockRejectedValue(pgError('23505')),
    });
    await expect(service.update(1, { number: '102' })).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('cambia el estado', async () => {
    const update = vi.fn();
    const { service } = crear({ update });

    const res = await service.updateStatus(1, RoomStatus.EN_LIMPIEZA);
    expect(update).toHaveBeenCalledWith(1, { status: RoomStatus.EN_LIMPIEZA });
    expect(res.status).toBe(RoomStatus.EN_LIMPIEZA);
  });

  it('borra y avisa si tiene reservas', async () => {
    const ok = crear({ remove: vi.fn() });
    await expect(ok.service.remove(1)).resolves.toBeUndefined();

    const conReservas = crear({
      remove: vi.fn().mockRejectedValue(pgError('23503')),
    });
    await expect(conReservas.service.remove(1)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('assertReservable: 409 si está en mantenimiento', async () => {
    const libre = crear({});
    await expect(libre.service.assertReservable(1)).resolves.toMatchObject({
      id: 1,
    });

    const mant = crear({
      findOne: vi
        .fn()
        .mockResolvedValue(habitacion({ status: RoomStatus.EN_MANTENIMIENTO })),
    });
    await expect(mant.service.assertReservable(1)).rejects.toThrow(
      'mantenimiento',
    );
  });
});
