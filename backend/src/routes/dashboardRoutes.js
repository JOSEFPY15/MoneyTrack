const express = require('express');
const { authenticate } = require('../middleware/authenticate');
const controller = require('../controllers/dashboardController');

const router = express.Router();
router.use(authenticate);
router.get('/summary', controller.summary);
router.get('/charts', controller.charts);
router.get('/recent', controller.recent);

module.exports = router;
