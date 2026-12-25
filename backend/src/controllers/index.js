// Controladores (la C de MVC): leen la petición, llaman a un servicio y
// responden con el JSON que arma la vista.

import * as backup from '../services/backup.js';
import * as customers from '../services/customers.js';
import * as products from '../services/products.js';
import * as repairs from '../services/repairs.js';
import * as sales from '../services/sales.js';
import * as shop from '../services/shop.js';
import { notFound, parseCode, parseId } from '../lib/helpers.js';

/** Lee el identificador de la ruta: "12", "T-01041" o "R-00231". */
const idFrom = (read) => (req) => {
  const n = read(req.params.id);
  if (!n) throw notFound('No existe.');
  return n;
};
const id = idFrom(parseId);
const saleId = idFrom((v) => parseCode('T', v));
const repairId = idFrom((v) => parseCode('R', v));

export const productController = {
  list: async (req, res) => res.json(await products.listProducts()),
  create: async (req, res) => res.status(201).json(await products.saveProduct(req.body)),
  update: async (req, res) => res.json(await products.saveProduct(req.body, id(req))),
  remove: async (req, res) => { await products.deleteProduct(id(req)); res.status(204).end(); },
};

export const customerController = {
  list: async (req, res) => res.json(await customers.listCustomers()),
  create: async (req, res) => res.status(201).json(await customers.saveCustomer(req.body)),
  update: async (req, res) => res.json(await customers.saveCustomer(req.body, id(req))),
  remove: async (req, res) => { await customers.deleteCustomer(id(req)); res.status(204).end(); },
};

export const saleController = {
  list: async (req, res) => res.json(await sales.listSales()),
  create: async (req, res) => res.status(201).json(await sales.createSale(req.body)),
  void: async (req, res) => res.json(await sales.voidSale(saleId(req))),
};

export const repairController = {
  list: async (req, res) => res.json(await repairs.listRepairs()),
  create: async (req, res) => res.status(201).json(await repairs.saveRepair(req.body)),
  update: async (req, res) => res.json(await repairs.saveRepair(req.body, repairId(req))),
  setStatus: async (req, res) => res.json(await repairs.setRepairStatus(repairId(req), req.body.status)),
  remove: async (req, res) => { await repairs.deleteRepair(repairId(req)); res.status(204).end(); },
};

export const shopController = {
  show: async (req, res) => res.json(await shop.getShop()),
  update: async (req, res) => res.json(await shop.saveShop(req.body)),
};

export const backupController = {
  download: async (req, res) => res.json(await backup.exportState()),
  restore: async (req, res) => { await backup.importState(req.body); res.status(204).end(); },
  reset: async (req, res) => { await (req.body.empty ? backup.empty() : backup.seed()); res.status(204).end(); },
};
