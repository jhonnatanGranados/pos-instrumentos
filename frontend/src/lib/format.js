// Formato de dinero y fechas para Guatemala. Todo usa la hora local del equipo.

const money = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Redondea a centavos para evitar errores de coma flotante. */
export const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

/** 1234.5 -> "Q 1,234.50" (con espacio que no se parte en dos líneas) */
export const formatMoney = (n) => `${n < 0 ? '-' : ''}Q\u00a0${money.format(Math.abs(n || 0))}`;

/** Versión corta para ejes de gráficas: 12500 -> "12.5K" */
export const formatShort = (n) => (n >= 1000 ? `${+(n / 1000).toFixed(1)}K` : String(Math.round(n)));

const pad = (n) => String(n).padStart(2, '0');

/** Fecha local -> "2026-03-05" (nunca toISOString, que cambia de día por UTC). */
export const toDateKey = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
};

/** "2026-03-05" se interpreta como fecha local; un timestamp ISO se respeta. */
export const parseDate = (v) => {
  if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) {
    const [y, m, d] = v.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date(v);
};

export const formatDate = (v) =>
  parseDate(v).toLocaleDateString('es-GT', { day: '2-digit', month: 'short', year: 'numeric' });

export const formatDateNumeric = (v) => {
  const d = parseDate(v);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};

export const formatTime = (v) => {
  const d = new Date(v);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

/** Suma meses sin desbordar: 31 ene + 1 mes = 28/29 feb. */
export const addMonths = (d, n) => {
  const x = new Date(d);
  const day = x.getDate();
  x.setDate(1);
  x.setMonth(x.getMonth() + n);
  x.setDate(Math.min(day, new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate()));
  return x;
};

/** Quita acentos y mayúsculas: buscar "bateria" encuentra "Batería". */
export const normalize = (s) =>
  String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** Verdadero si cada palabra buscada aparece en alguno de los campos. */
export const matches = (query, ...fields) => {
  const text = normalize(fields.flat().join(' '));
  return normalize(query).split(/\s+/).every((w) => text.includes(w));
};
