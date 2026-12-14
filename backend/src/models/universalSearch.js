const pool = require('../config/database');

const MODULES = new Set(['transactions', 'budgets', 'savings', 'contributions', 'categories']);
const PREFIX_MODULE = { M: 'transactions', P: 'budgets', A: 'savings', AP: 'contributions', C: 'categories' };

const searches = {
    transactions: {
        sql: `SELECT t.id AS internalId, t.public_id AS publicId, 'transactions' AS module,
                     'Movimiento' AS recordType, COALESCE(NULLIF(t.description,''), c.name) AS title,
                     t.description, t.transaction_date AS recordDate, t.amount, c.name AS category, t.category_id AS categoryId
              FROM transactions t JOIN categories c ON c.id=t.category_id
              WHERE t.user_id=? AND (c.user_id IS NULL OR c.user_id=?) AND
                    (LOWER(t.public_id)=LOWER(?) OR t.description LIKE ? OR c.name LIKE ?)` ,
        params: (userId, term) => [userId, userId, term, `%${term}%`, `%${term}%`],
    },
    budgets: {
        sql: `SELECT b.id AS internalId, b.public_id AS publicId, 'budgets' AS module,
                     'Presupuesto' AS recordType, COALESCE(NULLIF(b.description,''), c.name) AS title,
                     b.description, STR_TO_DATE(CONCAT(b.year,'-',LPAD(b.month,2,'0'),'-01'),'%Y-%m-%d') AS recordDate,
                     b.amount, c.name AS category, b.category_id AS categoryId, b.month, b.year
              FROM budgets b JOIN categories c ON c.id=b.category_id
              WHERE b.user_id=? AND (c.user_id IS NULL OR c.user_id=?) AND
                    (LOWER(b.public_id)=LOWER(?) OR b.description LIKE ? OR c.name LIKE ?)` ,
        params: (userId, term) => [userId, userId, term, `%${term}%`, `%${term}%`],
    },
    savings: {
        sql: `SELECT g.id AS internalId, g.public_id AS publicId, 'savings' AS module,
                     'Meta de ahorro' AS recordType, g.name AS title, g.description, g.target_date AS recordDate,
                     g.target_amount AS amount, NULL AS category
              FROM savings_goals g WHERE g.user_id=? AND
                   (LOWER(g.public_id)=LOWER(?) OR g.name LIKE ? OR g.description LIKE ?)` ,
        params: (userId, term) => [userId, term, `%${term}%`, `%${term}%`],
    },
    contributions: {
        sql: `SELECT c.id AS internalId, c.public_id AS publicId, 'contributions' AS module,
                     'Aportación' AS recordType, g.name AS title, CONCAT('Aportación a ',g.name) AS description,
                     c.contribution_date AS recordDate, c.amount, NULL AS category, g.id AS goalId
              FROM savings_contributions c JOIN savings_goals g ON g.id=c.goal_id
              WHERE g.user_id=? AND (LOWER(c.public_id)=LOWER(?) OR g.name LIKE ?)` ,
        params: (userId, term) => [userId, term, `%${term}%`],
    },
    categories: {
        sql: `SELECT c.id AS internalId, c.public_id AS publicId, 'categories' AS module,
                     'Categoría' AS recordType, c.name AS title, c.name AS description, c.created_at AS recordDate,
                     NULL AS amount, c.type AS categoryType
              FROM categories c WHERE (c.user_id IS NULL OR c.user_id=?) AND
                   (LOWER(c.public_id)=LOWER(?) OR c.name LIKE ?)` ,
        params: (userId, term) => [userId, term, `%${term}%`],
    },
};

function resolveIdModule(query) {
    const match = /^([A-Z]+)\d+$/i.exec(query);
    return match ? PREFIX_MODULE[match[1].toUpperCase()] || null : null;
}

async function search(userId, query, module) {
    const idModule = resolveIdModule(query);
    const selected = idModule ? [idModule] : module ? [module] : [...MODULES];
    const rows = await Promise.all(selected.map(async (key) => {
        const search = searches[key];
        if (!search) return [];
        const [results] = await pool.execute(search.sql, search.params(userId, query));
        return results;
    }));
    return rows.flat().map((row) => ({ ...row, date: row.recordDate }))
        .sort((left, right) => {
            const leftDate = left.date ? new Date(left.date).getTime() : 0;
            const rightDate = right.date ? new Date(right.date).getTime() : 0;
            return rightDate - leftDate || left.publicId.localeCompare(right.publicId);
        }).slice(0, 50);
}

module.exports = { MODULES, resolveIdModule, search };
