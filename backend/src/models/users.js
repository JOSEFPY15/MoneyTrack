const pool = require('../config/database');

async function findByEmail(email) {
    const [rows] = await pool.execute('SELECT id, name, email, password, created_at FROM users WHERE email = ? LIMIT 1', [email]);
    return rows[0] || null;
}

async function findPublicById(id) {
    const [rows] = await pool.execute('SELECT id, name, email, created_at FROM users WHERE id = ? LIMIT 1', [id]);
    return rows[0] || null;
}

async function create({ name, email, passwordHash }) {
    const [result] = await pool.execute('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, passwordHash]);
    return { id: result.insertId, name, email };
}

async function updateProfile(id, { name, email }) {
    await pool.execute('UPDATE users SET name = ?, email = ? WHERE id = ?', [name, email, id]);
    return findPublicById(id);
}

async function updateAccount(id, { name, email, passwordHash }) {
    if (passwordHash) {
        await pool.execute('UPDATE users SET name=?, email=?, password=? WHERE id=?', [name, email, passwordHash, id]);
    } else {
        await pool.execute('UPDATE users SET name=?, email=? WHERE id=?', [name, email, id]);
    }
    return findPublicById(id);
}

async function updatePassword(id, passwordHash) {
    await pool.execute('UPDATE users SET password = ? WHERE id = ?', [passwordHash, id]);
}

module.exports = { findByEmail, findPublicById, create, updateProfile, updateAccount, updatePassword };
