const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('node:crypto');
const users = require('../models/users');
const sessions = require('../models/sessions');
const { validateRegistration, cleanText } = require('../utils/validation');
const { COOKIE_NAME, cookieOptions } = require('../middleware/authenticate');

const DUMMY_PASSWORD_HASH = bcrypt.hashSync('moneytrack-invalid-login-dummy', 12);

async function issueSession(res, user) {
    await sessions.removeExpired();
    const tokenId = crypto.randomBytes(32).toString('hex');
    const tokenIdHash = crypto.createHash('sha256').update(tokenId).digest('hex');
    const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000);
    await sessions.create(tokenIdHash, Number(user.id), expiresAt);
    const token = jwt.sign({ sub: Number(user.id), jti: tokenId }, process.env.JWT_SECRET, {
        algorithm: 'HS256',
        expiresIn: '8h',
        issuer: 'moneytrack-api',
        audience: 'moneytrack-web',
    });
    res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: 8 * 60 * 60 * 1000 });
}

async function register(req, res, next) {
    const parsed = validateRegistration(req.body);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    try {
        const existing = await users.findByEmail(parsed.value.email);
        if (existing) return res.status(409).json({ error: 'Ya existe una cuenta con ese correo.' });
        const passwordHash = await bcrypt.hash(parsed.value.password, 12);
        const created = await users.create({ ...parsed.value, passwordHash });
        const user = { id: created.id, name: created.name, email: created.email };
        await issueSession(res, user);
        return res.status(201).json({ user });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Ya existe una cuenta con ese correo.' });
        return next(error);
    }
}

async function login(req, res, next) {
    const email = cleanText(req.body?.email).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!email || !password || email.length > 150 || password.length > 200) {
        return res.status(400).json({ error: 'Ingresa un correo y una contraseña válidos.' });
    }
    try {
        const user = await users.findByEmail(email);
        const valid = await bcrypt.compare(password, user?.password || DUMMY_PASSWORD_HASH);
        if (!user || !valid) return res.status(401).json({ error: 'El correo o la contraseña no son correctos.' });
        await issueSession(res, user);
        return res.json({ user: { id: user.id, name: user.name, email: user.email } });
    } catch (error) {
        return next(error);
    }
}

async function logout(req, res, next) {
    try { if (req.sessionIdHash && req.user?.id) await sessions.revoke(req.sessionIdHash, req.user.id); }
    catch (error) { return next(error); }
    res.clearCookie(COOKIE_NAME, cookieOptions());
    return res.status(204).end();
}

async function me(req, res, next) {
    try {
        const user = await users.findPublicById(req.user.id);
        if (!user) return res.status(401).json({ error: 'La cuenta ya no está disponible.' });
        return res.json({ user: { ...user, isAdmin: isAdministrator(user.email) } });
    } catch (error) {
        return next(error);
    }
}

function isAdministrator(email) {
    const configured = (process.env.ADMIN_EMAILS || '').split(',').map((value) => value.trim().toLowerCase()).filter(Boolean);
    return configured.includes(String(email || '').toLowerCase());
}

module.exports = { register, login, logout, me, issueSession, isAdministrator };
