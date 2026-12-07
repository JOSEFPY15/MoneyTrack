-- Seed categories used by new accounts. Rows already present are preserved.
INSERT INTO categories (user_id, name, type, color)
SELECT NULL, seed.name, seed.type, seed.color
FROM (
    SELECT 'Alimentación' AS name, 'expense' AS type, '#f59e0b' AS color
    UNION ALL SELECT 'Transporte', 'expense', '#60a5fa'
    UNION ALL SELECT 'Educación', 'expense', '#8b5cf6'
    UNION ALL SELECT 'Salud', 'expense', '#14b8a6'
    UNION ALL SELECT 'Entretenimiento', 'expense', '#ec4899'
    UNION ALL SELECT 'Vivienda', 'expense', '#0b2545'
    UNION ALL SELECT 'Compras', 'expense', '#f97316'
    UNION ALL SELECT 'Servicios', 'expense', '#64748b'
    UNION ALL SELECT 'Otros gastos', 'expense', '#94a3b8'
    UNION ALL SELECT 'Salario', 'income', '#22c55e'
    UNION ALL SELECT 'Freelance', 'income', '#2563eb'
    UNION ALL SELECT 'Otros ingresos', 'income', '#38bdf8'
) AS seed
WHERE NOT EXISTS (
    SELECT 1 FROM categories existing
    WHERE existing.user_id IS NULL AND existing.name=seed.name AND existing.type=seed.type
);
