const pool = require('../config/database');
const { allocatePublicId } = require('./publicIds');

// Cada operación financiera recibe el propietario autenticado y lo incluye en su consulta SQL.
function filtersFor(userId, filters = {}) {
    const clauses = ['t.user_id = ?', '(c.user_id IS NULL OR c.user_id = ?)'];
    const params = [userId, userId];
    if (filters.from) { clauses.push('t.transaction_date >= ?'); params.push(filters.from); }
    if (filters.to) { clauses.push('t.transaction_date <= ?'); params.push(filters.to); }
    if (filters.type) { clauses.push('t.type = ?'); params.push(filters.type); }
    if (filters.categoryId) { clauses.push('t.category_id = ?'); params.push(filters.categoryId); }
    if (filters.search) {
        clauses.push('(t.description LIKE ? OR LOWER(t.public_id) LIKE LOWER(?))');
        params.push(`%${filters.search}%`, `%${filters.search}%`);
    }
    if (filters.publicId) { clauses.push('LOWER(t.public_id)=LOWER(?)'); params.push(filters.publicId); }
    return { where: clauses.join(' AND '), params };
}

async function list(userId, filters = {}) {
    const { where, params } = filtersFor(userId, filters);
    const limit = Math.min(Math.max(Number(filters.limit) || 50, 1), 100);
    const offset = Math.max(Number(filters.offset) || 0, 0);
    const [rows] = await pool.execute(
        `SELECT t.id, t.public_id AS publicId, t.type, t.amount, t.description, t.transaction_date AS transactionDate,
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
        `SELECT t.id, t.public_id AS publicId, t.type, t.amount, t.description, t.transaction_date AS transactionDate,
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
    const connection = await pool.getConnection();
    let insertId;
    try {
        await connection.beginTransaction();
        if (!await categoryAllowed(userId, data.categoryId, data.type, connection)) { await connection.rollback(); return null; }
        const publicId = await allocatePublicId(connection, 'M');
        const [result] = await connection.execute(
            'INSERT INTO transactions (user_id, category_id, type, amount, description, transaction_date, public_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [userId, data.categoryId, data.type, data.amount, data.description, data.transactionDate, publicId]
        );
        insertId = result.insertId;
        await connection.commit();
    } catch (error) { await connection.rollback(); throw error; }
    finally { connection.release(); }
    return getById(userId, insertId);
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
        `SELECT id, public_id AS publicId, name, type, color, (user_id IS NOT NULL) AS isCustom FROM categories WHERE (user_id IS NULL OR user_id=?) ${typeClause} ORDER BY name`, params
    );
    return rows;
}

async function createCategory(userId, data) {
    const connection = await pool.getConnection();
    let categoryId;
    try {
        await connection.beginTransaction();
        const publicId = await allocatePublicId(connection, 'C');
        const [result] = await connection.execute(
            'INSERT INTO categories (user_id, public_id, name, type, color) VALUES (?, ?, ?, ?, ?)',
            [userId, publicId, data.name, data.type, data.color]
        );
        categoryId = result.insertId;
        await connection.commit();
    } catch (error) { await connection.rollback(); throw error; }
    finally { connection.release(); }
    const categories = await listCategories(userId);
    return categories.find((category) => category.id === categoryId) || null;
}

async function updateCategory(userId, id, data) {
    const [current] = await pool.execute('SELECT type FROM categories WHERE id=? AND user_id=? LIMIT 1', [id, userId]);
    if (!current.length) return null;
    if (current[0].type !== data.type) return { typeConflict: true };
    const [result] = await pool.execute('UPDATE categories SET name=?, type=?, color=? WHERE id=? AND user_id=?', [data.name, data.type, data.color, id, userId]);
    if (!result.affectedRows) return null;
    const categories = await listCategories(userId);
    return categories.find((category) => category.id === id) || null;
}

async function removeCategory(userId, id) {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const [categories] = await connection.execute('SELECT id FROM categories WHERE id=? AND user_id=? FOR UPDATE', [id, userId]);
        if (!categories.length) { await connection.rollback(); return { missing: true }; }
        const [[references]] = await connection.execute(
            'SELECT (SELECT COUNT(*) FROM transactions WHERE category_id=?) + (SELECT COUNT(*) FROM budgets WHERE category_id=?) AS total', [id, id]
        );
        if (Number(references.total) > 0) { await connection.rollback(); return { inUse: true }; }
        await connection.execute('DELETE FROM categories WHERE id=? AND user_id=?', [id, userId]);
        await connection.commit();
        return { deleted: true };
    } catch (error) { await connection.rollback(); throw error; }
    finally { connection.release(); }
}

module.exports = { list, count, getById, create, update, remove, categoryAllowed, listCategories, createCategory, updateCategory, removeCategory };
