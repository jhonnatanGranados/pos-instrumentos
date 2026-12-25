# Punto de venta para tienda de instrumentos

React 19, Tailwind CSS 4, Lucide React y Vite. No necesita servidor ni base de datos: guarda todo en `localStorage`.

## Usarla sin instalar nada

Abre `punto-de-venta.html` en el navegador. Es la app completa en un solo archivo.

## Trabajar con el código

Requiere Node 22 o posterior.

```bash
npm install
npm run dev      # desarrollo en http://localhost:5173
npm run build    # genera dist/index.html, un solo archivo
npm test         # pruebas de las reglas del negocio
```

## Estructura

| Carpeta | Contenido |
|---|---|
| `src/pages` | Una pantalla por módulo: panel, caja, inventario, taller, ventas, clientes |
| `src/components` | Menú, tabla, formularios, ticket, gráficas, ilustraciones y piezas básicas (`ui.jsx`) |
| `src/store/domain.js` | Reglas del negocio y validaciones, como funciones puras |
| `src/store/cart.js`, `selectors.js`, `store.js` | Carrito, cálculos del panel y guardado en `localStorage` |
| `src/data` | Catálogo de tipos y categorías, y datos de prueba |
| `src/lib` | Formato de dinero y fechas, ticket en PDF y descarga de archivos |

## Cambios frecuentes

- **Colores:** variables al inicio de `src/index.css`.
- **Categorías o tipos de producto:** `src/data/catalog.js`.
- **Moneda:** `formatMoney` en `src/lib/format.js`.
- **Texto del ticket y la garantía:** `ticketLines` en `src/lib/ticket.js`.

## Límites

- Los datos viven en un solo navegador. Usa Ajustes > Guardar respaldo para copiarlos a otro equipo.
- El comprobante es interno. No sustituye a la factura electrónica (FEL).
- No hay usuarios ni contraseñas.
