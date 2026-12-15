import PDFDocument from 'pdfkit';
import { type Cuenta, pesos } from './account.js';

/** Genera la cuenta en PDF y la devuelve como Buffer. */
export function cuentaPdf(cuenta: Cuenta): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'LETTER', margin: 50 });
    const partes: Buffer[] = [];
    doc.on('data', (b: Buffer) => partes.push(b));
    doc.on('end', () => resolve(Buffer.concat(partes)));
    doc.on('error', reject);

    const r = cuenta.reservation;
    doc.fontSize(20).text('Hotel Bahía', { align: 'center' });
    doc
      .fontSize(12)
      .text('Cuenta de la estadía', { align: 'center' })
      .moveDown();

    doc.fontSize(10);
    doc.text(`Reserva: ${r.code}    Estado: ${r.status}`);
    doc.text(`Huésped: ${r.guest ?? '-'} (${r.email ?? '-'})`);
    doc.text(`Habitación: ${r.room ?? '-'} · ${r.roomType ?? '-'}`);
    doc.text(
      `Llegada: ${r.checkIn}    Salida: ${r.checkOut}    Huéspedes: ${r.guests}`,
    );
    doc.moveDown();

    const fila = (izq: string, der: string) => {
      const y = doc.y;
      doc.text(izq, 50, y, { width: 360 });
      doc.text(der, 410, y, { width: 150, align: 'right' });
    };

    doc.fontSize(12).text('Hospedaje', 50).fontSize(10);
    fila(
      `${cuenta.lodging.nights} noche(s) con tarifa de temporada`,
      pesos(cuenta.lodging.total),
    );
    doc.moveDown();

    doc.fontSize(12).text('Consumos del minibar', 50).fontSize(10);
    if (!cuenta.consumptions.length) doc.text('Sin consumos', 50);
    for (const c of cuenta.consumptions) {
      fila(
        `${c.quantity} × ${c.item} (${pesos(c.unitPrice)})`,
        pesos(c.subtotal),
      );
    }
    fila('Subtotal consumos', pesos(cuenta.consumptionsTotal));
    doc.moveDown();

    doc.fontSize(13);
    fila('TOTAL', pesos(cuenta.total));
    if (cuenta.cancellationFee > 0) {
      doc.fontSize(10);
      fila('Cargo por cancelación', pesos(cuenta.cancellationFee));
    }
    doc
      .moveDown(2)
      .fontSize(8)
      .text(
        `Generado el ${new Date().toLocaleString('es-CO', { timeZone: 'America/Bogota' })}`,
        50,
      );
    doc.end();
  });
}
