// Dinero, fechas y códigos que comparten servicios y vistas.

export const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

const pad = (n) => String(n).padStart(2, '0');
/** Fecha local -> "2026-03-05". La zona horaria sale de la variable TZ. */
export const toDateKey = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
};
export const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
/** Suma meses a "2027-01-31" sin desbordar: + 1 mes = "2027-02-28". */
export const addMonthsKey = (key, n) => {
  const [y, m, d] = key.split('-').map(Number);
  const last = new Date(y, m + n, 0).getDate();
  return toDateKey(new Date(y, m - 1 + n, Math.min(d, last)));
};

/** Número interno <-> código impreso: 1041 <-> "T-01041" */
export const code = (prefix, n) => `${prefix}-${String(n).padStart(5, '0')}`;
export const parseCode = (prefix, value) => {
  const n = Number(new RegExp(`^${prefix}-(\\d{1,9})$`).exec(value)?.[1]);
  return n || null;
};
export const parseId = (value) => (/^\d{1,9}$/.test(String(value)) ? Number(value) : null);

export const isBlank = (v) => !String(v ?? '').trim();
export const isCount = (v) => !isBlank(v) && Number.isInteger(Number(v)) && Number(v) >= 0 && Number(v) < 1e6;
export const isMoney = (v) => !isBlank(v) && Number(v) >= 0 && Number(v) < 1e9;
export const hasErrors = (e) => Object.keys(e).length > 0;

/** Subtotal, descuento y total: se calculan siempre, nunca se guardan. */
export function totals(lines, discountType, discountValue) {
  const subtotal = round2(lines.reduce((s, l) => s + l.price * l.qty, 0));
  const discount = round2(discountType === 'percent' ? (subtotal * discountValue) / 100 : discountValue);
  return { subtotal, discount, total: round2(subtotal - discount) };
}

/** Error que el usuario puede corregir: { campo: mensaje }. */
export class ValidationError extends Error {
  constructor(errors, status = 422) {
    super(Object.values(errors)[0]);
    this.errors = errors;
    this.status = status;
  }
}
export const notFound = (message) => new ValidationError({ general: message }, 404);
