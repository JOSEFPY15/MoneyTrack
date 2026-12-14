const universalSearch = require('../models/universalSearch');
const { cleanText } = require('../utils/validation');

async function search(req, res, next) {
    const query = cleanText(req.query.q || '');
    const module = cleanText(req.query.module || '');
    if (query.length < 1 || query.length > 128) return res.status(400).json({ error: 'Escribe entre 1 y 128 caracteres para buscar.' });
    if (module && !universalSearch.MODULES.has(module)) return res.status(400).json({ error: 'El módulo de búsqueda no es válido.' });
    try { return res.json({ results: await universalSearch.search(req.user.id, query, module || null) }); }
    catch (error) { return next(error); }
}

module.exports = { search };
