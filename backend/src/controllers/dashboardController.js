const dashboard = require('../models/dashboard');
const transactions = require('../models/transactions');
const { validDate } = require('../utils/validation');

async function summary(req, res, next) {
    try { return res.json({ summary: await dashboard.summary(req.user.id) }); }
    catch (error) { return next(error); }
}

async function charts(req, res, next) {
    const filters = parseChartFilters(req.query);
    if (filters.error) return res.status(400).json({ error: filters.error });
    try { return res.json({ charts: await dashboard.charts(req.user.id, filters.value) }); }
    catch (error) { return next(error); }
}

async function recent(req, res, next) {
    try { return res.json({ transactions: await transactions.list(req.user.id, { limit: 8 }) }); }
    catch (error) { return next(error); }
}

function parseChartFilters(query) {
    if (query.period === undefined) return { value: {} };
    if (!['week', 'month', 'year', 'custom'].includes(query.period)) return { error: 'El periodo estadístico no es válido.' };
    if (query.period !== 'custom') {
        if (query.from !== undefined || query.to !== undefined) return { error: 'Las fechas solo aplican al periodo personalizado.' };
        return { value: { period: query.period } };
    }
    if (!validDate(query.from) || !validDate(query.to) || query.from > query.to) return { error: 'Selecciona un rango de fechas válido.' };
    if ((Date.parse(`${query.to}T00:00:00Z`) - Date.parse(`${query.from}T00:00:00Z`)) / 86400000 > 3660) return { error: 'El periodo personalizado no puede superar diez años.' };
    return { value: { period: 'custom', from: query.from, to: query.to } };
}

module.exports = { summary, charts, recent, parseChartFilters };
