import { HttpErrorResponse } from '@angular/common/http';
import { enDias, mensajeDeError, pesos } from './errors';

describe('errores y formatos', () => {
  it('usa el mensaje del backend, sea texto o lista', () => {
    const uno = new HttpErrorResponse({ status: 409, error: { message: 'Ocupada' } });
    const varios = new HttpErrorResponse({ status: 400, error: { message: ['a', 'b'] } });
    expect(mensajeDeError(uno)).toBe('Ocupada');
    expect(mensajeDeError(varios)).toBe('a. b');
  });

  it('avisa cuando no hay conexión y tiene un mensaje por defecto', () => {
    expect(mensajeDeError(new HttpErrorResponse({ status: 0 }))).toContain('conexión');
    expect(mensajeDeError(new Error('x'), 'Falló')).toBe('Falló');
  });

  it('formatea pesos y fechas', () => {
    expect(pesos(650000)).toContain('650.000');
    expect(enDias(0)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
