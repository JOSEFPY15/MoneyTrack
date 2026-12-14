const test = require('node:test');
const assert = require('node:assert/strict');

process.env.JWT_SECRET = 'integration-only-secret-with-more-than-32-bytes';
const app = require('../src/app');

let server;
let baseUrl;
test.before(async () => {
    server = app.listen(0, '127.0.0.1');
    await new Promise((resolve, reject) => { server.once('listening', resolve); server.once('error', reject); });
    baseUrl = `http://127.0.0.1:${server.address().port}`;
});
test.after(async () => {
    if (server?.listening) await new Promise((resolve) => server.close(resolve));
});

test('private financial endpoints reject requests without a session', async () => {
    for (const path of ['/api/auth/me', '/api/transactions', '/api/budgets', '/api/savings', '/api/search?q=M01', '/api/dashboard/summary', '/api/users/profile']) {
        const response = await fetch(`${baseUrl}${path}`);
        assert.equal(response.status, 401, path);
    }
});

test('rejects an unapproved browser origin', async () => {
    const response = await fetch(`${baseUrl}/api/transactions/categories`, { headers: { Origin: 'https://untrusted.example' } });
    assert.equal(response.status, 403);
});

test('allows the local Vite fallback port and returns credentialed CORS headers', async () => {
    const response = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'OPTIONS',
        headers: {
            Origin: 'http://127.0.0.1:5174',
            'Access-Control-Request-Method': 'POST',
            'Access-Control-Request-Headers': 'content-type',
        },
    });
    assert.equal(response.status, 204);
    assert.equal(response.headers.get('access-control-allow-origin'), 'http://127.0.0.1:5174');
    assert.equal(response.headers.get('access-control-allow-credentials'), 'true');
});

test('malformed JSON gets a client error without an internal stack trace', async () => {
    const response = await fetch(`${baseUrl}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' });
    assert.equal(response.status, 400);
    const body = await response.json();
    assert.equal(body.error, 'El cuerpo JSON no es válido.');
    assert.equal('stack' in body, false);
});
