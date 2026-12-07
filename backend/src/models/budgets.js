const pool = require('../config/database');
const transactions = require('./transactions');

async function list(userId, month, year) {
    const clauses = ['b.user_id=?', '(c.user_id IS NULL OR c.user_id=?)'];
    const params = [userId, userId];
    if (month) { clauses.push('b.month=?'); params.push(month); }
    if (year) { clauses.push('b.year=?'); params.push(year); }
    const [rows] = await pool.execute(
        `SELECT b.id, b.category_id AS categoryId, c.name AS category, b.amount, b.month, b.year,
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
    if (!await categoryValid(userId, data.categoryId)) return { categoryError: true };
    const [existing] = await pool.execute('SELECT id FROM budgets WHERE user_id=? AND category_id=? AND month=? AND year=? LIMIT 1', [userId, data.categoryId, data.month, data.year]);
    if (existing.length) return { duplicate: true };
    const [result] = await pool.execute('INSERT INTO budgets (user_id, category_id, amount, month, year) VALUES (?, ?, ?, ?, ?)', [userId, data.categoryId, data.amount, data.month, data.year]);
    const rows = await list(userId, data.month, data.year);
    return rows.find((row) => row.id === result.insertId) || null;
}

async function update(userId, id, data) {
    if (!await categoryValid(userId, data.categoryId)) return { categoryError: true };
    const [existing] = await pool.execute('SELECT id FROM budgets WHERE user_id=? AND category_id=? AND month=? AND year=? AND id<>? LIMIT 1', [userId, data.categoryId, data.month, data.year, id]);
    if (existing.length) return { duplicate: true };
    const [result] = await pool.execute('UPDATE budgets SET category_id=?, amount=?, month=?, year=? WHERE id=? AND user_id=?', [data.categoryId, data.amount, data.month, data.year, id, userId]);
    if (!result.affectedRows) return null;
    const rows = await list(userId, data.month, data.year);
    return rows.find((row) => row.id === id) || null;
}

async function remove(userId, id) {
    const [result] = await pool.execute('DELETE FROM budgets WHERE id=? AND user_id=?', [id, userId]);
    return result.affectedRows > 0;
}

module.exports = { list, create, update, remove };
