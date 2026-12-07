const express = require('express');
const { authenticate } = require('../middleware/authenticate');
const controller = require('../controllers/userController');

const router = express.Router();
router.use(authenticate);
router.get('/profile', controller.profile);
router.put('/profile', controller.updateProfile);

module.exports = router;
