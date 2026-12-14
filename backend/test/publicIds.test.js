const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { formatPublicId, allocatePublicId } = require('../src/models/publicIds');
const { resolveIdModule } = require('../src/models/universalSearch');
const { validateBudget } = require('../src/utils/validation');

test('formats public IDs with a minimum of two digits and unlimited length', () => {
    assert.equal(formatPublicId('M', 1), 'M01');
    assert.equal(formatPublicId('A', 9), 'A09');
    assert.equal(formatPublicId('P', 10), 'P10');
    assert.equal(formatPublicId('AP', 100), 'AP100');
});

test('rejects invalid public ID prefixes and sequence values', () => {
    assert.throws(() => formatPublicId('', 1), /prefix/i);
    assert.throws(() => formatPublicId('M', 0), /sequence/i);
    assert.throws(() => formatPublicId('M', 1.5), /sequence/i);
});

test('routes each public ID prefix to its own universal-search module', () => {
    assert.equal(resolveIdModule('M01'), 'transactions');
    assert.equal(resolveIdModule('a15'), 'savings');
    assert.equal(resolveIdModule('P12'), 'budgets');
    assert.equal(resolveIdModule('AP01'), 'contributions');
    assert.equal(resolveIdModule('C01'), 'categories');
    assert.equal(resolveIdModule('X01'), null);
});

test('accepts an optional searchable budget description', () => {
    assert.equal(validateBudget({ categoryId: 2, amount: 500, month: 12, year: 2026, description: 'Presupuesto escolar' }).value.description, 'Presupuesto escolar');
    assert.match(validateBudget({ categoryId: 2, amount: 500, month: 12, year: 2026, description: 'x'.repeat(256) }).error, /descripción/i);
});

test('quotes the reserved LAST_VALUE column in the migration and allocator SQL', () => {
    const migration = fs.readFileSync(path.join(__dirname, '../migrations/20261214_public_record_ids.up.sql'), 'utf8');
    assert.match(migration, /`last_value` VARCHAR\(126\)/i);
    assert.match(migration, /public_id_sequences\s*\(prefix,\s*`last_value`\)/i);
});

test('allocates globally increasing sequence values and retains the lock-based update order', async () => {
    const sequences = new Map();
    const connection = { async execute(sql, params) {
        if (sql.startsWith('INSERT INTO public_id_sequences')) {
            if (!sequences.has(params[0])) sequences.set(params[0], 0n);
            return [[], []];
        }
        if (sql.startsWith('SELECT `last_value`')) return [[{ last_value: String(sequences.get(params[0])) }], []];
        if (sql.startsWith('UPDATE public_id_sequences')) { sequences.set(params[1], BigInt(params[0])); return [{ affectedRows: 1 }, []]; }
        throw new Error(`Unexpected SQL: ${sql}`);
    } };
    assert.equal(await allocatePublicId(connection, 'M'), 'M01');
    assert.equal(await allocatePublicId(connection, 'M'), 'M02');
    assert.equal(await allocatePublicId(connection, 'A'), 'A01');
});
