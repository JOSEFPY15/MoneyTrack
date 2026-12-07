const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { authenticate, COOKIE_NAME } = require('../src/middleware/authenticate');
const pool = require('../src/config/database');
const sessions = require('../src/models/sessions');
const transactions = require('../src/models/transactions');
const budgets = require('../src/models/budgets');
const savings = require('../src/models/savings');

process.env.JWT_SECRET = 'test-only-secret-that-is-long-enough-for-jwt';

function fakeResponse() {
    return { statusCode: 200, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return this; }, clearCookie(name) { this.cleared = name; } };
}

test('authentication requires a valid signed and persisted session token', async () => {
    const oldActive = sessions.isActive;
    sessions.isActive = async () => true;
    const res = fakeResponse();
    let nextCalled = false;
    try {
        await authenticate({ cookies: {} }, res, () => { nextCalled = true; });
        assert.equal(res.statusCode, 401);
        assert.equal(nextCalled, false);

        const token = jwt.sign({ sub: 42, jti: 'a'.repeat(64) }, process.env.JWT_SECRET, { algorithm: 'HS256', expiresIn: '1m', issuer: 'moneytrack-api', audience: 'moneytrack-web' });
        const validResponse = fakeResponse();
        await authenticate({ cookies: { [COOKIE_NAME]: token } }, validResponse, () => { nextCalled = true; });
        assert.equal(nextCalled, true);
    } finally { sessions.isActive = oldActive; }
});

test('authentication rejects an expired JWT before checking the persisted session', async () => {
    const oldActive = sessions.isActive;
    let sessionChecked = false;
    sessions.isActive = async () => { sessionChecked = true; return true; };
    const token = jwt.sign({ sub: 42, jti: 'b'.repeat(64) }, process.env.JWT_SECRET, { algorithm: 'HS256', expiresIn: '-1s', issuer: 'moneytrack-api', audience: 'moneytrack-web' });
    const res = fakeResponse();
    let nextCalled = false;
    try {
        await authenticate({ cookies: { [COOKIE_NAME]: token } }, res, () => { nextCalled = true; });
        assert.equal(res.statusCode, 401);
        assert.equal(nextCalled, false);
        assert.equal(sessionChecked, false);
    } finally { sessions.isActive = oldActive; }
});

test('transaction list and delete queries are scoped to the authenticated user', async () => {
    const original = pool.execute;
    const seen = [];
    pool.execute = async (sql, params) => { seen.push({ sql, params }); return [[], []]; };
    try {
        await transactions.list(72, { limit: 10 });
        await transactions.remove(72, 900);
        assert.match(seen[0].sql, /t\.user_id = \?/);
        assert.deepEqual(seen[0].params.slice(0, 2), [72, 72]);
        assert.match(seen[1].sql, /WHERE id=\? AND user_id=\?/);
        assert.deepEqual(seen[1].params, [900, 72]);
    } finally { pool.execute = original; }
});

test('budget and savings reads include authenticated ownership constraints', async () => {
    const original = pool.execute;
    const seen = [];
    pool.execute = async (sql, params) => { seen.push({ sql, params }); return [[], []]; };
    try {
        await budgets.list(38);
        await savings.list(38);
        await savings.listContributions(38, 7);
        assert.match(seen[0].sql, /b\.user_id=\?/);
        assert.deepEqual(seen[0].params.slice(0, 2), [38, 38]);
        assert.match(seen[1].sql, /WHERE g\.user_id=\?/);
        assert.deepEqual(seen[1].params, [38]);
        assert.match(seen[2].sql, /g\.id=\? AND g\.user_id=\?/);
        assert.deepEqual(seen[2].params, [7, 38]);
    } finally { pool.execute = original; }
});
