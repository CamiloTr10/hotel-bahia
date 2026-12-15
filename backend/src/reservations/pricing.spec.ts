import {
  calcularTotal,
  cargoCancelacion,
  fechasDeNoches,
  generarCodigo,
  hoyColombia,
  noches,
  tarifaNoche,
} from './pricing.js';

const alta = [
  { startDate: '2026-12-15', endDate: '2027-01-15', surchargePct: 25 },
];

describe('reglas de precio', () => {
  it('cuenta noches y fechas de cada noche', () => {
    expect(noches('2026-11-28', '2026-12-02')).toBe(4);
    expect(fechasDeNoches('2026-11-30', '2026-12-02')).toEqual([
      '2026-11-30',
      '2026-12-01',
    ]);
  });

  it('aplica el recargo solo a las noches de temporada alta', () => {
    expect(tarifaNoche('2026-12-14', 100000, alta)).toBe(100000);
    expect(tarifaNoche('2026-12-15', 100000, alta)).toBe(125000);
    // 13 y 14 normales, 15 y 16 con recargo
    expect(calcularTotal('2026-12-13', '2026-12-17', 100000, alta)).toBe(
      450000,
    );
  });

  it('con temporadas cruzadas usa el mayor recargo', () => {
    const dos = [
      ...alta,
      { startDate: '2026-12-24', endDate: '2026-12-25', surchargePct: 40 },
    ];
    expect(tarifaNoche('2026-12-24', 100000, dos)).toBe(140000);
  });

  it('cancelar con 48 h o más es gratis, después cobra una noche', () => {
    const checkIn = '2026-12-20'; // llegada 20-dic 15:00 Colombia = 20:00 UTC
    expect(
      cargoCancelacion(checkIn, 180000, new Date('2026-12-18T20:00:00Z')),
    ).toBe(0);
    expect(
      cargoCancelacion(checkIn, 180000, new Date('2026-12-18T20:00:01Z')),
    ).toBe(180000);
  });

  it('genera códigos HB- de 6 caracteres sin letras confusas', () => {
    expect(generarCodigo(() => 0)).toBe('HB-AAAAAA');
    expect(generarCodigo()).toMatch(/^HB-[A-HJ-NP-Z2-9]{6}$/);
  });

  it('el día en Colombia va 5 horas detrás de UTC', () => {
    expect(hoyColombia(new Date('2026-12-15T03:00:00Z'))).toBe('2026-12-14');
    expect(hoyColombia(new Date('2026-12-15T06:00:00Z'))).toBe('2026-12-15');
  });
});
