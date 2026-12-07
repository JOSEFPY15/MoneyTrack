const pool = require('../config/database');

async function create(tokenIdHash, userId, expiresAt) {
    await pool.execute('INSERT INTO auth_sessions (token_id_hash,user_id,expires_at) VALUES (?,?,?)', [tokenIdHash, userId, expiresAt]);
}

async function isActive(tokenIdHash, userId) {
    const [rows] = await pool.execute('SELECT 1 AS active FROM auth_sessions WHERE token_id_hash=? AND user_id=? AND expires_at>UTC_TIMESTAMP() LIMIT 1', [tokenIdHash, userId]);
    return rows.length > 0;
}

async function revoke(tokenIdHash, userId) {
    await pool.execute('DELETE FROM auth_sessions WHERE token_id_hash=? AND user_id=?', [tokenIdHash, userId]);
}

async function revokeForUser(userId) {
    await pool.execute('DELETE FROM auth_sessions WHERE user_id=?', [userId]);
}

async function removeExpired() {
    await pool.execute('DELETE FROM auth_sessions WHERE expires_at<=UTC_TIMESTAMP()');
}

module.exports = { create, isActive, revoke, revokeForUser, removeExpired };
