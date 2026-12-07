const express = require('express');
const { rateLimit } = require('express-rate-limit');
const controller = require('../controllers/authController');
const { authenticate, optionalSession } = require('../middleware/authenticate');

const router = express.Router();
const authLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Demasiados intentos. Espera unos minutos y vuelve a intentar.' },
});

router.post('/register', authLimit, controller.register);
router.post('/login', authLimit, controller.login);
router.post('/logout', optionalSession, controller.logout);
router.get('/me', authenticate, controller.me);

module.exports = router;
