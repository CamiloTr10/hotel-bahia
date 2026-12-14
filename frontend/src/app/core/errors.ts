import { HttpErrorResponse } from '@angular/common/http';

/** Mensaje del backend (Nest manda message como texto o lista). */
export function mensajeDeError(
  err: unknown,
  porDefecto = 'Ocurrió un error, intenta de nuevo.',
): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return 'No hay conexión con el servidor.';
    const msg = (err.error as { message?: string | string[] } | null)?.message;
    if (Array.isArray(msg)) return msg.join('. ');
    if (msg) return msg;
  }
  return porDefecto;
}

export const pesos = (n: number) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(n);

/** Fecha local en AAAA-MM-DD sumando días a hoy. */
export function enDias(dias: number): string {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
