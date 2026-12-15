/** Fecha 'YYYY-MM-DD' a N días de hoy, para que las pruebas no caduquen. */
export function enDias(n: number) {
  const d = new Date(Date.now() - 5 * 60 * 60 * 1000); // hoy en Colombia
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
