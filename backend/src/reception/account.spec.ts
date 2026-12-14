import type { Reservation } from '../database/entities/reservation.entity.js';
import type { Consumption } from '../database/entities/stock.entity.js';
import { cuentaPdf } from './account-pdf.js';
import { armarCuenta, pesos } from './account.js';

const reserva = {
  id: 1,
  code: 'HB-ABC123',
  status: 'EN_CURSO',
  checkIn: '2026-12-14',
  checkOut: '2026-12-16',
  guests: 2,
  total: 520000,
  cancellationFee: 0,
  user: { name: 'Ana', email: 'ana@correo.co' },
  room: { number: '201', roomType: { name: 'Doble' } },
} as unknown as Reservation;

const consumos = [
  { id: 1, itemId: 3, quantity: 2, unitPrice: 5000, item: { name: 'Agua' } },
  { id: 2, itemId: 4, quantity: 1, unitPrice: 9000 },
] as unknown as Consumption[];

describe('cuenta de la estadía', () => {
  it('suma hospedaje y consumos', () => {
    const cuenta = armarCuenta(reserva, consumos);
    expect(cuenta.lodging).toEqual({ nights: 2, total: 520000 });
    expect(cuenta.consumptions[1].item).toBe('Artículo 4');
    expect(cuenta.consumptionsTotal).toBe(19000);
    expect(cuenta.total).toBe(539000);
  });

  it('formatea pesos colombianos', () => {
    expect(pesos(1234567)).toMatch(/^\$ 1.234.567$/);
  });

  it('genera un PDF válido con y sin consumos', async () => {
    const conConsumos = await cuentaPdf(armarCuenta(reserva, consumos));
    expect(conConsumos.subarray(0, 5).toString()).toBe('%PDF-');
    const cancelada = {
      ...reserva,
      user: undefined,
      room: undefined,
      cancellationFee: 180000,
    };
    const sinNada = await cuentaPdf(armarCuenta(cancelada, []));
    expect(sinNada.length).toBeGreaterThan(500);
  });
});
