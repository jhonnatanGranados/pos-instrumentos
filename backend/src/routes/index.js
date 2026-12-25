import { Router } from 'express';
import {
  backupController as backup, customerController as customers, productController as products,
  repairController as repairs, saleController as sales, shopController as shop,
} from '../controllers/index.js';

const router = Router();

router.get('/health', (req, res) => res.json({ ok: true }));

router.route('/shop').get(shop.show).put(shop.update);

router.route('/products').get(products.list).post(products.create);
router.route('/products/:id').put(products.update).delete(products.remove);

router.route('/customers').get(customers.list).post(customers.create);
router.route('/customers/:id').put(customers.update).delete(customers.remove);

router.route('/sales').get(sales.list).post(sales.create);
router.post('/sales/:id/void', sales.void);

router.route('/repairs').get(repairs.list).post(repairs.create);
router.route('/repairs/:id').put(repairs.update).delete(repairs.remove);
router.patch('/repairs/:id/status', repairs.setStatus);

router.get('/backup', backup.download);
router.post('/backup/restore', backup.restore);
router.post('/backup/reset', backup.reset);

export default router;
