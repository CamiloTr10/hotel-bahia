import { BadRequestException } from '@nestjs/common';
import { Between, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { buildRoomTypeWhere } from './room-types.filters.js';

describe('buildRoomTypeWhere', () => {
  it('sin filtros no restringe nada', () => {
    expect(buildRoomTypeWhere({})).toEqual({});
  });

  it('huéspedes: tipos con capacidad suficiente', () => {
    expect(buildRoomTypeWhere({ guests: 3 })).toEqual({
      capacity: MoreThanOrEqual(3),
    });
  });

  it('filtra por tipo', () => {
    expect(buildRoomTypeWhere({ typeId: 2 })).toEqual({ id: 2 });
  });

  it('rango de precio completo', () => {
    expect(buildRoomTypeWhere({ minPrice: 100, maxPrice: 300 })).toEqual({
      baseRate: Between(100, 300),
    });
  });

  it('solo precio mínimo', () => {
    expect(buildRoomTypeWhere({ minPrice: 200 })).toEqual({
      baseRate: MoreThanOrEqual(200),
    });
  });

  it('solo precio máximo', () => {
    expect(buildRoomTypeWhere({ maxPrice: 200 })).toEqual({
      baseRate: LessThanOrEqual(200),
    });
  });

  it('rechaza un mínimo mayor que el máximo', () => {
    expect(() => buildRoomTypeWhere({ minPrice: 500, maxPrice: 100 })).toThrow(
      BadRequestException,
    );
  });
});
