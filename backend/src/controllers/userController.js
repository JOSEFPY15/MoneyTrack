const bcrypt = require('bcrypt');
const users = require('../models/users');
const sessions = require('../models/sessions');
const { issueSession } = require('./authController');
const { validateProfile } = require('../utils/validation');
const { isAdministrator } = require('./authController');

async function profile(req, res, next) {
    try {
        const user = await users.findPublicById(req.user.id);
        if (!user) return res.status(404).json({ error: 'No se encontró el perfil.' });
        return res.json({ user: { ...user, isAdmin: isAdministrator(user.email) } });
    } catch (error) { return next(error); }
}

async function updateProfile(req, res, next) {
    const parsed = validateProfile(req.body);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    try {
        let passwordHash;
        if (req.body.newPassword) {
            const currentPassword = typeof req.body.currentPassword === 'string' ? req.body.currentPassword : '';
            const newPassword = req.body.newPassword;
            const confirmation = req.body.passwordConfirm;
            if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{12,200}$/.test(newPassword) || newPassword !== confirmation) {
                return res.status(400).json({ error: 'La contraseña nueva debe cumplir los requisitos de seguridad y coincidir con su confirmación.' });
            }
            const publicUser = await users.findPublicById(req.user.id);
            if (!publicUser) return res.status(404).json({ error: 'No se encontró el perfil.' });
            const account = await users.findByEmail(publicUser.email);
            if (!account || !await bcrypt.compare(currentPassword, account.password)) return res.status(401).json({ error: 'La contraseña actual no es correcta.' });
            passwordHash = await bcrypt.hash(newPassword, 12);
        }
        const user = await users.updateAccount(req.user.id, { ...parsed.value, passwordHash });
        if (passwordHash) {
            await sessions.revokeForUser(req.user.id);
            await issueSession(res, user);
        }
        return res.json({ user });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Ya existe una cuenta con ese correo.' });
        return next(error);
    }
}

module.exports = { profile, updateProfile };
