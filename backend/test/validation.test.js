const test = require('node:test');
const assert = require('node:assert/strict');
const { validateRegistration, validateTransaction, validateBudget, validateSavingsGoal } = require('../src/utils/validation');

const validRegistration = {
    name: 'Josef Sanchez',
    email: 'JOSEF@example.com',
    password: 'SecurePass123!',
    passwordConfirm: 'SecurePass123!',
    acceptedTerms: true
};

test('normalizes a valid account registration', () => {
    assert.deepEqual(validateRegistration(validRegistration), {
        value: { name: 'Josef Sanchez', email: 'josef@example.com', password: 'SecurePass123!' }
    });
});

test('rejects weak passwords and missing legal consent', () => {
    assert.equal(validateRegistration({ ...validRegistration, password: 'password', passwordConfirm: 'password' }).error, 'La contraseña debe tener al menos 12 caracteres e incluir mayúscula, minúscula, número y símbolo.');
    assert.equal(validateRegistration({ ...validRegistration, acceptedTerms: false }).error, 'Debes aceptar el aviso de privacidad y los términos.');
});

test('rejects transaction types, amounts and categories outside the allowed values', () => {
    assert.ok(validateTransaction({ type: 'transfer', amount: 100, categoryId: 1, transactionDate: '2026-01-10' }).error);
    assert.ok(validateTransaction({ type: 'expense', amount: -1, categoryId: 1, transactionDate: '2026-01-10' }).error);
    assert.ok(validateTransaction({ type: 'expense', amount: 20, categoryId: '1 OR 1=1', transactionDate: '2026-01-10' }).error);
});

test('accepts a valid transaction and normalizes optional description', () => {
    assert.deepEqual(validateTransaction({ type: 'income', amount: '1250.50', categoryId: '3', transactionDate: '2026-01-10', description: '  Freelance  ' }), {
        value: { type: 'income', amount: 1250.5, categoryId: 3, transactionDate: '2026-01-10', description: 'Freelance' }
    });
});

test('rejects mismatched registration passwords and malformed dates', () => {
    assert.equal(validateRegistration({ ...validRegistration, passwordConfirm: 'different' }).error, 'Las contraseñas no coinciden.');
    assert.ok(validateTransaction({ type: 'expense', amount: 5, categoryId: 1, transactionDate: '2026-02-30' }).error);
});

test('session cookie is HttpOnly, same-site and secure in production', () => {
    const { cookieOptions } = require('../src/middleware/authenticate');
    const originalEnvironment = process.env.NODE_ENV;
    const originalSameSite = process.env.COOKIE_SAME_SITE;
    process.env.NODE_ENV = 'production';
    delete process.env.COOKIE_SAME_SITE;
    const options = cookieOptions();
    assert.equal(options.httpOnly, true);
    assert.equal(options.secure, true);
    assert.equal(options.sameSite, 'strict');
    if (originalEnvironment === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalEnvironment;
    if (originalSameSite === undefined) delete process.env.COOKIE_SAME_SITE;
    else process.env.COOKIE_SAME_SITE = originalSameSite;
});

test('validates monthly budget period and savings goal amount', () => {
    assert.ok(validateBudget({ categoryId: 1, amount: 100, month: 13, year: 2026 }).error);
    assert.deepEqual(validateBudget({ categoryId: 1, amount: '250.50', month: 6, year: 2026 }).value, { categoryId: 1, amount: 250.5, month: 6, year: 2026, description: null });
    assert.ok(validateSavingsGoal({ name: 'Vacaciones', targetAmount: 0 }).error);
    assert.deepEqual(validateSavingsGoal({ name: 'Viaje', description: '  Viaje de estudio ', targetAmount: 10000, targetDate: '2026-12-31' }).value, { name: 'Viaje', description: 'Viaje de estudio', targetAmount: 10000, targetDate: '2026-12-31' });
    assert.equal(validateSavingsGoal({ name: 'Viaje', description: 'x'.repeat(501), targetAmount: 100 }).error, 'La descripción de la meta no puede superar 500 caracteres.');
});

test('transaction filters reject invalid dates, reversed ranges, and unsafe pagination', () => {
    const { parseFilters } = require('../src/controllers/transactionController');
    assert.ok(parseFilters({ from: '2026-13-01' }).error);
    assert.ok(parseFilters({ from: '2026-02-02', to: '2026-01-01' }).error);
    assert.ok(parseFilters({ limit: '1;DROP TABLE users' }).error);
    assert.deepEqual(parseFilters({ type: 'expense', search: 'market' }).value, { type: 'expense', search: 'market', limit: undefined, offset: undefined });
});

test('statistics filters accept supported periods and require a valid custom range', () => {
    const { parseChartFilters } = require('../src/controllers/dashboardController');
    assert.deepEqual(parseChartFilters({ period: 'week' }), { value: { period: 'week' } });
    assert.deepEqual(parseChartFilters({ period: 'custom', from: '2026-01-01', to: '2026-01-31' }), { value: { period: 'custom', from: '2026-01-01', to: '2026-01-31' } });
    assert.ok(parseChartFilters({ period: 'custom', from: '2026-02-02', to: '2026-01-01' }).error);
    assert.ok(parseChartFilters({ period: 'week', from: '2026-01-01' }).error);
    assert.ok(parseChartFilters({ period: 'quarter' }).error);
});
