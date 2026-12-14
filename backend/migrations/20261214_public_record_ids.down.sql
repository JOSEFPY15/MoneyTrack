-- Rollback removes public IDs and the optional budget description; export any public IDs first if they are in use.
ALTER TABLE categories DROP INDEX uq_categories_public_id, DROP COLUMN public_id;
ALTER TABLE transactions DROP INDEX uq_transactions_public_id, DROP COLUMN public_id;
ALTER TABLE budgets DROP INDEX uq_budgets_public_id, DROP COLUMN public_id, DROP COLUMN description;
ALTER TABLE savings_goals DROP INDEX uq_savings_goals_public_id, DROP COLUMN public_id;
ALTER TABLE savings_contributions DROP INDEX uq_savings_contributions_public_id, DROP COLUMN public_id;
DROP TABLE public_id_sequences;
