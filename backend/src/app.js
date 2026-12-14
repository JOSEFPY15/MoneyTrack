const crypto = require('node:crypto');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const pool = require('./config/database');
const authRoutes = require('./routes/authRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const budgetRoutes = require('./routes/budgetRoutes');
const savingsRoutes = require('./routes/savingsRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');
const searchRoutes = require('./routes/searchRoutes');

const app = express();
const isProduction = process.env.NODE_ENV === 'production';
const allowedOrigins = (process.env.FRONTEND_ORIGINS || (isProduction ? '' : 'http://127.0.0.1:5173,http://localhost:5173'))
    .split(',').map((origin) => origin.trim()).filter(Boolean);

// Vite elige otro puerto si el predeterminado ya está ocupado. En desarrollo
// solo se admiten hosts loopback; producción conserva la lista exacta configurada.
function isAllowedOrigin(origin) {
    if (allowedOrigins.includes(origin)) return true;
    if (isProduction) return false;
    try {
        const url = new URL(origin);
        return url.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(url.hostname) && Number(url.port) >= 1024;
    } catch {
        return false;
    }
}

app.disable('x-powered-by');
if (process.env.TRUST_PROXY_HOPS) {
    const hops = Number(process.env.TRUST_PROXY_HOPS);
    if (!Number.isInteger(hops) || hops < 1 || hops > 5) throw new Error('TRUST_PROXY_HOPS must be an integer from 1 to 5.');
    app.set('trust proxy', hops);
}

app.use((req, res, next) => {
    req.requestId = crypto.randomUUID();
    res.setHeader('X-Request-Id', req.requestId);
    next();
});
app.use(helmet({
    contentSecurityPolicy: isProduction ? {
        directives: {
            defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
            fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'], imgSrc: ["'self'", 'data:', 'blob:'],
            objectSrc: ["'none'"], frameAncestors: ["'none'"], baseUri: ["'self'"], formAction: ["'self'"],
        },
    } : false,
}));
app.use((req, res, next) => {
    const origin = req.get('Origin');
    if (origin && !isAllowedOrigin(origin)) return res.status(403).json({ error: 'Origen no autorizado.' });
    next();
});
app.use(cors({ origin: (origin, callback) => callback(null, !origin || isAllowedOrigin(origin)), credentials: true, methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'], allowedHeaders: ['Content-Type'] }));
app.use(express.json({ limit: '32kb', strict: true }));
app.use(cookieParser());
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: 'draft-8', legacyHeaders: false }));

app.get('/', (req, res) => res.json({ message: 'MoneyTrack API funcionando' }));
app.get('/api/health', async (req, res, next) => {
    try {
        await pool.query('SELECT 1');
        return res.json({ status: 'OK' });
    } catch (error) {
        return next(error);
    }
});
app.get('/api/docs', (req, res) => res.json({
    authentication: ['POST /api/auth/register', 'POST /api/auth/login', 'POST /api/auth/logout', 'GET /api/auth/me'],
    administration: ['GET /api/admin/users', 'PUT /api/admin/users/:userId', 'DELETE /api/admin/users/:userId', 'GET /api/admin/users/:userId/categories', 'GET /api/admin/users/:userId/transactions', 'PUT /api/admin/users/:userId/transactions/:transactionId', 'DELETE /api/admin/users/:userId/transactions/:transactionId'],
    transactions: ['GET /api/transactions/categories', 'POST /api/transactions/categories', 'PUT /api/transactions/categories/:categoryId', 'DELETE /api/transactions/categories/:categoryId', 'GET /api/transactions', 'GET /api/transactions/:id', 'POST /api/transactions', 'PUT /api/transactions/:id', 'DELETE /api/transactions/:id'],
    budgets: ['GET /api/budgets', 'POST /api/budgets', 'PUT /api/budgets/:id', 'DELETE /api/budgets/:id'],
    savings: ['GET /api/savings', 'POST /api/savings', 'GET /api/savings/:id/contributions', 'POST /api/savings/:id/contributions', 'PUT /api/savings/:id/contributions/:contributionId', 'DELETE /api/savings/:id/contributions/:contributionId', 'PUT /api/savings/:id', 'DELETE /api/savings/:id'],
    dashboard: ['GET /api/dashboard/summary', 'GET /api/dashboard/charts', 'GET /api/dashboard/recent'],
    profile: ['GET /api/users/profile', 'PUT /api/users/profile'],
    search: ['GET /api/search?q=&module='],
}));
app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/savings', savingsRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);

app.use((req, res) => res.status(404).json({ error: 'No se encontró el recurso solicitado.' }));
app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    console.error(`API request failed [${req.requestId}] code=${error.code || 'INTERNAL'}`);
    if (error.type === 'entity.too.large') return res.status(413).json({ error: 'La solicitud es demasiado grande.' });
    if (error instanceof SyntaxError && error.status === 400 && 'body' in error) return res.status(400).json({ error: 'El cuerpo JSON no es válido.' });
    return res.status(500).json({ error: 'Ocurrió un error interno. Comparte el identificador de solicitud con soporte.', requestId: req.requestId });
});

module.exports = app;
