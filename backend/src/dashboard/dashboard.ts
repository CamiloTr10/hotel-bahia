// Transformaciones puras del panel (RF-07)

export interface FilaOcupacion {
  day: string;
  occupied: string | number;
}

/** Ocupación diaria en porcentaje sobre el total de habitaciones. */
export function porcentajeOcupacion(
  filas: FilaOcupacion[],
  totalHabitaciones: number,
) {
  return filas.map((f) => {
    const ocupadas = Number(f.occupied);
    return {
      day: f.day,
      occupied: ocupadas,
      rate: totalHabitaciones
        ? Math.round((ocupadas / totalHabitaciones) * 100)
        : 0,
    };
  });
}

/** Completa los 12 meses aunque alguno no tenga ingresos. */
export function ingresosPorMes(
  filas: { month: string; revenue: string | number }[],
  hasta: Date,
  meses = 12,
) {
  const porMes = new Map(filas.map((f) => [f.month, Number(f.revenue)]));
  return Array.from({ length: meses }, (_, i) => {
    const d = new Date(
      Date.UTC(
        hasta.getUTCFullYear(),
        hasta.getUTCMonth() - (meses - 1 - i),
        1,
      ),
    );
    const month = d.toISOString().slice(0, 7);
    return { month, revenue: porMes.get(month) ?? 0 };
  });
}

/** Todos los estados, con cero si no hay reservas en alguno. */
export function porEstado(
  filas: { status: string; total: string | number }[],
  estados: string[],
) {
  const conteo = new Map(filas.map((f) => [f.status, Number(f.total)]));
  return estados.map((status) => ({ status, total: conteo.get(status) ?? 0 }));
}
