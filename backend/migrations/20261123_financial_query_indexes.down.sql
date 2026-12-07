ALTER TABLE transactions
    DROP INDEX ix_transactions_user_date_type_category;

ALTER TABLE budgets
    DROP INDEX uq_budgets_user_category_period;
