const PREFIXES = new Set(['M', 'A', 'P', 'AP', 'C']);

function formatPublicId(prefix, sequence) {
    if (!PREFIXES.has(prefix)) throw new TypeError('Invalid public ID prefix.');
    let number;
    try { number = BigInt(sequence); }
    catch { throw new TypeError('Invalid public ID sequence.'); }
    if (number < 1n || (typeof sequence === 'number' && !Number.isSafeInteger(sequence)) || String(sequence).includes('.')) {
        throw new TypeError('Invalid public ID sequence.');
    }
    return `${prefix}${number.toString().padStart(2, '0')}`;
}

// The row lock serializes sequence allocation across requests and application instances.
async function allocatePublicId(connection, prefix) {
    if (!PREFIXES.has(prefix)) throw new TypeError('Invalid public ID prefix.');
    await connection.execute(
        'INSERT INTO public_id_sequences (prefix, `last_value`) VALUES (?, 0) ON DUPLICATE KEY UPDATE prefix=VALUES(prefix)',
        [prefix]
    );
    const [rows] = await connection.execute('SELECT `last_value` FROM public_id_sequences WHERE prefix=? FOR UPDATE', [prefix]);
    const next = BigInt(rows[0].last_value) + 1n;
    await connection.execute('UPDATE public_id_sequences SET `last_value`=? WHERE prefix=?', [next.toString(), prefix]);
    return formatPublicId(prefix, next);
}

module.exports = { formatPublicId, allocatePublicId };
