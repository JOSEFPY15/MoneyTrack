# Base de datos inspeccionada

Esquema consultado en la instancia local moneytrack el 23 de noviembre de 2026 mediante information_schema. No se consultaron importes de cuentas personales. El detalle previo está en [database.md](database.md); el DDL de referencia está en ../backend/migrations/reference_schema.sql y no reemplaza respaldos ni migraciones.

~~~mermaid
erDiagram
  users ||--o{ auth_sessions : autentica
  users ||--o{ transactions : posee
  users ||--o{ budgets : define
  users ||--o{ savings_goals : crea
  users o|--o{ categories : personaliza
  categories ||--o{ transactions : clasifica
  categories ||--o{ budgets : limita
  savings_goals ||--o{ savings_contributions : recibe
~~~

## Tablas y columnas reales

| Tabla | Columnas (tipo; nulabilidad) | Propósito |
|---|---|---|
| users | id int PK AI; name varchar(100) NOT NULL; email varchar(150) NOT NULL UNIQUE; password varchar(255) NOT NULL; created_at timestamp NULL | Cuenta y hash bcrypt |
| auth_sessions | token_id_hash char(64) PK; user_id int NOT NULL FK; expires_at datetime NOT NULL; created_at timestamp NULL | Revocar sesiones sin guardar JWT |
| categories | id int PK AI; user_id int NULL FK; name varchar(100) NOT NULL; type enum(income,expense) NOT NULL; color varchar(20) NULL; created_at timestamp NULL | Categorías globales o del usuario |
| transactions | id int PK AI; user_id int NOT NULL FK; category_id int NOT NULL FK; type enum(income,expense) NOT NULL; amount decimal(12,2) NOT NULL; description varchar(255) NULL; transaction_date date NOT NULL; created_at timestamp NULL | Ingresos y gastos |
| budgets | id int PK AI; user_id int NOT NULL FK; category_id int NOT NULL FK; amount decimal(12,2) NOT NULL; month tinyint NOT NULL; year smallint NOT NULL | Límite por categoría y periodo |
| savings_goals | id int PK AI; user_id int NOT NULL FK; name varchar(150) NOT NULL; description varchar(500) NULL; target_amount decimal(12,2) NOT NULL; current_amount decimal(12,2) NULL; target_date date NULL; created_at timestamp NULL | Objetivo y acumulado de ahorro |
| savings_contributions | id int PK AI; goal_id int NOT NULL FK; amount decimal(12,2) NOT NULL; contribution_date date NOT NULL | Historial de depósitos a metas |

AI significa autoincremento. Las claves externas de usuario, meta y categoría protegen relaciones; las de usuario y meta eliminan registros dependientes en cascada según la inspección. Los presupuestos tienen índice único compuesto usuario/categoría/mes/año. Transactions tiene índice compuesto user_id/transaction_date/type/category_id. auth_sessions indexa usuario y expiración. Categories.user_id nullable permite catálogos globales.

No existe columna de método de pago o recepción. La descripción de meta se añadió mediante migración aditiva nullable 20261123_savings_goal_description.
