const jwt = require('jsonwebtoken');
const crypto = require('node:crypto');
const sessions = require('../models/sessions');

const COOKIE_NAME = 'moneytrack_session';

async function sessionFromRequest(req, res) {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) return null;
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'], issuer: 'moneytrack-api', audience: 'moneytrack-web' });
    const userId = Number(payload.sub);
    if (!Number.isSafeInteger(userId) || userId < 1 || typeof payload.jti !== 'string' || payload.jti.length !== 64) throw new Error('Invalid session claims');
    const tokenIdHash = crypto.createHash('sha256').update(payload.jti).digest('hex');
    if (!await sessions.isActive(tokenIdHash, userId)) throw new Error('Session revoked');
    // Este identificador validado es la única fuente de propiedad para controladores y modelos.
    req.user = { id: userId };
    req.sessionIdHash = tokenIdHash;
    return true;
}

async function authenticate(req, res, next) {
    if (!req.cookies?.[COOKIE_NAME]) return res.status(401).json({ error: 'Debes iniciar sesión.' });
    try {
        await sessionFromRequest(req, res);
        return next();
    } catch (error) {
        if (error.code) return next(error);
        res.clearCookie(COOKIE_NAME, cookieOptions());
        return res.status(401).json({ error: 'La sesión no es válida o expiró.' });
    }
}

async function optionalSession(req, res, next) {
    if (!req.cookies?.[COOKIE_NAME]) return next();
    try { await sessionFromRequest(req, res); }
    catch { res.clearCookie(COOKIE_NAME, cookieOptions()); }
    return next();
}

function cookieOptions() {
    const configured = process.env.COOKIE_SAME_SITE || 'strict';
    const requestedSameSite = ['strict', 'lax', 'none'].includes(configured.toLowerCase()) ? configured.toLowerCase() : 'strict';
    const sameSite = requestedSameSite === 'none' && process.env.NODE_ENV !== 'production' ? 'strict' : requestedSameSite;
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production' || sameSite === 'none',
        sameSite,
        path: '/',
    };
}

module.exports = { authenticate, optionalSession, cookieOptions, COOKIE_NAME };
