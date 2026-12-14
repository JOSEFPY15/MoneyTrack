
const mysql = require('mysql2/promise');
require('dotenv').config();

const sslCa = process.env.DB_SSL_CA_BASE64?.trim()
    ? Buffer.from(process.env.DB_SSL_CA_BASE64.trim(), 'base64').toString('utf8')
    : undefined;

const ssl = process.env.DB_SSL === 'true'
    ? { rejectUnauthorized: true, ...(sslCa ? { ca: sslCa } : {}) }
    : undefined;

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    connectTimeout: 10000,
    enableKeepAlive: true,
    dateStrings: true,
    timezone: 'Z',
    ...(ssl ? { ssl } : {})
});

module.exports = pool;

