const express = require('express');
const { authenticate } = require('../middleware/authenticate');
const controller = require('../controllers/budgetController');

const router = express.Router();
router.use(authenticate);
router.get('/', controller.list);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);

module.exports = router;
