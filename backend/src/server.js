require('dotenv').config({ path: require('node:path').resolve(__dirname, '../.env') });
const app = require('./app');
const pool = require('./config/database');

const port = Number(process.env.PORT || 3000);
const jwtSecret = process.env.JWT_SECRET || '';
if (Buffer.byteLength(jwtSecret, 'utf8') < 32) {
    throw new Error('JWT_SECRET is required and must contain at least 32 bytes. Configure it in backend/.env.');
}
for (const key of ['DB_HOST', 'DB_USER', 'DB_NAME']) {
    if (!process.env[key]) throw new Error(`${key} is required in backend/.env.`);
}
if (process.env.NODE_ENV === 'production' && !process.env.FRONTEND_ORIGINS) {
    throw new Error('FRONTEND_ORIGINS is required in production.');
}
if (!process.env.ADMIN_EMAILS?.trim()) console.warn('ADMIN_EMAILS is not configured; the administration area will be unavailable.');
if (process.env.COOKIE_SAME_SITE?.toLowerCase() === 'none' && process.env.NODE_ENV !== 'production') {
    throw new Error('COOKIE_SAME_SITE=none requires HTTPS production mode.');
}

const server = app.listen(port, '0.0.0.0', () => {
    console.log(`MoneyTrack API listening on port ${port}`);
});

function shutdown() {
    server.close(async () => { await pool.end(); process.exit(0); });
    setTimeout(() => process.exit(1), 10000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
