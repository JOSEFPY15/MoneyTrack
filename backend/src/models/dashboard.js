const pool = require('../config/database');

// Consulta agregados reales de la cuenta; las cantidades permanecen en MySQL y no se simulan.
async function summary(userId) {
    const [[totals]] = await pool.execute(
        `SELECT
           COALESCE(SUM(CASE WHEN type='income' THEN amount ELSE 0 END),0) AS incomeTotal,
           COALESCE(SUM(CASE WHEN type='expense' THEN amount ELSE 0 END),0) AS expenseTotal,
           COALESCE(SUM(CASE WHEN type='income' THEN amount ELSE 0 END),0) - COALESCE(SUM(CASE WHEN type='expense' THEN amount ELSE 0 END),0) AS balance,
           COALESCE(SUM(CASE WHEN type='income' AND YEAR(transaction_date)=YEAR(CURRENT_DATE) AND MONTH(transaction_date)=MONTH(CURRENT_DATE) THEN amount ELSE 0 END),0) AS monthlyIncome,
           COALESCE(SUM(CASE WHEN type='expense' AND YEAR(transaction_date)=YEAR(CURRENT_DATE) AND MONTH(transaction_date)=MONTH(CURRENT_DATE) THEN amount ELSE 0 END),0) AS monthlyExpense,
           COALESCE(SUM(CASE WHEN type='income' AND YEAR(transaction_date)=YEAR(DATE_SUB(CURRENT_DATE, INTERVAL 1 MONTH)) AND MONTH(transaction_date)=MONTH(DATE_SUB(CURRENT_DATE, INTERVAL 1 MONTH)) THEN amount ELSE 0 END),0) AS previousMonthIncome,
           COALESCE(SUM(CASE WHEN type='expense' AND YEAR(transaction_date)=YEAR(DATE_SUB(CURRENT_DATE, INTERVAL 1 MONTH)) AND MONTH(transaction_date)=MONTH(DATE_SUB(CURRENT_DATE, INTERVAL 1 MONTH)) THEN amount ELSE 0 END),0) AS previousMonthExpense
         FROM transactions WHERE user_id=?`, [userId]
    );
    const [[savings]] = await pool.execute('SELECT COALESCE(SUM(current_amount),0) AS savingsTotal FROM savings_goals WHERE user_id=?', [userId]);
    const [[counts]] = await pool.execute('SELECT COUNT(*) AS transactionCount FROM transactions WHERE user_id=?', [userId]);
    return { balance: totals.balance, incomeTotal: totals.incomeTotal, expenseTotal: totals.expenseTotal, monthlyIncome: totals.monthlyIncome, monthlyExpense: totals.monthlyExpense, previousMonthIncome: totals.previousMonthIncome, previousMonthExpense: totals.previousMonthExpense, savingsTotal: savings.savingsTotal, transactionCount: counts.transactionCount };
}

// Los rangos y expresiones de agrupación solo pueden elegirse de este mapa fijo;
// las fechas personalizadas siempre se envían como parámetros SQL.
function chartRange(period, from, to) {
    if (period === 'week') return { start: 'DATE_SUB(CURRENT_DATE, INTERVAL 6 DAY)', end: 'CURRENT_DATE', bucket: 'DATE_FORMAT(transaction_date, \'%Y-%m-%d\')' };
    if (period === 'month') return { start: 'DATE_FORMAT(CURRENT_DATE, \'%Y-%m-01\')', end: 'CURRENT_DATE', bucket: 'DATE_FORMAT(transaction_date, \'%Y-%m-%d\')' };
    if (period === 'year') return { start: 'DATE_FORMAT(CURRENT_DATE, \'%Y-01-01\')', end: 'CURRENT_DATE', bucket: 'DATE_FORMAT(transaction_date, \'%Y-%m\')' };
    if (period === 'custom') {
        const days = (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000;
        return { start: '?', end: '?', params: [from, to], bucket: days > 62 ? 'DATE_FORMAT(transaction_date, \'%Y-%m\')' : 'DATE_FORMAT(transaction_date, \'%Y-%m-%d\')' };
    }
    return { start: 'DATE_SUB(CURRENT_DATE, INTERVAL 5 MONTH)', end: 'CURRENT_DATE', bucket: 'DATE_FORMAT(transaction_date, \'%Y-%m\')' };
}

async function charts(userId, filters = {}) {
    // El userId proviene del middleware y las fechas externas se ligan como parámetros.
    const range = chartRange(filters.period, filters.from, filters.to);
    const rangeParams = range.params || [];
    const [monthly] = await pool.execute(
        `SELECT ${range.bucket} AS month,
                SUM(CASE WHEN type='income' THEN amount ELSE 0 END) AS income,
                SUM(CASE WHEN type='expense' THEN amount ELSE 0 END) AS expense
         FROM transactions WHERE user_id=? AND transaction_date >= ${range.start}
           AND transaction_date <= ${range.end}
         GROUP BY ${range.bucket} ORDER BY month`, [userId, ...rangeParams]
    );
    const startParams = range.params ? [userId, range.params[0]] : [userId];
    const dailyStart = range.params ? '?' : range.start;
    const [balanceRows] = await pool.execute(
        `WITH opening AS (
             SELECT COALESCE(SUM(CASE WHEN type='income' THEN amount ELSE -amount END),0) AS balance
             FROM transactions WHERE user_id=? AND transaction_date < ${dailyStart}
         ), daily AS (
             SELECT transaction_date AS day, SUM(CASE WHEN type='income' THEN amount ELSE -amount END) AS changeAmount
             FROM transactions WHERE user_id=? AND transaction_date >= ${range.start} AND transaction_date <= ${range.end}
             GROUP BY transaction_date
         )
         SELECT DATE_FORMAT(daily.day, '%Y-%m-%d') AS day,
                opening.balance + SUM(daily.changeAmount) OVER (ORDER BY daily.day) AS balance
         FROM daily CROSS JOIN opening ORDER BY daily.day`,
        [...startParams, userId, ...rangeParams]
    );
    const categoryRangeStart = range.params ? '?' : filters.period ? range.start : "DATE_FORMAT(CURRENT_DATE, '%Y-%m-01')";
    const categoryRangeEnd = range.params ? '?' : filters.period ? range.end : 'CURRENT_DATE';
    const categoryParams = range.params ? [userId, userId, ...rangeParams] : [userId, userId];
    const [categories] = await pool.execute(
        `SELECT c.id AS categoryId, c.name AS category, COALESCE(SUM(t.amount),0) AS amount
         FROM transactions t JOIN categories c ON c.id=t.category_id
         WHERE t.user_id=? AND t.type='expense' AND (c.user_id IS NULL OR c.user_id=?)
           AND t.transaction_date >= ${categoryRangeStart} AND t.transaction_date <= ${categoryRangeEnd}
         GROUP BY c.id,c.name ORDER BY amount DESC LIMIT 8`, categoryParams
    );
    const [savings] = await pool.execute(
        `SELECT id AS goalId, name, target_amount AS targetAmount, current_amount AS currentAmount
         FROM savings_goals WHERE user_id=? ORDER BY created_at DESC`, [userId]
    );
    return {
        period: filters.period || 'sixMonths',
        monthly: monthly.map((row) => ({ ...row, income: Number(row.income), expense: Number(row.expense) })),
        categories: categories.map((row) => ({ ...row, amount: Number(row.amount) })),
        balance: balanceRows.map((row) => ({ ...row, balance: Number(row.balance) })),
        savings: savings.map((row) => ({ ...row, targetAmount: Number(row.targetAmount), currentAmount: Number(row.currentAmount) })),
    };
}

module.exports = { summary, charts };
