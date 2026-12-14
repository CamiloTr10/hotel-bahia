import type { DataSource } from 'typeorm';
import { ingresosPorMes, porcentajeOcupacion, porEstado } from './dashboard.js';
import { DashboardService } from './dashboard.service.js';

describe('panel administrativo', () => {
  it('calcula el porcentaje de ocupación por día', () => {
    expect(
      porcentajeOcupacion(
        [
          { day: '2026-12-01', occupied: '3' },
          { day: '2026-12-02', occupied: 15 },
        ],
        15,
      ),
    ).toEqual([
      { day: '2026-12-01', occupied: 3, rate: 20 },
      { day: '2026-12-02', occupied: 15, rate: 100 },
    ]);
    expect(porcentajeOcupacion([{ day: 'x', occupied: 0 }], 0)[0].rate).toBe(0);
  });

  it('completa los 12 meses de ingresos', () => {
    const res = ingresosPorMes(
      [{ month: '2026-12', revenue: '520000.00' }],
      new Date('2026-12-14T00:00:00Z'),
    );
    expect(res).toHaveLength(12);
    expect(res[0]).toEqual({ month: '2026-01', revenue: 0 });
    expect(res[11]).toEqual({ month: '2026-12', revenue: 520000 });
  });

  it('cuenta todas las reservas por estado', () => {
    expect(
      porEstado(
        [{ status: 'CONFIRMADA', total: '2' }],
        ['PENDIENTE', 'CONFIRMADA'],
      ),
    ).toEqual([
      { status: 'PENDIENTE', total: 0 },
      { status: 'CONFIRMADA', total: 2 },
    ]);
  });

  it('arma el resumen con las consultas a la base', async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce([{ total: '15' }])
      .mockResolvedValueOnce([{ day: '2026-12-14', occupied: '3' }])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ status: 'CONFIRMADA', total: '4' }])
      .mockResolvedValueOnce([{ status: 'DISPONIBLE', total: '15' }])
      .mockResolvedValueOnce([]);
    const res = await new DashboardService({
      query,
    } as unknown as DataSource).summary('2026-12-14');
    expect(res.occupancyToday).toBe(20);
    expect(res.lowStockAlerts).toBe(0);
    expect(res.roomsByStatus).toEqual([{ status: 'DISPONIBLE', total: 15 }]);
  });
});
