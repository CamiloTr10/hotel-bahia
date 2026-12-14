import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

/** Abre la cuenta en PDF; se pide con HttpClient para que lleve el token. */
export function abrirCuentaPdf(http: HttpClient, reservationId: number): void {
  const url = `${environment.apiUrl.replace(/\/$/, '')}/reservations/${reservationId}/account.pdf`;
  http.get(url, { responseType: 'blob' }).subscribe((blob) => {
    const enlace = URL.createObjectURL(blob);
    window.open(enlace, '_blank');
    setTimeout(() => URL.revokeObjectURL(enlace), 60_000);
  });
}
