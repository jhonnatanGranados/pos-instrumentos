// Catálogo fijo: categorías, tipos de producto y listas de opciones.

export const CATEGORIES = [
  { id: 'cuerdas', label: 'Cuerdas' },
  { id: 'teclados', label: 'Teclados y pianos' },
  { id: 'percusion', label: 'Percusión' },
  { id: 'viento', label: 'Viento' },
  { id: 'audio', label: 'Audio y amplificación' },
  { id: 'accesorios', label: 'Accesorios' },
];

/**
 * Tipos de producto. `art` elige la ilustración (ver components/InstrumentArt).
 * `serial: true` significa que cada unidad lleva número de serie y garantía.
 */
export const TYPES = [
  { id: 'guitarra-electrica', label: 'Guitarra eléctrica', category: 'cuerdas', art: 'electric', serial: true },
  { id: 'guitarra-acustica', label: 'Guitarra acústica', category: 'cuerdas', art: 'acoustic', serial: true },
  { id: 'bajo', label: 'Bajo', category: 'cuerdas', art: 'bass', serial: true },
  { id: 'violin', label: 'Violín', category: 'cuerdas', art: 'violin', serial: true },
  { id: 'ukulele', label: 'Ukulele', category: 'cuerdas', art: 'ukulele', serial: true },
  { id: 'teclado', label: 'Teclado o sintetizador', category: 'teclados', art: 'keyboard', serial: true },
  { id: 'piano', label: 'Piano digital', category: 'teclados', art: 'piano', serial: true },
  { id: 'bateria', label: 'Batería', category: 'percusion', art: 'drums', serial: true },
  { id: 'cajon', label: 'Cajón', category: 'percusion', art: 'cajon', serial: true },
  { id: 'saxofon', label: 'Saxofón', category: 'viento', art: 'sax', serial: true },
  { id: 'trompeta', label: 'Trompeta', category: 'viento', art: 'trumpet', serial: true },
  { id: 'flauta', label: 'Flauta o clarinete', category: 'viento', art: 'flute', serial: true },
  { id: 'amplificador', label: 'Amplificador', category: 'audio', art: 'amp', serial: true },
  { id: 'altavoz', label: 'Bocina o monitor', category: 'audio', art: 'speaker', serial: true },
  { id: 'microfono', label: 'Micrófono', category: 'audio', art: 'mic', serial: true },
  { id: 'cuerdas-juego', label: 'Juego de cuerdas', category: 'accesorios', art: 'strings', serial: false },
  { id: 'baquetas', label: 'Baquetas', category: 'accesorios', art: 'sticks', serial: false },
  { id: 'cable', label: 'Cable', category: 'accesorios', art: 'cable', serial: false },
  { id: 'puas', label: 'Púas', category: 'accesorios', art: 'picks', serial: false },
  { id: 'parche', label: 'Parche de batería', category: 'accesorios', art: 'head', serial: false },
  { id: 'pedal', label: 'Pedal o afinador', category: 'accesorios', art: 'pedal', serial: false },
  { id: 'otro', label: 'Otro accesorio', category: 'accesorios', art: 'other', serial: false },
];

export const CONDITIONS = ['Nuevo', 'Usado', 'En exhibición'];

export const PAYMENT_METHODS = [
  { id: 'efectivo', label: 'Efectivo' },
  { id: 'tarjeta', label: 'Tarjeta' },
  { id: 'transferencia', label: 'Transferencia' },
];

export const REPAIR_STATUS = [
  { id: 'recibido', label: 'Recibido' },
  { id: 'reparacion', label: 'En reparación' },
  { id: 'listo', label: 'Listo para entregar' },
  { id: 'entregado', label: 'Entregado' },
];

const byId = (list) => Object.fromEntries(list.map((x) => [x.id, x]));
export const TYPE = byId(TYPES);
export const CATEGORY = byId(CATEGORIES);
export const PAYMENT = byId(PAYMENT_METHODS);
export const REPAIR = byId(REPAIR_STATUS);

export const productName = (p) => `${p.brand} ${p.model}`;
export const isSerialized = (p) => Boolean(TYPE[p.type]?.serial);

/** Estado de existencias que define la etiqueta verde, amarilla o roja. */
export const stockStatus = (p) => (p.stock <= 0 ? 'agotado' : p.stock <= p.minStock ? 'bajo' : 'disponible');
