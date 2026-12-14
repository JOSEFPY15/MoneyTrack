-- Additive migration: keeps every current internal ID and foreign-key relationship.
-- Take a database dump before applying; MySQL DDL implicitly commits.
CREATE TABLE public_id_sequences (
    prefix VARCHAR(2) NOT NULL,
    `last_value` VARCHAR(126) NOT NULL DEFAULT '0',
    PRIMARY KEY (prefix)
) ENGINE=InnoDB;

ALTER TABLE categories ADD COLUMN public_id VARCHAR(128) NULL;
ALTER TABLE transactions ADD COLUMN public_id VARCHAR(128) NULL;
ALTER TABLE budgets ADD COLUMN public_id VARCHAR(128) NULL, ADD COLUMN description VARCHAR(255) NULL;
ALTER TABLE savings_goals ADD COLUMN public_id VARCHAR(128) NULL;
ALTER TABLE savings_contributions ADD COLUMN public_id VARCHAR(128) NULL;

UPDATE categories AS target
JOIN (SELECT id, ROW_NUMBER() OVER (ORDER BY id) AS seq FROM categories) AS ordered_rows ON ordered_rows.id=target.id
SET target.public_id=CONCAT('C', LPAD(ordered_rows.seq, 2, '0'));
UPDATE transactions AS target
JOIN (SELECT id, ROW_NUMBER() OVER (ORDER BY id) AS seq FROM transactions) AS ordered_rows ON ordered_rows.id=target.id
SET target.public_id=CONCAT('M', LPAD(ordered_rows.seq, 2, '0'));
UPDATE savings_goals AS target
JOIN (SELECT id, ROW_NUMBER() OVER (ORDER BY id) AS seq FROM savings_goals) AS ordered_rows ON ordered_rows.id=target.id
SET target.public_id=CONCAT('A', LPAD(ordered_rows.seq, 2, '0'));
UPDATE budgets AS target
JOIN (SELECT id, ROW_NUMBER() OVER (ORDER BY id) AS seq FROM budgets) AS ordered_rows ON ordered_rows.id=target.id
SET target.public_id=CONCAT('P', LPAD(ordered_rows.seq, 2, '0'));
UPDATE savings_contributions AS target
JOIN (SELECT id, ROW_NUMBER() OVER (ORDER BY id) AS seq FROM savings_contributions) AS ordered_rows ON ordered_rows.id=target.id
SET target.public_id=CONCAT('AP', LPAD(ordered_rows.seq, 2, '0'));

INSERT INTO public_id_sequences (prefix, `last_value`)
SELECT 'C', COUNT(*) FROM categories
UNION ALL SELECT 'M', COUNT(*) FROM transactions
UNION ALL SELECT 'A', COUNT(*) FROM savings_goals
UNION ALL SELECT 'P', COUNT(*) FROM budgets
UNION ALL SELECT 'AP', COUNT(*) FROM savings_contributions;

ALTER TABLE categories MODIFY public_id VARCHAR(128) NOT NULL, ADD UNIQUE INDEX uq_categories_public_id (public_id);
ALTER TABLE transactions MODIFY public_id VARCHAR(128) NOT NULL, ADD UNIQUE INDEX uq_transactions_public_id (public_id);
ALTER TABLE budgets MODIFY public_id VARCHAR(128) NOT NULL, ADD UNIQUE INDEX uq_budgets_public_id (public_id);
ALTER TABLE savings_goals MODIFY public_id VARCHAR(128) NOT NULL, ADD UNIQUE INDEX uq_savings_goals_public_id (public_id);
ALTER TABLE savings_contributions MODIFY public_id VARCHAR(128) NOT NULL, ADD UNIQUE INDEX uq_savings_contributions_public_id (public_id);
