const savings = require('../models/savings');
const { validateSavingsGoal, validateContribution, positiveId, cleanText } = require('../utils/validation');

async function list(req, res, next) {
    let publicId;
    if (req.query.publicId) { publicId = cleanText(req.query.publicId); if (!/^A\d{2,}$/i.test(publicId) || publicId.length > 128) return res.status(400).json({ error: 'El ID público no es válido.' }); }
    try { return res.json({ goals: await savings.list(req.user.id, publicId) }); }
    catch (error) { return next(error); }
}

async function create(req, res, next) {
    const parsed = validateSavingsGoal(req.body);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    try { return res.status(201).json({ goal: await savings.create(req.user.id, parsed.value) }); }
    catch (error) { return next(error); }
}

async function update(req, res, next) {
    const id = positiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'El identificador no es válido.' });
    const parsed = validateSavingsGoal(req.body);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    try {
        const goal = await savings.update(req.user.id, id, parsed.value);
        if (!goal) return res.status(404).json({ error: 'No se encontró la meta.' });
        return res.json({ goal });
    } catch (error) { return next(error); }
}

async function remove(req, res, next) {
    const id = positiveId(req.params.id);
    if (!id) return res.status(400).json({ error: 'El identificador no es válido.' });
    try {
        if (!await savings.remove(req.user.id, id)) return res.status(404).json({ error: 'No se encontró la meta.' });
        return res.status(204).end();
    } catch (error) { return next(error); }
}

async function listContributions(req, res, next) {
    const goalId = positiveId(req.params.id);
    if (!goalId) return res.status(400).json({ error: 'El identificador no es válido.' });
    try {
        const contributions = await savings.listContributions(req.user.id, goalId);
        if (!contributions.length && !(await savings.list(req.user.id)).some((goal) => goal.id === goalId)) return res.status(404).json({ error: 'No se encontró la meta.' });
        return res.json({ contributions });
    } catch (error) { return next(error); }
}

async function addContribution(req, res, next) {
    const goalId = positiveId(req.params.id);
    if (!goalId) return res.status(400).json({ error: 'El identificador no es válido.' });
    const parsed = validateContribution(req.body);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    try {
        const contribution = await savings.addContribution(req.user.id, goalId, parsed.value.amount, parsed.value.contributionDate);
        if (!contribution) return res.status(404).json({ error: 'No se encontró la meta.' });
        return res.status(201).json({ contribution });
    } catch (error) { return next(error); }
}

async function removeContribution(req, res, next) {
    const goalId = positiveId(req.params.id);
    const contributionId = positiveId(req.params.contributionId);
    if (!goalId || !contributionId) return res.status(400).json({ error: 'El identificador no es válido.' });
    try {
        if (!await savings.removeContribution(req.user.id, goalId, contributionId)) return res.status(404).json({ error: 'No se encontró la aportación de esta meta.' });
        return res.status(204).end();
    } catch (error) { return next(error); }
}

async function updateContribution(req, res, next) {
    const goalId = positiveId(req.params.id);
    const contributionId = positiveId(req.params.contributionId);
    if (!goalId || !contributionId) return res.status(400).json({ error: 'El identificador no es válido.' });
    const parsed = validateContribution(req.body);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    try {
        const contribution = await savings.updateContribution(req.user.id, goalId, contributionId, parsed.value.amount, parsed.value.contributionDate);
        if (!contribution) return res.status(404).json({ error: 'No se encontró la aportación de esta meta.' });
        return res.json({ contribution });
    } catch (error) { return next(error); }
}

module.exports = { list, create, update, remove, listContributions, addContribution, removeContribution, updateContribution };
