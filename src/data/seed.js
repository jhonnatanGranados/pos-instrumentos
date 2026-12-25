// Datos de prueba. Marcas y modelos son reales; precios, existencias, series,
// clientes y ventas son inventados. Las fechas se calculan respecto a hoy.

import { TYPE } from './catalog.js';
import { completeSale } from '../store/domain.js';
import { addDays, toDateKey } from '../lib/format.js';

// tipo, sku, marca, modelo, condición, existencia, mínimo, costo, precio, garantía (meses)
const PRODUCTS = [
  ['guitarra-electrica', 'GE-FEN-01', 'Fender', 'Player II Stratocaster', 'Nuevo', 4, 1, 5900, 7950, 24],
  ['guitarra-electrica', 'GE-EPI-02', 'Epiphone', 'Les Paul Standard 60s', 'Nuevo', 3, 1, 4600, 6250, 24],
  ['guitarra-electrica', 'GE-IBA-03', 'Ibanez', 'RG421', 'En exhibición', 1, 1, 2700, 3650, 12],
  ['guitarra-electrica', 'GE-SQU-04', 'Squier', 'Affinity Telecaster', 'Usado', 1, 0, 1300, 1950, 3],
  ['guitarra-acustica', 'GA-YAM-01', 'Yamaha', 'F310', 'Nuevo', 9, 3, 1050, 1495, 12],
  ['guitarra-acustica', 'GA-TAY-02', 'Taylor', '114ce', 'Nuevo', 2, 1, 6900, 9200, 24],
  ['guitarra-acustica', 'GA-COR-03', 'Cordoba', 'C5', 'Nuevo', 4, 1, 2500, 3400, 12],
  ['bajo', 'BA-FEN-01', 'Fender', 'Player II Jazz Bass', 'Nuevo', 2, 1, 6300, 8450, 24],
  ['bajo', 'BA-IBA-02', 'Ibanez', 'GSR200', 'Nuevo', 3, 1, 1850, 2595, 12],
  ['violin', 'VI-STE-01', 'Stentor', 'Student I 4/4', 'Nuevo', 5, 2, 1100, 1650, 6],
  ['ukulele', 'UK-KAL-01', 'Kala', 'KA-15S Soprano', 'Nuevo', 6, 2, 420, 645, 6],
  ['teclado', 'TE-YAM-01', 'Yamaha', 'PSR-E473', 'Nuevo', 4, 1, 2900, 3895, 12],
  ['teclado', 'TE-CAS-02', 'Casio', 'CT-S300', 'Nuevo', 5, 2, 1450, 1995, 12],
  ['teclado', 'TE-KOR-03', 'Korg', 'minilogue XD', 'En exhibición', 1, 0, 5100, 6800, 12],
  ['piano', 'PI-ROL-01', 'Roland', 'FP-30X', 'Nuevo', 2, 1, 6200, 8100, 24],
  ['bateria', 'BT-PEA-01', 'Pearl', 'Roadshow 5 piezas', 'Nuevo', 2, 1, 4300, 5895, 12],
  ['bateria', 'BT-ROL-02', 'Roland', 'TD-07KV', 'Nuevo', 1, 1, 8200, 10900, 24],
  ['cajon', 'CJ-MEI-01', 'Meinl', 'Headliner HCAJ1', 'Nuevo', 4, 1, 850, 1250, 6],
  ['saxofon', 'SX-YAM-01', 'Yamaha', 'YAS-280 Alto', 'Nuevo', 1, 1, 9800, 12900, 24],
  ['trompeta', 'TR-BAC-01', 'Bach', 'TR300H2', 'Nuevo', 2, 1, 4400, 5950, 12],
  ['flauta', 'FL-YAM-01', 'Yamaha', 'YFL-222', 'Nuevo', 3, 1, 4100, 5495, 12],
  ['amplificador', 'AM-FEN-01', 'Fender', 'Frontman 20G', 'Nuevo', 6, 2, 890, 1295, 12],
  ['amplificador', 'AM-BOS-02', 'Boss', 'Katana-50 Gen 3', 'Nuevo', 3, 1, 2350, 3150, 24],
  ['altavoz', 'BO-YAM-01', 'Yamaha', 'HS5', 'Nuevo', 4, 2, 1500, 2050, 12],
  ['microfono', 'MI-SHU-01', 'Shure', 'SM58', 'Nuevo', 7, 2, 780, 1095, 24],
  ['cuerdas-juego', 'AC-DAD-01', "D'Addario", 'EXL110 eléctrica 10-46', 'Nuevo', 6, 12, 48, 85, 0],
  ['cuerdas-juego', 'AC-ERN-02', 'Ernie Ball', 'Regular Slinky 10-46', 'Nuevo', 28, 10, 50, 90, 0],
  ['cuerdas-juego', 'AC-DAD-03', "D'Addario", 'EJ16 acústica 12-53', 'Nuevo', 19, 10, 62, 110, 0],
  ['baquetas', 'AC-VIC-01', 'Vic Firth', '5A American Classic', 'Nuevo', 4, 8, 78, 130, 0],
  ['baquetas', 'AC-PRO-02', 'ProMark', 'Classic 7A', 'Nuevo', 0, 6, 74, 125, 0],
  ['cable', 'AC-PLA-01', 'Planet Waves', 'Classic Series 3 m', 'Nuevo', 22, 8, 95, 165, 0],
  ['cable', 'AC-HOS-02', 'Hosa', 'XLR 6 m', 'Nuevo', 14, 6, 88, 150, 0],
  ['puas', 'AC-DUN-01', 'Dunlop', 'Tortex 0.73 mm, 12 unidades', 'Nuevo', 31, 10, 32, 60, 0],
  ['parche', 'AC-REM-01', 'Remo', 'Ambassador 14"', 'Nuevo', 9, 4, 115, 185, 0],
  ['pedal', 'AC-BOS-01', 'Boss', 'TU-3 afinador', 'Nuevo', 5, 2, 720, 985, 0],
];

const CUSTOMERS = [
  ['Lucía Morales', '5555-0142', 'lucia.morales@example.com'],
  ['Diego Castillo', '5555-0187', 'diego.castillo@example.com'],
  ['Academia Allegro', '5555-0110', 'compras@allegro.example.com'],
  ['Andrea Xicará', '5555-0163', 'andrea.xicara@example.com'],
  ['Marco Tulio Reyes', '5555-0129', ''],
  ['Banda Los Faroles', '5555-0175', 'losfaroles@example.com'],
];

// hace cuántos días, [sku, cantidad]..., cliente (índice o null), pago, descuento %
const SALES = [
  [27, [['PI-ROL-01', 1]], 2, 'transferencia', 5],
  [25, [['AC-ERN-02', 3], ['AC-DUN-01', 2]], null, 'efectivo', 0],
  [23, [['GA-YAM-01', 2]], 2, 'transferencia', 10],
  [21, [['BA-IBA-02', 1], ['AC-PLA-01', 1]], 1, 'tarjeta', 0],
  [18, [['AC-VIC-01', 3], ['AC-REM-01', 1]], 5, 'efectivo', 0],
  [16, [['TE-CAS-02', 1]], null, 'tarjeta', 0],
  [13, [['MI-SHU-01', 2], ['AC-HOS-02', 2]], 5, 'transferencia', 5],
  [11, [['VI-STE-01', 1]], 3, 'efectivo', 0],
  [10, [['FL-YAM-01', 1]], 2, 'tarjeta', 0],
  [9, [['AC-DAD-01', 4]], null, 'efectivo', 0],
  [6, [['GE-SQU-04', 1], ['AC-PLA-01', 1]], 1, 'tarjeta', 0],
  [6, [['AC-DAD-03', 2]], null, 'efectivo', 0],
  [5, [['GA-YAM-01', 1], ['AC-DUN-01', 1]], 0, 'efectivo', 0],
  [4, [['AM-BOS-02', 1]], 1, 'tarjeta', 0],
  [4, [['AC-ERN-02', 2]], null, 'efectivo', 0],
  [3, [['BT-PEA-01', 1], ['AC-VIC-01', 2]], 5, 'transferencia', 5],
  [2, [['UK-KAL-01', 1]], null, 'efectivo', 0],
  [2, [['AC-DAD-01', 2], ['AC-DUN-01', 2]], null, 'efectivo', 0],
  [1, [['TE-YAM-01', 1]], 3, 'tarjeta', 0],
  [0, [['AC-ERN-02', 2], ['AC-DUN-01', 1]], null, 'efectivo', 0],
  [0, [['AM-FEN-01', 1], ['AC-PLA-01', 1]], 4, 'tarjeta', 0],
  [0, [['GA-COR-03', 1]], 0, 'transferencia', 5],
];

// cliente, instrumento, trabajo, costo, entrega (días desde hoy), estado, recibido hace (días)
const REPAIRS = [
  [1, 'Fender Stratocaster', 'Calibración completa y cambio de cuerdas', 250, 1, 'reparacion', 3],
  [5, 'Batería Pearl Export', 'Cambio de parches en tom y redoblante', 420, 3, 'recibido', 1],
  [4, 'Amplificador Marshall DSL40', 'No enciende. Revisar fuente y bulbos', 650, -1, 'reparacion', 8],
  [3, 'Violín Stentor 3/4', 'Ajuste de puente y alma', 180, 0, 'listo', 4],
  [0, 'Yamaha F310', 'Reparar clavija floja y pulir trastes', 200, 5, 'recibido', 0],
  [2, 'Clavinova CLP-625', 'Limpieza de contactos, tres teclas sin sonido', 550, -6, 'entregado', 12],
];

/** Series ficticias pero estables y únicas por producto: GEFEN01-2437 */
const serialFor = (sku, n) => `${sku.replace(/-/g, '')}-${2400 + n * 37}`;

export const emptyCart = () => ({
  items: [], discountType: 'percent', discountValue: '', payment: 'efectivo', received: '', reference: '', customerId: null,
});

const SHOP = { name: 'Sexta Cuerda', address: 'Dirección de ejemplo, Guatemala', phone: '5555-0100' };

/** Estado sin productos ni ventas, para empezar a usar la app de verdad. */
export const emptyState = (shop = SHOP) => ({
  version: 1, shop, products: [], customers: [], sales: [], repairs: [], counters: {}, cart: emptyCart(),
});

export function seedState(now = new Date()) {
  // Unidades que las ventas de prueba descontarán: se suman antes para que la
  // existencia final sea la de la tabla de arriba.
  const sold = {};
  SALES.forEach(([, items]) => items.forEach(([sku, q]) => (sold[sku] = (sold[sku] ?? 0) + q)));

  let state = {
    ...emptyState(),
    products: PRODUCTS.map(([type, sku, brand, model, condition, stock, minStock, cost, price, warrantyMonths], i) => {
      const units = stock + (sold[sku] ?? 0);
      return {
        id: `p${i + 1}`, sku, brand, model, type, category: TYPE[type].category, condition,
        stock: units, minStock, cost, price, warrantyMonths,
        serials: TYPE[type].serial ? Array.from({ length: units }, (_, n) => serialFor(sku, n + 1)) : [],
      };
    }),
    customers: CUSTOMERS.map(([name, phone, email], i) => ({ id: `c${i + 1}`, name, phone, email })),
    counters: { product: PRODUCTS.length, customer: CUSTOMERS.length, sale: 1040, warranty: 610, repair: REPAIRS.length + 230 },
  };

  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todays = SALES.filter(([d]) => d === 0).length;
  let t = 0;
  SALES.forEach(([daysAgo, items, customer, payment, discount], i) => {
    // Las ventas de hoy se reparten entre la medianoche y este momento.
    const date = daysAgo === 0
      ? new Date(Math.max(midnight.getTime(), now.getTime() - (todays - t++) * 47 * 60000))
      : new Date(addDays(midnight, -daysAgo).getTime() + (9 * 60 + ((i * 97) % 510)) * 60000);
    const cart = {
      ...emptyCart(),
      items: items.map(([sku, qty]) => {
        const p = state.products.find((x) => x.sku === sku);
        return { productId: p.id, qty, serials: p.serials.slice(0, qty) };
      }),
      payment,
      discountValue: discount,
      customerId: customer === null ? null : `c${customer + 1}`,
    };
    const due = cart.items.reduce((s, l) => s + state.products.find((p) => p.id === l.productId).price * l.qty, 0);
    cart.received = Math.ceil(due / 100) * 100;
    state = completeSale(state, cart, date).state;
  });

  state.repairs = REPAIRS.map(([c, instrument, description, cost, due, status, ago], i) => ({
    id: `R-${String(231 + i).padStart(5, '0')}`, customerId: `c${c + 1}`, instrument, description, cost,
    dueDate: toDateKey(addDays(now, due)), status,
    createdAt: addDays(now, -ago).toISOString(),
    deliveredAt: status === 'entregado' ? addDays(now, due).toISOString() : null,
  }));
  return state;
}
