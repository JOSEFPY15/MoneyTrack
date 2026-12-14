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
    if (query.publicId) {
        const publicId = cleanText(query.publicId);
        if (!/^M\d{2,}$/i.test(publicId) || publicId.length > 128) return { error: 'El ID público no es válido.' };
        filters.publicId = publicId;
    }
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

function validateCategory(input = {}) {
    const name = cleanText(input.name);
    const type = input.type;
    const color = cleanText(input.color || '#2563eb');
    if (name.length < 2 || name.length > 100) return { error: 'El nombre de la categoría debe tener entre 2 y 100 caracteres.' };
    if (!['income', 'expense'].includes(type)) return { error: 'El tipo de categoría no es válido.' };
    if (!/^#[0-9a-f]{6}$/i.test(color)) return { error: 'El color debe ser un código hexadecimal válido.' };
    return { value: { name, type, color } };
}

async function createCategory(req, res, next) {
    const parsed = validateCategory(req.body);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    try { return res.status(201).json({ category: await transactions.createCategory(req.user.id, parsed.value) }); }
    catch (error) { return next(error); }
}

async function updateCategory(req, res, next) {
    const id = positiveId(req.params.categoryId);
    if (!id) return res.status(400).json({ error: 'El identificador no es válido.' });
    const parsed = validateCategory(req.body);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    try {
        const category = await transactions.updateCategory(req.user.id, id, parsed.value);
        if (category?.typeConflict) return res.status(409).json({ error: 'No se puede cambiar el tipo de una categoría existente.' });
        if (!category) return res.status(404).json({ error: 'No se encontró la categoría.' });
        return res.json({ category });
    } catch (error) { return next(error); }
}

async function removeCategory(req, res, next) {
    const id = positiveId(req.params.categoryId);
    if (!id) return res.status(400).json({ error: 'El identificador no es válido.' });
    try {
        const result = await transactions.removeCategory(req.user.id, id);
        if (result.missing) return res.status(404).json({ error: 'No se encontró una categoría personalizada de esta cuenta.' });
        if (result.inUse) return res.status(409).json({ error: 'No se puede eliminar una categoría asociada a movimientos o presupuestos.' });
        return res.status(204).end();
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') return res.status(409).json({ error: 'No se puede eliminar una categoría asociada a movimientos o presupuestos.' });
        return next(error);
    }
}

async function get(req, res, next) {
    const id = positiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'El identificador no es válido.' });
    try {
        const transaction = await transactions.getById(req.user.id, id);
        if (!transaction) return res.status(404).json({ error: 'No se encontró el movimiento.' });
        return res.json({ transaction });
    } catch (error) { return next(error); }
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

module.exports = { list, categories, createCategory, updateCategory, removeCategory, get, create, update, remove, parseFilters };
