// Comprobante en texto de 40 columnas (papel térmico de 80 mm) y su PDF.

import { PAYMENT } from '../data/catalog.js';
import { formatDateNumeric, formatMoney, formatTime } from './format.js';

export const TICKET_WIDTH = 40;
const plain = (n) => formatMoney(n).replace(/\u00a0/g, ' ');

/** Parte un texto en renglones que caben en el ticket. */
function wrap(text, width = TICKET_WIDTH) {
  const lines = [];
  let line = '';
  for (let word of String(text).split(/\s+/).filter(Boolean)) {
    while (word.length > width) {
      if (line) lines.push(line), (line = '');
      lines.push(word.slice(0, width));
      word = word.slice(width);
    }
    if (line && line.length + 1 + word.length > width) lines.push(line), (line = word);
    else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines;
}
const center = (text) => wrap(text).map((l) => ' '.repeat(Math.floor((TICKET_WIDTH - l.length) / 2)) + l);
const pair = (a, b) => a + ' '.repeat(Math.max(1, TICKET_WIDTH - a.length - b.length)) + b;

export function ticketLines(sale, shop) {
  const rule = '-'.repeat(TICKET_WIDTH);
  const out = [
    ...center(shop.name.toUpperCase()),
    ...center(shop.address),
    ...(shop.phone ? center(`Tel. ${shop.phone}`) : []),
    rule,
    pair(`Ticket ${sale.id}`, `${formatDateNumeric(sale.date)} ${formatTime(sale.date)}`),
    ...wrap(`Cliente: ${sale.customerName}`),
    rule,
  ];
  if (sale.voided) out.push(...center('*** VENTA ANULADA ***'), rule);
  for (const i of sale.items) {
    out.push(...wrap(i.name), pair(`  ${i.qty} x ${plain(i.price)}`, plain(i.qty * i.price)));
    i.serials.forEach((s) => out.push(...wrap(`  Serie: ${s}`)));
  }
  out.push(rule, pair('Subtotal', plain(sale.subtotal)));
  if (sale.discount) out.push(pair('Descuento', `-${plain(sale.discount)}`));
  out.push(pair('TOTAL', plain(sale.total)), pair('Pago', PAYMENT[sale.payment].label));
  if (sale.payment === 'efectivo') out.push(pair('Recibido', plain(sale.received)), pair('Vuelto', plain(sale.change)));
  if (sale.reference) out.push(...wrap(`Referencia: ${sale.reference}`));
  if (sale.warranties.length) {
    out.push(rule, ...center('CERTIFICADO DE GARANTÍA'));
    for (const w of sale.warranties)
      out.push('', ...wrap(`${w.id}  ${w.name}`), ...wrap(`Serie: ${w.serial}`), `${w.months} meses. Vence: ${formatDateNumeric(w.expires)}`);
    out.push('', ...wrap('Cubre defectos de fábrica. Presente este comprobante para hacerla válida.'));
  }
  out.push(rule, ...center('Gracias por su compra'), ...center('Comprobante interno, no es factura.'));
  return out;
}

/**
 * PDF mínimo de una página con la fuente Courier incluida en todo lector.
 * Evita sumar una librería de cientos de KB solo para el comprobante.
 */
export function ticketPdf(sale, shop) {
  const lines = ticketLines(sale, shop);
  const size = 9;
  const leading = 12;
  const width = 226.8; // 80 mm en puntos
  const height = lines.length * leading + 32;
  // Un byte por carácter: lo que no existe en Latin-1 se cambia por "?".
  const esc = (s) => s.replace(/[^\x20-\x7e\xa0-\xff]/g, '?').replace(/[\\()]/g, '\\$&');
  const content = [
    `BT /F1 ${size} Tf ${leading} TL ${((width - TICKET_WIDTH * size * 0.6) / 2).toFixed(1)} ${height - 24} Td`,
    ...lines.map((l) => `/${/^(TOTAL|CERT|\*)/.test(l.trim()) ? 'F2' : 'F1'} ${size} Tf (${esc(l)}) Tj T*`),
    'ET',
  ].join('\n');
  const font = (name) => `<< /Type /Font /Subtype /Type1 /BaseFont /${name} /Encoding /WinAnsiEncoding >>`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>`,
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    font('Courier'),
    font('Courier-Bold'),
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((body, i) => {
    const at = pdf.length;
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
    return at;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('');
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([Uint8Array.from(pdf, (c) => c.charCodeAt(0))], { type: 'application/pdf' });
}
