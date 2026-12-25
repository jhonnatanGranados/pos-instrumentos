// Modelo (la M de MVC): tablas de la base y sus relaciones.

import { DataTypes as T } from 'sequelize';
import { sequelize } from '../config/database.js';

// Funciones y no objetos: Sequelize escribe sobre cada definición de columna.
const pk = () => ({ type: T.INTEGER, primaryKey: true, autoIncrement: true });
/** PostgreSQL entrega los numeric como texto; aquí se leen como número. */
const money = (name) => ({
  type: T.DECIMAL(12, 2),
  allowNull: false,
  get() { return Number(this.getDataValue(name)); },
});
const text = () => ({ type: T.STRING, allowNull: false });
const int = () => ({ type: T.INTEGER, allowNull: false });

export const Category = sequelize.define('Category', { id: { type: T.STRING, primaryKey: true }, label: text(), position: int() }, { tableName: 'categories' });
export const ProductType = sequelize.define('ProductType', {
  id: { type: T.STRING, primaryKey: true }, categoryId: text(), label: text(), serialized: { type: T.BOOLEAN, allowNull: false }, position: int(),
}, { tableName: 'product_types' });
export const ProductCondition = sequelize.define('ProductCondition', { id: { type: T.SMALLINT, primaryKey: true }, name: text() }, { tableName: 'product_conditions' });
export const PaymentMethod = sequelize.define('PaymentMethod', { id: { type: T.STRING, primaryKey: true }, label: text() }, { tableName: 'payment_methods' });
export const RepairStatus = sequelize.define('RepairStatus', { id: { type: T.STRING, primaryKey: true }, label: text(), position: int() }, { tableName: 'repair_statuses' });
export const Brand = sequelize.define('Brand', { id: pk(), name: text() }, { tableName: 'brands' });
export const ShopSettings = sequelize.define('ShopSettings', { id: { type: T.SMALLINT, primaryKey: true, defaultValue: 1 }, name: text(), address: text(), phone: text() }, { tableName: 'shop_settings' });

export const Product = sequelize.define('Product', {
  id: pk(), sku: text(), brandId: int(), typeId: text(), conditionId: int(), model: text(),
  bulkStock: int(), minStock: int(), cost: money('cost'), price: money('price'), warrantyMonths: int(),
}, { tableName: 'products', timestamps: true, createdAt: false, updatedAt: false, deletedAt: 'deletedAt', paranoid: true });
export const ProductImage = sequelize.define('ProductImage', {
  productId: { type: T.INTEGER, primaryKey: true }, fileName: text(), author: text(), license: text(), licenseUrl: text(), sourceUrl: text(),
}, { tableName: 'product_images' });
export const ProductUnit = sequelize.define('ProductUnit', { id: pk(), productId: int(), serial: text(), status: { ...text(), defaultValue: 'disponible' } }, { tableName: 'product_units' });

export const Customer = sequelize.define('Customer', { id: pk(), name: text(), phone: text(), email: text() }, { tableName: 'customers' });

export const Sale = sequelize.define('Sale', {
  id: pk(), soldAt: { type: T.DATE, allowNull: false }, customerId: T.INTEGER, customerName: text(), paymentMethodId: text(), reference: text(),
  discountType: text(), discountValue: money('discountValue'), received: money('received'), voidedAt: T.DATE,
}, { tableName: 'sales' });
export const SaleItem = sequelize.define('SaleItem', {
  id: pk(), saleId: int(), productId: int(), description: text(), unitPrice: money('unitPrice'), quantity: int(),
}, { tableName: 'sale_items' });
export const SaleItemUnit = sequelize.define('SaleItemUnit', {
  saleItemId: { type: T.INTEGER, primaryKey: true }, unitId: { type: T.INTEGER, primaryKey: true },
}, { tableName: 'sale_item_units' });
export const Warranty = sequelize.define('Warranty', { id: pk(), saleItemId: int(), unitId: int(), startsOn: { type: T.DATEONLY, allowNull: false }, months: int() }, { tableName: 'warranties' });

export const Repair = sequelize.define('Repair', {
  id: pk(), customerId: int(), statusId: text(), instrument: text(), description: { type: T.TEXT, allowNull: false }, cost: money('cost'),
  dueDate: { type: T.DATEONLY, allowNull: false }, createdAt: { type: T.DATE, allowNull: false }, deliveredAt: T.DATE,
}, { tableName: 'repairs' });

/* ---------- Relaciones ---------- */
ProductType.belongsTo(Category, { as: 'category', foreignKey: 'categoryId' });
Product.belongsTo(Brand, { as: 'brand', foreignKey: 'brandId' });
Product.belongsTo(ProductType, { as: 'type', foreignKey: 'typeId' });
Product.belongsTo(ProductCondition, { as: 'condition', foreignKey: 'conditionId' });
Product.hasOne(ProductImage, { as: 'image', foreignKey: 'productId' });
Product.hasMany(ProductUnit, { as: 'units', foreignKey: 'productId' });
Sale.belongsTo(Customer, { as: 'customer', foreignKey: 'customerId' });
Sale.hasMany(SaleItem, { as: 'items', foreignKey: 'saleId' });
SaleItem.belongsTo(Product, { as: 'product', foreignKey: 'productId' });
SaleItem.belongsToMany(ProductUnit, { as: 'units', through: SaleItemUnit, foreignKey: 'saleItemId', otherKey: 'unitId' });
SaleItem.hasMany(Warranty, { as: 'warranties', foreignKey: 'saleItemId' });
Warranty.belongsTo(ProductUnit, { as: 'unit', foreignKey: 'unitId' });
Repair.belongsTo(Customer, { as: 'customer', foreignKey: 'customerId' });

export { sequelize };
