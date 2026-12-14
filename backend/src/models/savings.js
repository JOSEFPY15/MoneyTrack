const pool = require('../config/database');
const { allocatePublicId } = require('./publicIds');

// Las metas se leen y modifican por propietario; las aportaciones no tienen user_id propio.
async function list(userId, publicId) {
    const publicIdClause = publicId ? ' AND g.public_id=?' : '';
    const params = publicId ? [userId, publicId] : [userId];
    const [rows] = await pool.execute(
        `SELECT g.id, g.public_id AS publicId, g.name, g.description, g.target_amount AS targetAmount, g.current_amount AS currentAmount,
                g.target_date AS targetDate, COALESCE(SUM(c.amount), 0) AS contributed
         FROM savings_goals g LEFT JOIN savings_contributions c ON c.goal_id=g.id
         WHERE g.user_id=?${publicIdClause} GROUP BY g.id ORDER BY g.created_at DESC`, params
    );
    return rows;
}

async function create(userId, data) {
    const connection = await pool.getConnection();
    let goalId;
    try {
        await connection.beginTransaction();
        const publicId = await allocatePublicId(connection, 'A');
        const [result] = await connection.execute('INSERT INTO savings_goals (user_id, name, description, target_amount, current_amount, target_date, public_id) VALUES (?, ?, ?, ?, 0, ?, ?)', [userId, data.name, data.description, data.targetAmount, data.targetDate, publicId]);
        goalId = result.insertId;
        await connection.commit();
    } catch (error) { await connection.rollback(); throw error; }
    finally { connection.release(); }
    const rows = await list(userId);
    return rows.find((goal) => goal.id === goalId) || null;
}

async function update(userId, id, data) {
    const [result] = await pool.execute('UPDATE savings_goals SET name=?, description=?, target_amount=?, target_date=? WHERE id=? AND user_id=?', [data.name, data.description, data.targetAmount, data.targetDate, id, userId]);
    if (!result.affectedRows) return null;
    const rows = await list(userId);
    return rows.find((goal) => goal.id === id) || null;
}

async function remove(userId, id) {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const [goals] = await connection.execute('SELECT id FROM savings_goals WHERE id=? AND user_id=? FOR UPDATE', [id, userId]);
        if (!goals.length) { await connection.rollback(); return false; }
        await connection.execute('DELETE FROM savings_contributions WHERE goal_id=?', [id]);
        await connection.execute('DELETE FROM savings_goals WHERE id=? AND user_id=?', [id, userId]);
        await connection.commit();
        return true;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally { connection.release(); }
}

async function addContribution(userId, goalId, amount, contributionDate) {
    const connection = await pool.getConnection();
    try {
        // Bloquea la meta propia para insertar el historial y actualizar el acumulado juntos.
        await connection.beginTransaction();
        const [goals] = await connection.execute('SELECT id FROM savings_goals WHERE id=? AND user_id=? FOR UPDATE', [goalId, userId]);
        if (!goals.length) { await connection.rollback(); return null; }
        const publicId = await allocatePublicId(connection, 'AP');
        const [result] = await connection.execute('INSERT INTO savings_contributions (goal_id, amount, contribution_date, public_id) VALUES (?, ?, ?, ?)', [goalId, amount, contributionDate, publicId]);
        await connection.execute('UPDATE savings_goals SET current_amount=COALESCE(current_amount, 0) + ? WHERE id=? AND user_id=?', [amount, goalId, userId]);
        await connection.commit();
        return { id: result.insertId, publicId, goalId, amount, contributionDate };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally { connection.release(); }
}

async function listContributions(userId, goalId) {
    const [rows] = await pool.execute(
        `SELECT c.id, c.public_id AS publicId, c.goal_id AS goalId, c.amount, c.contribution_date AS contributionDate
         FROM savings_contributions c JOIN savings_goals g ON g.id=c.goal_id
         WHERE g.id=? AND g.user_id=? ORDER BY c.contribution_date DESC, c.id DESC`, [goalId, userId]
    );
    return rows;
}

async function removeContribution(userId, goalId, contributionId) {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const [goals] = await connection.execute('SELECT id FROM savings_goals WHERE id=? AND user_id=? FOR UPDATE', [goalId, userId]);
        if (!goals.length) { await connection.rollback(); return false; }
        const [rows] = await connection.execute(
            `SELECT c.amount FROM savings_contributions c
             JOIN savings_goals g ON g.id=c.goal_id
             WHERE g.id=? AND g.user_id=? AND c.id=? FOR UPDATE`,
            [goalId, userId, contributionId]
        );
        if (!rows.length) { await connection.rollback(); return false; }
        await connection.execute(
            'UPDATE savings_goals SET current_amount=GREATEST(COALESCE(current_amount, 0) - ?, 0) WHERE id=? AND user_id=?',
            [rows[0].amount, goalId, userId]
        );
        await connection.execute('DELETE FROM savings_contributions WHERE id=? AND goal_id=?', [contributionId, goalId]);
        await connection.commit();
        return true;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally { connection.release(); }
}

async function updateContribution(userId, goalId, contributionId, amount, contributionDate) {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const [goals] = await connection.execute('SELECT id FROM savings_goals WHERE id=? AND user_id=? FOR UPDATE', [goalId, userId]);
        if (!goals.length) { await connection.rollback(); return null; }
        const [rows] = await connection.execute(
            `SELECT c.amount FROM savings_contributions c JOIN savings_goals g ON g.id=c.goal_id
             WHERE g.id=? AND g.user_id=? AND c.id=? FOR UPDATE`,
            [goalId, userId, contributionId]
        );
        if (!rows.length) { await connection.rollback(); return null; }
        const difference = ((Math.round(Number(amount) * 100) - Math.round(Number(rows[0].amount) * 100)) / 100).toFixed(2);
        await connection.execute('UPDATE savings_contributions SET amount=?, contribution_date=? WHERE id=? AND goal_id=?', [amount, contributionDate, contributionId, goalId]);
        await connection.execute('UPDATE savings_goals SET current_amount=GREATEST(COALESCE(current_amount,0)+?,0) WHERE id=? AND user_id=?', [difference, goalId, userId]);
        const [[contribution]] = await connection.execute(
            'SELECT id, public_id AS publicId, goal_id AS goalId, amount, contribution_date AS contributionDate FROM savings_contributions WHERE id=? AND goal_id=?',
            [contributionId, goalId]
        );
        await connection.commit();
        return contribution;
    } catch (error) { await connection.rollback(); throw error; }
    finally { connection.release(); }
}

module.exports = { list, create, update, remove, addContribution, listContributions, removeContribution, updateContribution };
