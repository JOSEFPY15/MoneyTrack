-- Referencia del esquema MoneyTrack consultado localmente el 23-11-2026.
-- No es un migrador automático. Revise y respalde la base antes de usar en instalaciones nuevas.
-- Las migraciones versionadas deben aplicarse en orden; este archivo reúne el estado resultante.
CREATE TABLE IF NOT EXISTS users (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS public_id_sequences (
  prefix VARCHAR(2) NOT NULL,
  `last_value` VARCHAR(126) NOT NULL DEFAULT '0',
  PRIMARY KEY (prefix)
) ENGINE=InnoDB;
INSERT IGNORE INTO public_id_sequences (prefix, `last_value`) VALUES ('C',12),('M',0),('A',0),('P',0),('AP',0);

CREATE TABLE IF NOT EXISTS auth_sessions (
  token_id_hash CHAR(64) NOT NULL,
  user_id INT NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (token_id_hash),
  KEY ix_auth_sessions_expiry (expires_at),
  KEY ix_auth_sessions_user (user_id),
  CONSTRAINT fk_auth_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categories (
  id INT NOT NULL AUTO_INCREMENT,
  public_id VARCHAR(128) NOT NULL,
  user_id INT NULL,
  name VARCHAR(100) NOT NULL,
  type ENUM('income','expense') NOT NULL,
  color VARCHAR(20) NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_public_id (public_id),
  KEY user_id (user_id),
  CONSTRAINT categories_ibfk_1 FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS transactions (
  id INT NOT NULL AUTO_INCREMENT,
  public_id VARCHAR(128) NOT NULL,
  user_id INT NOT NULL,
  category_id INT NOT NULL,
  type ENUM('income','expense') NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  description VARCHAR(255) NULL,
  transaction_date DATE NOT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_transactions_public_id (public_id),
  KEY category_id (category_id),
  KEY ix_transactions_user_date_type_category (user_id, transaction_date, type, category_id),
  CONSTRAINT transactions_ibfk_1 FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT transactions_ibfk_2 FOREIGN KEY (category_id) REFERENCES categories (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS budgets (
  id INT NOT NULL AUTO_INCREMENT,
  public_id VARCHAR(128) NOT NULL,
  user_id INT NOT NULL,
  category_id INT NOT NULL,
  description VARCHAR(255) NULL,
  amount DECIMAL(12,2) NOT NULL,
  month TINYINT NOT NULL,
  year SMALLINT NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_budgets_public_id (public_id),
  KEY category_id (category_id),
  UNIQUE KEY uq_budgets_user_category_period (user_id, category_id, month, year),
  CONSTRAINT budgets_ibfk_1 FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT budgets_ibfk_2 FOREIGN KEY (category_id) REFERENCES categories (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS savings_goals (
  id INT NOT NULL AUTO_INCREMENT,
  public_id VARCHAR(128) NOT NULL,
  user_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  description VARCHAR(500) NULL,
  target_amount DECIMAL(12,2) NOT NULL,
  current_amount DECIMAL(12,2) NULL,
  target_date DATE NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_savings_goals_public_id (public_id),
  KEY user_id (user_id),
  CONSTRAINT savings_goals_ibfk_1 FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS savings_contributions (
  id INT NOT NULL AUTO_INCREMENT,
  public_id VARCHAR(128) NOT NULL,
  goal_id INT NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  contribution_date DATE NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_savings_contributions_public_id (public_id),
  KEY goal_id (goal_id),
  CONSTRAINT savings_contributions_ibfk_1 FOREIGN KEY (goal_id) REFERENCES savings_goals (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Catálogo base que la aplicación necesita para clasificar nuevos movimientos.
INSERT INTO categories (user_id, public_id, name, type, color)
SELECT NULL, seed.public_id, seed.name, seed.type, seed.color
FROM (
  SELECT 'C01' AS public_id, 'Alimentación' AS name, 'expense' AS type, '#f59e0b' AS color
  UNION ALL SELECT 'C02', 'Transporte', 'expense', '#60a5fa'
  UNION ALL SELECT 'C03', 'Educación', 'expense', '#8b5cf6'
  UNION ALL SELECT 'C04', 'Salud', 'expense', '#14b8a6'
  UNION ALL SELECT 'C05', 'Entretenimiento', 'expense', '#ec4899'
  UNION ALL SELECT 'C06', 'Vivienda', 'expense', '#0b2545'
  UNION ALL SELECT 'C07', 'Compras', 'expense', '#f97316'
  UNION ALL SELECT 'C08', 'Servicios', 'expense', '#64748b'
  UNION ALL SELECT 'C09', 'Otros gastos', 'expense', '#94a3b8'
  UNION ALL SELECT 'C10', 'Salario', 'income', '#22c55e'
  UNION ALL SELECT 'C11', 'Freelance', 'income', '#2563eb'
  UNION ALL SELECT 'C12', 'Otros ingresos', 'income', '#38bdf8'
) AS seed
WHERE NOT EXISTS (
  SELECT 1 FROM categories existing
  WHERE existing.user_id IS NULL AND existing.name=seed.name AND existing.type=seed.type
);
