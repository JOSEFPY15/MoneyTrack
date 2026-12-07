-- Performance indexes for the user-scoped financial lists and monthly aggregates.
-- Existing schema inspection found no duplicate user/category/month/year budgets.
ALTER TABLE budgets
    ADD UNIQUE INDEX uq_budgets_user_category_period (user_id, category_id, month, year);

ALTER TABLE transactions
    ADD INDEX ix_transactions_user_date_type_category (user_id, transaction_date, type, category_id);
