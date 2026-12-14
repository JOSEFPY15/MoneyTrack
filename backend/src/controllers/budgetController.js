const budgets = require('../models/budgets');
const { validateBudget, positiveId } = require('../utils/validation');
const { cleanText } = require('../utils/validation');

async function list(req, res, next) {
    let month; let year;
    if (req.query.month !== undefined) { month = Number(req.query.month); if (!Number.isInteger(month) || month < 1 || month > 12) return res.status(400).json({ error: 'El mes no es válido.' }); }
    if (req.query.year !== undefined) { year = Number(req.query.year); if (!Number.isInteger(year) || year < 2000 || year > 2200) return res.status(400).json({ error: 'El año no es válido.' }); }
    let publicId;
    if (req.query.publicId) { publicId = cleanText(req.query.publicId); if (!/^P\d{2,}$/i.test(publicId) || publicId.length > 128) return res.status(400).json({ error: 'El ID público no es válido.' }); }
    try { return res.json({ budgets: await budgets.list(req.user.id, month, year, publicId) }); }
    catch (error) { return next(error); }
}

async function create(req, res, next) {
    const parsed = validateBudget(req.body);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    try {
        const item = await budgets.create(req.user.id, parsed.value);
        if (item?.categoryError) return res.status(400).json({ error: 'La categoría de gasto no está disponible para esta cuenta.' });
        if (item?.duplicate) return res.status(409).json({ error: 'Ya existe un presupuesto para esa categoría y periodo.' });
        return res.status(201).json({ budget: item });
    } catch (error) { return next(error); }
}

async function update(req, res, next) {
    const id = positiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'El identificador no es válido.' });
    const parsed = validateBudget(req.body);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    try {
        const item = await budgets.update(req.user.id, id, parsed.value);
        if (item?.categoryError) return res.status(400).json({ error: 'La categoría de gasto no está disponible para esta cuenta.' });
        if (item?.duplicate) return res.status(409).json({ error: 'Ya existe un presupuesto para esa categoría y periodo.' });
        if (!item) return res.status(404).json({ error: 'No se encontró el presupuesto.' });
        return res.json({ budget: item });
    } catch (error) { return next(error); }
}

async function remove(req, res, next) {
    const id = positiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'El identificador no es válido.' });
    try {
        if (!await budgets.remove(req.user.id, id)) return res.status(404).json({ error: 'No se encontró el presupuesto.' });
        return res.status(204).end();
    } catch (error) { return next(error); }
}

module.exports = { list, create, update, remove };
