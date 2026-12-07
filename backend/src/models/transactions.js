const pool = require('../config/database');

// Cada operación financiera recibe el propietario autenticado y lo incluye en su consulta SQL.
function filtersFor(userId, filters = {}) {
    const clauses = ['t.user_id = ?', '(c.user_id IS NULL OR c.user_id = ?)'];
    const params = [userId, userId];
    if (filters.from) { clauses.push('t.transaction_date >= ?'); params.push(filters.from); }
    if (filters.to) { clauses.push('t.transaction_date <= ?'); params.push(filters.to); }
    if (filters.type) { clauses.push('t.type = ?'); params.push(filters.type); }
    if (filters.categoryId) { clauses.push('t.category_id = ?'); params.push(filters.categoryId); }
    if (filters.search) { clauses.push('t.description LIKE ?'); params.push(`%${filters.search}%`); }
    return { where: clauses.join(' AND '), params };
}

async function list(userId, filters = {}) {
    const { where, params } = filtersFor(userId, filters);
    const limit = Math.min(Math.max(Number(filters.limit) || 50, 1), 100);
    const offset = Math.max(Number(filters.offset) || 0, 0);
    const [rows] = await pool.execute(
        `SELECT t.id, t.type, t.amount, t.description, t.transaction_date AS transactionDate,
                t.category_id AS categoryId, c.name AS category
         FROM transactions t JOIN categories c ON c.id = t.category_id
         WHERE ${where} ORDER BY t.transaction_date DESC, t.id DESC LIMIT ? OFFSET ?`,
        [...params, limit, offset]
    );
    return rows;
}

async function count(userId, filters = {}) {
    const { where, params } = filtersFor(userId, filters);
    const [[row]] = await pool.execute(
        `SELECT COUNT(*) AS total FROM transactions t JOIN categories c ON c.id=t.category_id WHERE ${where}`,
        params
    );
    return Number(row.total);
}

async function getById(userId, id) {
    const [rows] = await pool.execute(
        `SELECT t.id, t.type, t.amount, t.description, t.transaction_date AS transactionDate,
                t.category_id AS categoryId, c.name AS category
         FROM transactions t JOIN categories c ON c.id=t.category_id
         WHERE t.id=? AND t.user_id=? AND (c.user_id IS NULL OR c.user_id=?) LIMIT 1`, [id, userId, userId]
    );
    return rows[0] || null;
}

async function categoryAllowed(userId, categoryId, type, connection = pool) {
    const [rows] = await connection.execute(
        'SELECT id FROM categories WHERE id=? AND type=? AND (user_id IS NULL OR user_id=?) LIMIT 1', [categoryId, type, userId]
    );
    return Boolean(rows[0]);
}

async function create(userId, data) {
    if (!await categoryAllowed(userId, data.categoryId, data.type)) return null;
    const [result] = await pool.execute(
        'INSERT INTO transactions (user_id, category_id, type, amount, description, transaction_date) VALUES (?, ?, ?, ?, ?, ?)',
        [userId, data.categoryId, data.type, data.amount, data.description, data.transactionDate]
    );
    return getById(userId, result.insertId);
}

async function update(userId, id, data) {
    if (!await categoryAllowed(userId, data.categoryId, data.type)) return { categoryError: true };
    const [result] = await pool.execute(
        `UPDATE transactions SET category_id=?, type=?, amount=?, description=?, transaction_date=?
         WHERE id=? AND user_id=?`,
        [data.categoryId, data.type, data.amount, data.description, data.transactionDate, id, userId]
    );
    return result.affectedRows ? getById(userId, id) : null;
}

async function remove(userId, id) {
    const [result] = await pool.execute('DELETE FROM transactions WHERE id=? AND user_id=?', [id, userId]);
    return result.affectedRows > 0;
}

async function listCategories(userId, type) {
    const params = [userId];
    let typeClause = '';
    if (type) { typeClause = 'AND type=?'; params.push(type); }
    const [rows] = await pool.execute(
        `SELECT id, name, type, color FROM categories WHERE (user_id IS NULL OR user_id=?) ${typeClause} ORDER BY name`, params
    );
    return rows;
}

module.exports = { list, count, getById, create, update, remove, categoryAllowed, listCategories };
