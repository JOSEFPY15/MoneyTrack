const users = require('../models/users');
const { isAdministrator } = require('../controllers/authController');

async function requireAdmin(req, res, next) {
    try {
        const user = await users.findPublicById(req.user.id);
        if (!user || !isAdministrator(user.email)) return res.status(403).json({ error: 'No tienes permiso para acceder a la administración.' });
        return next();
    } catch (error) { return next(error); }
}

module.exports = { requireAdmin };
