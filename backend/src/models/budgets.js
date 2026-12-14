const pool = require('../config/database');
const transactions = require('./transactions');
const { allocatePublicId } = require('./publicIds');

async function list(userId, month, year, publicId) {
    const clauses = ['b.user_id=?', '(c.user_id IS NULL OR c.user_id=?)'];
    const params = [userId, userId];
    if (month) { clauses.push('b.month=?'); params.push(month); }
    if (year) { clauses.push('b.year=?'); params.push(year); }
    if (publicId) { clauses.push('LOWER(b.public_id)=LOWER(?)'); params.push(publicId); }
    const [rows] = await pool.execute(
        `SELECT b.id, b.public_id AS publicId, b.description, b.category_id AS categoryId, c.name AS category, b.amount, b.month, b.year,
                COALESCE((SELECT SUM(t.amount) FROM transactions t
                  WHERE t.user_id=b.user_id AND t.category_id=b.category_id AND t.type='expense'
                    AND MONTH(t.transaction_date)=b.month AND YEAR(t.transaction_date)=b.year), 0) AS spent
         FROM budgets b JOIN categories c ON c.id=b.category_id
         WHERE ${clauses.join(' AND ')} ORDER BY b.year DESC, b.month DESC, c.name`, params
    );
    return rows;
}

async function categoryValid(userId, categoryId) {
    return transactions.categoryAllowed(userId, categoryId, 'expense');
}

async function create(userId, data) {
    const connection = await pool.getConnection();
    let insertId;
    try {
        await connection.beginTransaction();
        if (!await transactions.categoryAllowed(userId, data.categoryId, 'expense', connection)) { await connection.rollback(); return { categoryError: true }; }
        const [existing] = await connection.execute('SELECT id FROM budgets WHERE user_id=? AND category_id=? AND month=? AND year=? LIMIT 1 FOR UPDATE', [userId, data.categoryId, data.month, data.year]);
        if (existing.length) { await connection.rollback(); return { duplicate: true }; }
        const publicId = await allocatePublicId(connection, 'P');
        const [result] = await connection.execute('INSERT INTO budgets (user_id, category_id, amount, month, year, description, public_id) VALUES (?, ?, ?, ?, ?, ?, ?)', [userId, data.categoryId, data.amount, data.month, data.year, data.description, publicId]);
        insertId = result.insertId;
        await connection.commit();
    } catch (error) { await connection.rollback(); throw error; }
    finally { connection.release(); }
    const rows = await list(userId, data.month, data.year);
    return rows.find((row) => row.id === insertId) || null;
}

async function update(userId, id, data) {
    if (!await categoryValid(userId, data.categoryId)) return { categoryError: true };
    const [existing] = await pool.execute('SELECT id FROM budgets WHERE user_id=? AND category_id=? AND month=? AND year=? AND id<>? LIMIT 1', [userId, data.categoryId, data.month, data.year, id]);
    if (existing.length) return { duplicate: true };
    const [result] = await pool.execute('UPDATE budgets SET category_id=?, amount=?, month=?, year=?, description=? WHERE id=? AND user_id=?', [data.categoryId, data.amount, data.month, data.year, data.description, id, userId]);
    if (!result.affectedRows) return null;
    const rows = await list(userId, data.month, data.year);
    return rows.find((row) => row.id === id) || null;
}

async function remove(userId, id) {
    const [result] = await pool.execute('DELETE FROM budgets WHERE id=? AND user_id=?', [id, userId]);
    return result.affectedRows > 0;
}

module.exports = { list, create, update, remove };
