// Reglas de precio y cancelación (RF-03). Funciones puras para probarlas sin base.

export interface Temporada {
  startDate: string;
  endDate: string;
  surchargePct: number;
}

const DIA_MS = 24 * 60 * 60 * 1000;

/** 'YYYY-MM-DD' a medianoche UTC, para que la zona horaria no mueva el día. */
export const aFecha = (s: string) => new Date(`${s}T00:00:00Z`);
export const aTexto = (d: Date) => d.toISOString().slice(0, 10);

export function noches(checkIn: string, checkOut: string) {
  return Math.round(
    (aFecha(checkOut).getTime() - aFecha(checkIn).getTime()) / DIA_MS,
  );
}

/** Lista de fechas de cada noche: [checkIn, checkOut). */
export function fechasDeNoches(checkIn: string, checkOut: string) {
  const inicio = aFecha(checkIn).getTime();
  return Array.from({ length: noches(checkIn, checkOut) }, (_, i) =>
    aTexto(new Date(inicio + i * DIA_MS)),
  );
}

/** Tarifa de una noche: base + el mayor recargo de las temporadas que la cubren. */
export function tarifaNoche(
  fecha: string,
  base: number,
  temporadas: Temporada[],
) {
  const pct = Math.max(
    0,
    ...temporadas
      .filter((t) => t.startDate <= fecha && fecha <= t.endDate)
      .map((t) => t.surchargePct),
  );
  return Math.round(base * (1 + pct / 100));
}

/** total = suma de cada noche con su recargo. */
export function calcularTotal(
  checkIn: string,
  checkOut: string,
  base: number,
  temporadas: Temporada[],
) {
  return fechasDeNoches(checkIn, checkOut).reduce(
    (suma, f) => suma + tarifaNoche(f, base, temporadas),
    0,
  );
}

export const HORAS_SIN_CARGO = 48;

/**
 * Cancelar es gratis hasta 48 h antes del check-in (a las 15:00 hora Colombia).
 * Después se cobra la primera noche.
 */
export function cargoCancelacion(
  checkIn: string,
  primeraNoche: number,
  ahora: Date = new Date(),
) {
  const llegada = new Date(`${checkIn}T15:00:00-05:00`);
  const horas = (llegada.getTime() - ahora.getTime()) / (60 * 60 * 1000);
  return horas >= HORAS_SIN_CARGO ? 0 : primeraNoche;
}

/** Código corto y legible, p. ej. HB-7K3Q9X. */
export function generarCodigo(random: () => number = Math.random) {
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 6; i++) s += letras[Math.floor(random() * letras.length)];
  return `HB-${s}`;
}

/** Hoy en Colombia (UTC-5) como 'YYYY-MM-DD'. */
export function hoyColombia(ahora: Date = new Date()) {
  return aTexto(new Date(ahora.getTime() - 5 * 60 * 60 * 1000));
}
