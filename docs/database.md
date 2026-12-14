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
  categories { int id PK; varchar public_id UK; int user_id FK; varchar name; enum type; varchar color; timestamp created_at }
  transactions { int id PK; varchar public_id UK; int user_id FK; int category_id FK; enum type; decimal amount; varchar description; date transaction_date; timestamp created_at }
  budgets { int id PK; varchar public_id UK; int user_id FK; int category_id FK; varchar description; decimal amount; tinyint month; smallint year }
  savings_goals { int id PK; varchar public_id UK; int user_id FK; varchar name; varchar description; decimal target_amount; decimal current_amount; date target_date; timestamp created_at }
  savings_contributions { int id PK; varchar public_id UK; int goal_id FK; decimal amount; date contribution_date }
```

Las tablas usan InnoDB. `users.email` tiene índice único. Las relaciones de usuario a transacciones, presupuestos y metas usan `ON DELETE CASCADE`; las aportaciones se enlazan a la meta con `ON DELETE CASCADE`. Las categorías pueden ser globales (`user_id IS NULL`) o pertenecer a un usuario. Importes son `DECIMAL(12,2)`.

Las aportaciones no contienen `user_id`; toda lectura/escritura debe verificar la propiedad de `savings_goals` con un JOIN o una consulta por `goal_id` y `user_id`. La consulta agregada de auditoría no encontró grupos de presupuesto duplicados antes de añadir el índice único.

La migración `20261214_public_record_ids.up.sql` agrega una secuencia global transaccional y `public_id` únicos sin cambiar las claves primarias existentes: `C` categorías, `M` movimientos, `P` presupuestos, `A` metas y `AP` aportaciones. Los registros existentes reciben IDs deterministas por orden de clave interna y el contador arranca después del último; los eliminados no se reutilizan. Los presupuestos reciben además una descripción opcional. Antes de aplicarla a otra base existente, detén las escrituras y crea un respaldo lógico completo; verifica que no esté vacío y que pueda restaurarse. Aplica la migración una sola vez y conserva el respaldo fuera del repositorio. No ejecutes el archivo `down` sobre datos que quieras conservar porque elimina las columnas de IDs y la descripción. **Estado local:** aplicada a `moneytrack` el 14 de diciembre de 2026 después de corregir el uso de la palabra reservada `LAST_VALUE`; respaldo previo verificado en `/private/tmp/moneytrack-before-public-ids-2026-12-14.sql`. Railway no fue modificado.

La aplicación de auditoría añadió `auth_sessions`, que guarda hash de identificador de sesión, ID de usuario y expiración (nunca el JWT completo), con claves foráneas e índices de usuario/expiración. La migración también añadió categorías globales predeterminadas porque la inspección encontró la tabla vacía.

La fase 5 añadió la columna nullable `savings_goals.description` mediante `20261123_savings_goal_description`; la migración de reversión está disponible, pero no se ejecuta sobre la base local. El SQL `backend/migrations/reference_schema.sql` representa el esquema completo observado después de esa migración; es referencia de instalación, no un mecanismo automático de actualización.

## Migración de índices propuesta

`backend/migrations/20261123_financial_query_indexes.up.sql` añade unicidad de categoría/periodo por usuario a presupuestos y un índice compuesto para consultas de movimientos por usuario/fecha/tipo. `20261123_auth_sessions` añade sesiones revocables. `20261123_default_categories` inicializa categorías base. Los índices y la tabla de sesiones tienen reversión SQL; la migración de categorías conserva categorías al revertir para evitar eliminar datos o referencias. Las tres migraciones se aplicaron a la base local `moneytrack`; no se ejecutaron en servicios externos.
