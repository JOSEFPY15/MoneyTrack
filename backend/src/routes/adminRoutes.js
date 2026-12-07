const express = require('express');
const { authenticate } = require('../middleware/authenticate');
const { requireAdmin } = require('../middleware/requireAdmin');
const controller = require('../controllers/adminController');

const router = express.Router();
router.use(authenticate, requireAdmin);
router.get('/users', controller.listUsers);
router.put('/users/:userId', controller.updateUser);
router.delete('/users/:userId', controller.deleteUser);
router.get('/users/:userId/categories', controller.listCategories);
router.get('/users/:userId/transactions', controller.listTransactions);
router.put('/users/:userId/transactions/:transactionId', controller.updateTransaction);
router.delete('/users/:userId/transactions/:transactionId', controller.deleteTransaction);

module.exports = router;
