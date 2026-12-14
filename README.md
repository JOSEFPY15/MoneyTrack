# MoneyTrack

MoneyTrack es una aplicación web de finanzas personales para organizar ingresos, gastos, presupuestos y metas de ahorro. El proyecto se desarrolla como evidencia de una aplicación web para EC0727; este README documenta el estado técnico observado, no certifica cumplimiento oficial.

## Tecnologías

- Frontend: React, Vite, Tailwind CSS, React Router DOM, Recharts, Lucide React y CSS responsive.
- Backend: Node.js, Express, mysql2/promise, bcrypt, JWT, cookies HttpOnly, Helmet y express-rate-limit.
- Datos: MySQL; `users`, `auth_sessions`, `categories`, `transactions`, `budgets`, `savings_goals` y `savings_contributions`.

En Movimientos, el campo de búsqueda filtra por descripción o ID público. La aplicación también ofrece gestión CRUD de movimientos, presupuestos, metas y aportaciones. Los IDs usan secuencias globales `M`, `P`, `A`, `AP` y `C`, y no sustituyen las claves internas de MySQL. Los presupuestos admiten una descripción opcional para buscarlos por nombre.

## Requisitos

- Node.js compatible con Vite 8 (Node 20.19+ o 22.12+).
- npm.
- MySQL accesible por el backend y una base `moneytrack` con el esquema existente.

## Instalación local

```sh
npm install
npm install --prefix frontend
npm install --prefix backend
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Completa `backend/.env` con la conexión de MySQL. Genera un secreto de sesión con `openssl rand -hex 32` y asigna el resultado a `JWT_SECRET`; nunca lo compartas ni lo incluyas en el frontend. Ajusta `FRONTEND_ORIGINS` a los orígenes locales exactos. El ejemplo deja credenciales y secreto en blanco deliberadamente.

El backend no crea ni recrea la base de datos. La API valida que exista `JWT_SECRET` de al menos 32 bytes y que producción defina `FRONTEND_ORIGINS`.

## Ejecución

```sh
npm run dev          # inicia frontend y backend juntos
npm run dev:frontend # solo Vite, en 127.0.0.1:5173
npm run dev:backend  # solo Express, en el puerto 3000
```

El comando `npm run dev` levanta ambos procesos y los detiene juntos al pulsar Ctrl+C. Si ya hay otro Vite en 5173, el nuevo frontend tomará el siguiente puerto disponible; el backend de desarrollo admite esos puertos locales. El frontend envía cookies con `credentials: include`.

## Pruebas y producción local

```sh
npm test             # pruebas unitarias del backend y frontend
RUN_MYSQL_INTEGRATION=1 npm run check # integración MySQL local, lint y build
npm run lint         # Oxlint del frontend
npm run build        # build de producción del frontend
npm run check        # pruebas, lint y build
```

El backend se inicia con `npm start --prefix backend`. `GET /api/health` comprueba conectividad con MySQL. `GET /api/docs` resume las rutas de la API.

## Arquitectura

```text
frontend/src
  components/       sitio público, navegación y shell privado
  context/          estado de sesión en memoria
  services/         cliente fetch con cookies HttpOnly
  pages/            vistas públicas y módulos privados
backend/src
  app.js            middleware, CORS, seguridad y rutas
  server.js         validación de entorno y ciclo de vida HTTP
  controllers/      validación HTTP y respuestas
  middleware/       autenticación JWT
  models/           consultas parametrizadas a MySQL
  routes/           endpoints por módulo
  utils/            validaciones de entrada
backend/test/       pruebas unitarias e integración con node:test
frontend/src/       pruebas Vitest del cliente API, rutas, fechas, alertas, historial, ahorro, servicios y estadísticas
backend/migrations/ migraciones SQL reversibles
docs/               arquitectura, datos y evidencias
docs/*.md           guías funcionales, técnicas y de explicación
```

Las credenciales financieras nunca se incluyen en respuestas. Cada consulta de transacciones, presupuestos, metas, resumen, gráficas y perfil recibe el ID obtenido del JWT; los cambios y borrados filtran por ese ID. Las aportaciones verifican la propiedad de la meta dentro de una transacción SQL.

## API disponible

Todas las rutas bajo `/api` tienen límites de frecuencia. Las rutas financieras y de perfil requieren la cookie de sesión.

| Grupo | Rutas |
|---|---|
| Autenticación | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| Categorías y movimientos | `GET/POST /api/transactions/categories`, `PUT/DELETE /api/transactions/categories/:categoryId`, `GET/POST /api/transactions`, `GET/PUT/DELETE /api/transactions/:id`; listado admite filtros, `limit` y `offset`, y devuelve el total filtrado |
| Presupuestos | `GET/POST /api/budgets`, `PUT/DELETE /api/budgets/:id` |
| Ahorro | `GET/POST /api/savings`, `PUT/DELETE /api/savings/:id`, `GET/POST /api/savings/:id/contributions`, `PUT/DELETE /api/savings/:id/contributions/:contributionId` |
| Búsqueda privada API | `GET /api/search?q=&module=` (requiere sesión); la búsqueda visible para usuarios está en Movimientos |
| Dashboard | `GET /api/dashboard/summary`, `/charts`, `/recent` |
| Perfil | `GET/PUT /api/users/profile` |

Registro e inicio de sesión establecen una cookie JWT `HttpOnly`, `SameSite=Strict` por defecto y `Secure` en producción. MySQL guarda únicamente el hash SHA-256 del ID de sesión para permitir su revocación al cerrar sesión o cambiar contraseña. Los JWT no se guardan en `localStorage` ni en la base de datos. Las contraseñas se almacenan mediante bcrypt.

## Guías para aprender y presentar

- [Arquitectura](docs/ARQUITECTURA.md), [frontend](docs/FRONTEND.md) y [backend](docs/BACKEND.md).
- [Esquema MySQL y ER](docs/BASE_DE_DATOS.md) y [autenticación](docs/AUTENTICACION.md).
- [Ingresos y gastos](docs/MODULO_INGRESOS_GASTOS.md), [presupuestos](docs/MODULO_PRESUPUESTOS.md), [ahorros](docs/MODULO_AHORROS.md) y [estadísticas](docs/ESTADISTICAS.md).
- [Rutas API](docs/RUTAS_API.md), [instalación](docs/GUIA_DE_INSTALACION.md) y [guía para explicar MoneyTrack](docs/GUIA_DE_EXPLICACION.md).
- [Plan de fases 5 y 6](docs/superpowers/plans/2026-11-23-moneytrack-fases-5-6.md).

## Despliegue

- **Frontend:** `netlify.toml` configura Netlify para compilar desde `frontend`, publicar `frontend/dist` y servir `index.html` al abrir directamente una ruta de React. En Vercel, `frontend/vercel.json` configura la misma regla de rutas. Define `VITE_API_URL` como URL HTTPS del backend para usar el inicio de sesión y los datos financieros.
- **Backend:** utiliza un servicio Node.js que ejecute `npm start --prefix backend`, exponga su puerto y pueda conectarse al MySQL. El backend Express tradicional no se despliega como frontend estático en Vercel sin adaptación.
- **Cookies/CORS:** define `FRONTEND_ORIGINS` con el dominio HTTPS exacto. Para front y API en sitios distintos configura `COOKIE_SAME_SITE=none` (lo que exige HTTPS y activa `Secure`); la API rechaza orígenes no permitidos. Mantén frontend y API bajo un mismo sitio cuando sea posible.
- **Administración local:** configura `ADMIN_EMAILS` en `backend/.env` con el correo de la cuenta autorizada. Separa varias direcciones con comas. La autorización se valida en el backend; eliminar una cuenta borra también sus datos financieros asociados y no se puede deshacer.
- **Base de datos:** activa `DB_SSL=true` si el proveedor exige TLS. Nunca publiques `.env`.
- **IDs públicos:** antes de ejecutar el código actualizado en una base existente, crea y valida un respaldo; luego aplica una sola vez `backend/migrations/20261214_public_record_ids.up.sql`. La migración conserva claves internas, agrega y rellena los IDs en los registros existentes, agrega descripción opcional de presupuestos y crea contadores. El archivo `down` elimina IDs y esa descripción; no lo uses si quieres conservarlos.
- **Rate limiting:** el almacén incluido es en memoria por proceso. Si se usan varias instancias, configura un almacén compartido antes de recibir tráfico público.

## Estado y límites conocidos

Los módulos financieros y las estadísticas de periodos consultan datos de la cuenta autenticada; la integración MySQL y aislamiento entre cuentas se valida con datos sintéticos usando `RUN_MYSQL_INTEGRATION=1`. Estas pruebas no sustituyen un recorrido E2E completo en navegador. El formulario público de contacto no envía datos. El aviso legal es preliminar y requiere revisión de la persona responsable. Las preferencias de tema siguen almacenadas localmente; no guardan tokens. No se ha realizado despliegue ni auditoría oficial EC0727. El esquema no guarda métodos de recepción/pago; esos campos son opcionales y no están implementados.
