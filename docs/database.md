# MoneyTrack — esquema inspeccionado

Inspección de solo lectura de `information_schema` ejecutada el 23 de noviembre de 2026. No se consultaron movimientos de usuarios.

```mermaid
erDiagram
  users ||--o{ transactions : owns
  users ||--o{ budgets : owns
  users ||--o{ savings_goals : owns
  users o|--o{ categories : customizes
  categories ||--o{ transactions : classifies
  categories ||--o{ budgets : limits
  savings_goals ||--o{ savings_contributions : receives
  users { int id PK; varchar name; varchar email UK; varchar password; timestamp created_at }
  categories { int id PK; int user_id FK; varchar name; enum type; varchar color; timestamp created_at }
  transactions { int id PK; int user_id FK; int category_id FK; enum type; decimal amount; varchar description; date transaction_date; timestamp created_at }
  budgets { int id PK; int user_id FK; int category_id FK; decimal amount; tinyint month; smallint year }
  savings_goals { int id PK; int user_id FK; varchar name; varchar description; decimal target_amount; decimal current_amount; date target_date; timestamp created_at }
  savings_contributions { int id PK; int goal_id FK; decimal amount; date contribution_date }
```

Las tablas usan InnoDB. `users.email` tiene índice único. Las relaciones de usuario a transacciones, presupuestos y metas usan `ON DELETE CASCADE`; las aportaciones se enlazan a la meta con `ON DELETE CASCADE`. Las categorías pueden ser globales (`user_id IS NULL`) o pertenecer a un usuario. Importes son `DECIMAL(12,2)`.

Las aportaciones no contienen `user_id`; toda lectura/escritura debe verificar la propiedad de `savings_goals` con un JOIN o una consulta por `goal_id` y `user_id`. La consulta agregada de auditoría no encontró grupos de presupuesto duplicados antes de añadir el índice único.

La aplicación de auditoría añadió `auth_sessions`, que guarda hash de identificador de sesión, ID de usuario y expiración (nunca el JWT completo), con claves foráneas e índices de usuario/expiración. La migración también añadió categorías globales predeterminadas porque la inspección encontró la tabla vacía.

La fase 5 añadió la columna nullable `savings_goals.description` mediante `20261123_savings_goal_description`; la migración de reversión está disponible, pero no se ejecuta sobre la base local. El SQL `backend/migrations/reference_schema.sql` representa el esquema completo observado después de esa migración; es referencia de instalación, no un mecanismo automático de actualización.

## Migración de índices propuesta

`backend/migrations/20261123_financial_query_indexes.up.sql` añade unicidad de categoría/periodo por usuario a presupuestos y un índice compuesto para consultas de movimientos por usuario/fecha/tipo. `20261123_auth_sessions` añade sesiones revocables. `20261123_default_categories` inicializa categorías base. Los índices y la tabla de sesiones tienen reversión SQL; la migración de categorías conserva categorías al revertir para evitar eliminar datos o referencias. Las tres migraciones se aplicaron a la base local `moneytrack`; no se ejecutaron en servicios externos.
