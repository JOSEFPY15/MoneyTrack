const test = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcrypt');
process.env.JWT_SECRET = 'test-only-secret-that-is-long-enough-for-jwt';
const users = require('../src/models/users');
const sessions = require('../src/models/sessions');
const auth = require('../src/controllers/authController');

function response() {
    return {
        statusCode: 200, body: null, cookieValue: null, cookieSettings: null, clearedCookie: null,
        status(code) { this.statusCode = code; return this; },
        json(body) { this.body = body; return this; },
        cookie(name, value, options) { this.cookieValue = { name, value }; this.cookieSettings = options; return this; },
        clearCookie(name, options) { this.clearedCookie = { name, options }; return this; },
        end() { this.ended = true; return this; },
    };
}

test('register hashes the password and returns an HttpOnly session cookie without password data', async () => {
    const oldFind = users.findByEmail; const oldCreate = users.create;
    const oldSessionCreate = sessions.create; const oldCleanup = sessions.removeExpired;
    let storedHash;
    sessions.removeExpired = async () => {};
    sessions.create = async () => {};
    users.findByEmail = async () => null;
    users.create = async ({ name, email, passwordHash }) => { storedHash = passwordHash; return { id: 17, name, email }; };
    const res = response();
    try {
        await auth.register({ body: { name: 'Maria Test', email: 'maria@example.com', password: 'SecurePass123!', passwordConfirm: 'SecurePass123!', acceptedTerms: true } }, res, (error) => { throw error; });
        assert.equal(res.statusCode, 201);
        assert.equal(await bcrypt.compare('SecurePass123!', storedHash), true);
        assert.equal('storedHash' in res.body.user, false);
        assert.equal('password' in res.body.user, false);
        assert.equal(res.cookieSettings.httpOnly, true);
        assert.equal(res.cookieSettings.sameSite, 'strict');
    } finally { users.findByEmail = oldFind; users.create = oldCreate; sessions.create = oldSessionCreate; sessions.removeExpired = oldCleanup; }
});

test('login rejects invalid credentials with a generic response', async () => {
    const oldFind = users.findByEmail;
    users.findByEmail = async () => null;
    const res = response();
    try {
        await auth.login({ body: { email: 'notfound@example.com', password: 'guess' } }, res, (error) => { throw error; });
        assert.equal(res.statusCode, 401);
        assert.deepEqual(res.body, { error: 'El correo o la contraseña no son correctos.' });
        assert.equal(res.cookieValue, null);
    } finally { users.findByEmail = oldFind; }
});

test('logout clears the session cookie', () => {
    const res = response();
    auth.logout({}, res);
    assert.equal(res.statusCode, 204);
    assert.equal(res.clearedCookie.name, 'moneytrack_session');
    assert.equal(res.clearedCookie.options.httpOnly, true);
});

test('logout revokes the current persisted session', async () => {
    const oldRevoke = sessions.revoke;
    let revoked;
    sessions.revoke = async (hash, userId) => { revoked = [hash, userId]; };
    try {
        const res = response();
        await auth.logout({ sessionIdHash: 'session-hash', user: { id: 17 } }, res, (error) => { throw error; });
        assert.deepEqual(revoked, ['session-hash', 17]);
        assert.equal(res.statusCode, 204);
    } finally { sessions.revoke = oldRevoke; }
});
