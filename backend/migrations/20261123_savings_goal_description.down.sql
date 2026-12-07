-- La reversión elimina únicamente el campo agregado por esta migración.
ALTER TABLE savings_goals
    DROP COLUMN description;
