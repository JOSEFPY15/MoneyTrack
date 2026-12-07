const pool = require('../config/database');

async function searchUsers(search = '', limit = 50, offset = 0) {
    const term = `%${search}%`;
    const [rows] = await pool.execute(
        `SELECT u.id, u.name, u.email, u.created_at AS createdAt,
                (SELECT COUNT(*) FROM transactions t WHERE t.user_id=u.id) AS transactionCount
         FROM users u WHERE (? = '' OR u.name LIKE ? OR u.email LIKE ?)
         ORDER BY u.id DESC LIMIT ? OFFSET ?`, [search, term, term, limit, offset]
    );
    const [[{ total }]] = await pool.execute(
        "SELECT COUNT(*) AS total FROM users WHERE (? = '' OR name LIKE ? OR email LIKE ?)", [search, term, term]
    );
    return { users: rows, total: Number(total) };
}

async function updateUser(id, { name, email }) {
    const [result] = await pool.execute('UPDATE users SET name=?, email=? WHERE id=?', [name, email, id]);
    if (!result.affectedRows) {
        const [existing] = await pool.execute('SELECT id, name, email, created_at AS createdAt FROM users WHERE id=? LIMIT 1', [id]);
        return existing[0] || null;
    }
    const [rows] = await pool.execute('SELECT id, name, email, created_at AS createdAt FROM users WHERE id=? LIMIT 1', [id]);
    return rows[0] || null;
}

async function deleteUser(id) {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const [[user]] = await connection.execute('SELECT id FROM users WHERE id=? FOR UPDATE', [id]);
        if (!user) { await connection.rollback(); return false; }
        await connection.execute('DELETE FROM transactions WHERE user_id=?', [id]);
        await connection.execute('DELETE FROM budgets WHERE user_id=?', [id]);
        await connection.execute('DELETE FROM categories WHERE user_id=?', [id]);
        await connection.execute('DELETE FROM savings_goals WHERE user_id=?', [id]);
        await connection.execute('DELETE FROM auth_sessions WHERE user_id=?', [id]);
        await connection.execute('DELETE FROM users WHERE id=?', [id]);
        await connection.commit();
        return true;
    } catch (error) { await connection.rollback(); throw error; }
    finally { connection.release(); }
}

module.exports = { searchUsers, updateUser, deleteUser };
