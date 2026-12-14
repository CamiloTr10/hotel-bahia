import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ReservationStatus } from '../database/entities/reservation.entity.js';
import { aFecha, aTexto, hoyColombia } from '../reservations/pricing.js';
import {
  type FilaOcupacion,
  ingresosPorMes,
  porcentajeOcupacion,
  porEstado,
} from './dashboard.js';

@Injectable()
export class DashboardService {
  constructor(@InjectDataSource() private readonly ds: DataSource) {}

  /** RF-07: ocupación de los últimos 30 días, ingresos de 12 meses y reservas por estado. */
  async summary(hoy = hoyColombia()) {
    const fin = aFecha(hoy);
    const desde = aTexto(new Date(fin.getTime() - 29 * 864e5));

    const [[{ total }], ocupacion, ingresos, estados, habitaciones, alertas] =
      await Promise.all([
        this.ds.query<{ total: string }[]>(
          'SELECT count(*) AS total FROM rooms',
        ),
        this.ds.query<FilaOcupacion[]>(
          `SELECT to_char(d, 'YYYY-MM-DD') AS day,
                  (SELECT count(DISTINCT x.room_id) FROM reservations x
                    WHERE x.status IN ('CONFIRMADA', 'EN_CURSO', 'FINALIZADA')
                      AND x.check_in <= d::date AND x.check_out > d::date) AS occupied
             FROM generate_series($1::date, $2::date, interval '1 day') AS d
            ORDER BY d`,
          [desde, hoy],
        ),
        // hospedaje de reservas no canceladas + consumos + cargos por cancelación
        this.ds.query<{ month: string; revenue: string }[]>(
          `SELECT month, sum(v) AS revenue FROM (
              SELECT to_char(check_in, 'YYYY-MM') AS month, total AS v FROM reservations
               WHERE status IN ('CONFIRMADA', 'EN_CURSO', 'FINALIZADA')
              UNION ALL
              SELECT to_char(check_in, 'YYYY-MM'), cancellation_fee FROM reservations
               WHERE status = 'CANCELADA' AND cancellation_fee > 0
              UNION ALL
              SELECT to_char(created_at AT TIME ZONE 'America/Bogota', 'YYYY-MM'),
                     quantity * unit_price FROM consumptions
            ) t GROUP BY month`,
        ),
        this.ds.query<{ status: string; total: string }[]>(
          'SELECT status, count(*) AS total FROM reservations GROUP BY status',
        ),
        this.ds.query<{ status: string; total: string }[]>(
          'SELECT status, count(*) AS total FROM rooms GROUP BY status',
        ),
        this.ds.query<{ total: string }[]>(
          'SELECT count(*) AS total FROM room_stock WHERE quantity <= min_quantity',
        ),
      ]);

    const ocupacionDiaria = porcentajeOcupacion(ocupacion, Number(total));
    return {
      totalRooms: Number(total),
      occupancyToday: ocupacionDiaria.at(-1)?.rate ?? 0,
      dailyOccupancy: ocupacionDiaria,
      monthlyRevenue: ingresosPorMes(ingresos, fin),
      reservationsByStatus: porEstado(
        estados,
        Object.values(ReservationStatus),
      ),
      roomsByStatus: habitaciones.map((h) => ({
        status: h.status,
        total: Number(h.total),
      })),
      lowStockAlerts: Number(alertas[0]?.total ?? 0),
    };
  }
}
