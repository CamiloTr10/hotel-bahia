import type { Reservation } from '../database/entities/reservation.entity.js';
import type { Consumption } from '../database/entities/stock.entity.js';
import { noches } from '../reservations/pricing.js';

/** Cuenta de la estadía (RF-06): hospedaje + consumos del minibar. */
export function armarCuenta(reserva: Reservation, consumos: Consumption[]) {
  const items = consumos.map((c) => ({
    id: c.id,
    item: c.item?.name ?? `Artículo ${c.itemId}`,
    quantity: c.quantity,
    unitPrice: c.unitPrice,
    subtotal: c.quantity * c.unitPrice,
    createdAt: c.createdAt,
  }));
  const totalConsumos = items.reduce((s, i) => s + i.subtotal, 0);
  return {
    reservation: {
      id: reserva.id,
      code: reserva.code,
      status: reserva.status,
      checkIn: reserva.checkIn,
      checkOut: reserva.checkOut,
      guests: reserva.guests,
      guest: reserva.user?.name,
      email: reserva.user?.email,
      room: reserva.room?.number,
      roomType: reserva.room?.roomType?.name,
    },
    lodging: {
      nights: noches(reserva.checkIn, reserva.checkOut),
      total: reserva.total,
    },
    consumptions: items,
    consumptionsTotal: totalConsumos,
    cancellationFee: reserva.cancellationFee,
    total: reserva.total + totalConsumos,
  };
}

export type Cuenta = ReturnType<typeof armarCuenta>;

export const pesos = (n: number) =>
  `$ ${Math.round(n).toLocaleString('es-CO')}`;
