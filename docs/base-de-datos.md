# Base de datos

PostgreSQL. El esquema está en [`backend/migrations/001-esquema-inicial.sql`](../backend/migrations/001-esquema-inicial.sql) y se aplica solo al arrancar el servidor. Los modelos de Sequelize están en [`backend/src/models`](../backend/src/models/index.js).

```mermaid
erDiagram
  categories ||--o{ product_types : agrupa
  product_types ||--o{ products : clasifica
  brands ||--o{ products : fabrica
  product_conditions ||--o{ products : describe
  products ||--o| product_images : muestra
  products ||--o{ product_units : "tiene series"
  customers |o--o{ sales : compra
  payment_methods ||--o{ sales : paga
  sales ||--|{ sale_items : contiene
  products ||--o{ sale_items : "se vende en"
  sale_items ||--o{ sale_item_units : entrega
  product_units ||--o{ sale_item_units : "sale en"
  sale_item_units ||--o| warranties : cubre
  customers ||--o{ repairs : solicita
  repair_statuses ||--o{ repairs : estado
```

`shop_settings` guarda una sola fila con los datos de la tienda.

## Normalización

**Primera forma normal.** Cada columna guarda un solo valor. Las series de un producto son filas de `product_units` y los productos de una venta son filas de `sale_items`, no listas dentro de un campo.

**Segunda forma normal.** La única clave compuesta es la de `sale_item_units`, que no tiene más columnas, así que no hay dependencias parciales. Los meses de la garantía viven en `warranties`.

**Tercera forma normal.** Ningún dato depende de otro que no sea la clave. Marca, tipo, estado y método de pago son tablas aparte. La categoría se obtiene del tipo, por eso `products` no la repite.

## Lo que se calcula y no se guarda

- Existencia de los instrumentos: unidades con estado `disponible`. Los accesorios no llevan serie y usan `products.bulk_stock`.
- Subtotal, descuento en quetzales, total y cambio de una venta.
- Vencimiento de la garantía: fecha de inicio más los meses.

## Datos que parecen repetidos, pero son historia

`sale_items.unit_price`, `sale_items.description` y `sales.customer_name` conservan lo que decía el comprobante ese día. Si mañana cambia el precio, la venta de hoy no cambia.

## Reglas que cuida la base

- No puede haber dos unidades disponibles con la misma serie, ni dos productos activos con el mismo SKU.
- La existencia, los costos y los descuentos no aceptan valores negativos.
- Cada venta se guarda en una transacción que bloquea sus productos. Dos cajas no pueden vender la misma unidad.
