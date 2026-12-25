# Punto de venta para tienda de instrumentos

Caja, inventario con números de serie, garantías, taller, historial de ventas y clientes.

| Parte | Tecnología |
|---|---|
| Servidor | Node, Express 5, JavaScript |
| ORM | Sequelize 6 |
| Base de datos | PostgreSQL 17, en tercera forma normal ([diagrama y explicación](docs/base-de-datos.md)) |
| Interfaz | React 19, Tailwind CSS 4, Vite |
| Despliegue | Docker Compose |

## Levantarlo con Docker

1. Abre Docker Desktop y espera a que indique que está activo.
2. Copia `.env.example` como `.env` y escribe una clave en `DB_PASSWORD`.
3. Ejecuta `docker compose up --build -d`.
4. Entra a <http://localhost:5173>.

La primera vez se crean las tablas y los datos de ejemplo. `docker compose down` lo apaga sin borrar los datos.

## Levantarlo sin Docker

Requiere Node 22 o posterior.

```bash
npm run setup    # solo la primera vez
npm start        # http://localhost:5173
```

Usa PGlite, un PostgreSQL que corre dentro de Node. Los datos quedan en la carpeta `.pos-instrumentos` del usuario y son distintos de los de Docker.

Para editar la interfaz y ver los cambios al instante, deja `npm start` abierto y ejecuta `npm run dev` en otra terminal (<http://localhost:5174>). `npm test` corre las pruebas.

## Arquitectura MVC

Una petición recorre: ruta, controlador, servicio, modelo y vista.

| Capa | Carpeta | Qué hace |
|---|---|---|
| Modelo | `backend/src/models` | Tablas y relaciones con Sequelize |
| Vista | `backend/src/views` y `frontend/src` | Forma del JSON que se entrega y las pantallas de React |
| Controlador | `backend/src/controllers` | Recibe la petición, llama al servicio y responde |
| Servicios | `backend/src/services` | Reglas del negocio y transacciones |
| Rutas | `backend/src/routes` | Une cada dirección de `/api` con su controlador |

## Interfaz

| Elemento HTML | Archivo en `frontend/src/components` |
|---|---|
| `header` superior | `layout/Navbar.jsx` |
| `aside` y `nav` | `layout/Sidebar.jsx` |
| `footer` | `layout/Footer.jsx` |
| `article` | `pos/ProductCard.jsx`, `workshop/RepairCard.jsx` |
| `section` | `dashboard/` y `Card` en `common/ui.jsx` |

`App.jsx` coloca el `main` y `pages/` tiene una pantalla por módulo.

## Fotos

Son de Wikimedia Commons con licencia libre. El autor, la licencia y el enlace de cada una están en `backend/src/data/photos.js` y en "Créditos de las fotos", al pie de la página. Son de referencia: varias muestran un modelo parecido, no el exacto. Fueron recortadas y reducidas.

## Límites

- No hay usuarios ni contraseñas. Por eso solo abre en la computadora donde corre; no lo publiques en internet así.
- El comprobante es interno. No sustituye a la factura electrónica (FEL).
