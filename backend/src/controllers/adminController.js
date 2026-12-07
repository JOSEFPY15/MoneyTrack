const admin = require('../models/admin');
const transactions = require('../models/transactions');
const users = require('../models/users');
const { isAdministrator } = require('./authController');
const { validateProfile, validateTransaction, positiveId, cleanText } = require('../utils/validation');
const { parseFilters } = require('./transactionController');

function listUsers(req, res, next) {
    const search = cleanText(req.query.search || '');
    if (search.length > 100) return res.status(400).json({ error: 'La búsqueda no puede superar 100 caracteres.' });
    for (const key of ['limit', 'offset']) if (req.query[key] !== undefined && (!/^\d+$/.test(req.query[key]) || Number(req.query[key]) > 1000000)) return res.status(400).json({ error: 'La paginación no es válida.' });
    const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    return admin.searchUsers(search, limit, offset).then((result) => res.json(result)).catch(next);
}

async function updateUser(req, res, next) {
    const id = positiveId(req.params.userId);
    if (!id) return res.status(400).json({ error: 'El identificador de usuario no es válido.' });
    const parsed = validateProfile(req.body);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    try {
        const target = await users.findPublicById(id);
        if (target && isAdministrator(target.email)) return res.status(400).json({ error: 'Los datos de una cuenta administradora se modifican desde su configuración personal.' });
        const user = await admin.updateUser(id, parsed.value);
        if (!user) return res.status(404).json({ error: 'No se encontró el usuario.' });
        return res.json({ user });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Ese correo ya está registrado en otra cuenta.' });
        return next(error);
    }
}

async function deleteUser(req, res, next) {
    const id = positiveId(req.params.userId);
    if (!id) return res.status(400).json({ error: 'El identificador de usuario no es válido.' });
    if (id === req.user.id) return res.status(400).json({ error: 'No puedes eliminar la cuenta administradora con la que tienes iniciada sesión.' });
    try {
        const target = await users.findPublicById(id);
        if (target && isAdministrator(target.email)) return res.status(400).json({ error: 'No puedes eliminar una cuenta administradora desde este panel.' });
        if (!await admin.deleteUser(id)) return res.status(404).json({ error: 'No se encontró el usuario.' });
        return res.status(204).end();
    } catch (error) { return next(error); }
}

async function listCategories(req, res, next) {
    const userId = positiveId(req.params.userId);
    if (!userId) return res.status(400).json({ error: 'El identificador de usuario no es válido.' });
    try {
        const user = await users.findPublicById(userId);
        if (!user) return res.status(404).json({ error: 'No se encontró el usuario.' });
        return res.json({ categories: await transactions.listCategories(userId) });
    } catch (error) { return next(error); }
}

async function listTransactions(req, res, next) {
    const userId = positiveId(req.params.userId);
    if (!userId) return res.status(400).json({ error: 'El identificador de usuario no es válido.' });
    const parsed = parseFilters(req.query);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    try {
        const [items, total] = await Promise.all([transactions.list(userId, parsed.value), transactions.count(userId, parsed.value)]);
        return res.json({ transactions: items, total });
    } catch (error) { return next(error); }
}

async function updateTransaction(req, res, next) {
    const userId = positiveId(req.params.userId); const transactionId = positiveId(req.params.transactionId);
    if (!userId || !transactionId) return res.status(400).json({ error: 'El identificador no es válido.' });
    const parsed = validateTransaction(req.body);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    try {
        const item = await transactions.update(userId, transactionId, parsed.value);
        if (item?.categoryError) return res.status(400).json({ error: 'La categoría no existe, no está disponible o no corresponde al tipo de movimiento.' });
        if (!item) return res.status(404).json({ error: 'No se encontró el movimiento.' });
        return res.json({ transaction: item });
    } catch (error) { return next(error); }
}

async function deleteTransaction(req, res, next) {
    const userId = positiveId(req.params.userId); const transactionId = positiveId(req.params.transactionId);
    if (!userId || !transactionId) return res.status(400).json({ error: 'El identificador no es válido.' });
    try {
        if (!await transactions.remove(userId, transactionId)) return res.status(404).json({ error: 'No se encontró el movimiento.' });
        return res.status(204).end();
    } catch (error) { return next(error); }
}

module.exports = { listUsers, updateUser, deleteUser, listCategories, listTransactions, updateTransaction, deleteTransaction };
