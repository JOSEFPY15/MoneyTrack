# Backend

## Arranque y configuración

backend/src/server.js requiere PORT, DB_HOST, DB_USER, DB_NAME y JWT_SECRET con al menos 32 bytes; en producción también exige FRONTEND_ORIGINS. backend/src/config/database.js crea un pool de conexiones mysql2/promise y lee secretos desde backend/.env.

## Camino de una petición

Express configura ID de solicitud, Helmet, verificación de origen/CORS, JSON de tamaño limitado, parser de cookies y límite general de solicitudes. Las rutas se definen por módulo. Los controladores validan URL/cuerpo y responden con códigos HTTP; los modelos usan pool.execute y parámetros. El manejador final oculta errores internos y devuelve un ID de solicitud.

## Carpetas reales

- src/app.js: app, middleware y rutas.
- src/server.js: ciclo de vida y requisitos de configuración.
- src/config/database.js: pool MySQL.
- src/routes: auth, transactions, budgets, savings, dashboard y users.
- src/controllers: comportamiento HTTP por módulo.
- src/middleware/authenticate.js: sesión y cookie.
- src/models: SQL y transacciones.
- src/utils/validation.js: validación de fechas, importes, identificadores y formularios.
- test: node:test, incluyendo integración condicional con MySQL.
- migrations: cambios SQL versionados. No hay ejecutor de migraciones automático.

La arquitectura actual conecta directamente controladores con modelos. No hay backend/src/services.
