const express = require('express');
const { authenticate } = require('../middleware/authenticate');
const controller = require('../controllers/transactionController');

const router = express.Router();
router.use(authenticate);
router.get('/categories', controller.categories);
router.get('/', controller.list);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);

module.exports = router;
