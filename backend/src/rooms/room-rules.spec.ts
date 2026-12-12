import { RoomStatus } from '../database/entities/room.entity.js';
import { isReservable } from './room-rules.js';

describe('isReservable', () => {
  it.each([RoomStatus.DISPONIBLE, RoomStatus.OCUPADA, RoomStatus.EN_LIMPIEZA])(
    '%s se puede reservar',
    (status) => {
      expect(isReservable(status)).toBe(true);
    },
  );

  it('en mantenimiento no se puede reservar', () => {
    expect(isReservable(RoomStatus.EN_MANTENIMIENTO)).toBe(false);
  });
});
