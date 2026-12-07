-- Campo opcional para explicar el propósito de una meta sin afectar los registros existentes.
ALTER TABLE savings_goals
    ADD COLUMN description VARCHAR(500) NULL AFTER name;
