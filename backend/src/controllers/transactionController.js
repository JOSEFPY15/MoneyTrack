const transactions = require('../models/transactions');
const { validateTransaction, validDate, positiveId, cleanText } = require('../utils/validation');

function parseFilters(query) {
    const filters = {};
    if (query.from) { if (!validDate(query.from)) return { error: 'La fecha inicial no es válida.' }; filters.from = query.from; }
    if (query.to) { if (!validDate(query.to)) return { error: 'La fecha final no es válida.' }; filters.to = query.to; }
    if (filters.from && filters.to && filters.from > filters.to) return { error: 'El rango de fechas no es válido.' };
    if (query.type) { if (!['income', 'expense'].includes(query.type)) return { error: 'El tipo de movimiento no es válido.' }; filters.type = query.type; }
    if (query.categoryId) { const categoryId = positiveId(query.categoryId); if (!categoryId) return { error: 'La categoría no es válida.' }; filters.categoryId = categoryId; }
    if (query.search) { const search = cleanText(query.search); if (search.length > 100) return { error: 'La búsqueda es demasiado larga.' }; filters.search = search; }
    for (const key of ['limit', 'offset']) {
        if (query[key] !== undefined && (!/^\d+$/.test(query[key]) || Number(query[key]) > 1000000)) return { error: 'La paginación no es válida.' };
    }
    filters.limit = query.limit;
    filters.offset = query.offset;
    return { value: filters };
}

async function list(req, res, next) {
    const parsed = parseFilters(req.query);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    try {
        const [items, total] = await Promise.all([
            transactions.list(req.user.id, parsed.value),
            transactions.count(req.user.id, parsed.value),
        ]);
        return res.json({ transactions: items, total });
    }
    catch (error) { return next(error); }
}

async function categories(req, res, next) {
    const type = req.query.type;
    if (type && !['income', 'expense'].includes(type)) return res.status(400).json({ error: 'El tipo de categoría no es válido.' });
    try { return res.json({ categories: await transactions.listCategories(req.user.id, type) }); }
    catch (error) { return next(error); }
}

async function create(req, res, next) {
    const parsed = validateTransaction(req.body);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    try {
        const item = await transactions.create(req.user.id, parsed.value);
        if (!item) return res.status(400).json({ error: 'La categoría no existe, no está disponible o no corresponde al tipo de movimiento.' });
        return res.status(201).json({ transaction: item });
    } catch (error) { return next(error); }
}

async function update(req, res, next) {
    const id = positiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'El identificador no es válido.' });
    const parsed = validateTransaction(req.body);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    try {
        const item = await transactions.update(req.user.id, id, parsed.value);
        if (item?.categoryError) return res.status(400).json({ error: 'La categoría no existe, no está disponible o no corresponde al tipo de movimiento.' });
        if (!item) return res.status(404).json({ error: 'No se encontró el movimiento.' });
        return res.json({ transaction: item });
    } catch (error) { return next(error); }
}

async function remove(req, res, next) {
    const id = positiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'El identificador no es válido.' });
    try {
        if (!await transactions.remove(req.user.id, id)) return res.status(404).json({ error: 'No se encontró el movimiento.' });
        return res.status(204).end();
    } catch (error) { return next(error); }
}

module.exports = { list, categories, create, update, remove, parseFilters };
