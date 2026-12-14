const express = require('express');
const { authenticate } = require('../middleware/authenticate');
const controller = require('../controllers/savingsController');

const router = express.Router();
router.use(authenticate);
router.get('/', controller.list);
router.post('/', controller.create);
router.get('/:id/contributions', controller.listContributions);
router.post('/:id/contributions', controller.addContribution);
router.put('/:id/contributions/:contributionId', controller.updateContribution);
router.delete('/:id/contributions/:contributionId', controller.removeContribution);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);

module.exports = router;
