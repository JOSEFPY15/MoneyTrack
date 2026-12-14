# Instalación local

## Requisitos
Node.js 20.19+ o 22.12+, npm y MySQL compatible con las columnas descritas en BASE_DE_DATOS.md.

## Configurar
1. Instala dependencias en raíz, frontend y backend: npm install, npm install --prefix frontend, npm install --prefix backend.
2. Copia backend/.env.example a backend/.env y completa DB_HOST, DB_USER, DB_PASSWORD, DB_NAME=moneytrack, JWT_SECRET (mínimo 32 bytes), PORT y FRONTEND_ORIGINS. Genera el secreto, por ejemplo openssl rand -hex 32.
3. Copia frontend/.env.example a frontend/.env.local. VITE_API_URL puede omitirse para usar 127.0.0.1:3000.
4. Para una instalación nueva, crea la base y toma `backend/migrations/reference_schema.sql` como esquema inicial completo. Ese archivo ya incluye el estado final de las migraciones listadas, así que no vuelvas a ejecutar esas mismas migraciones. Para una base existente, no ejecutes el DDL de referencia como actualización: revisa el esquema y aplica solamente las migraciones up pendientes, en orden, una vez cada una. El repositorio no incluye un ejecutor ni tabla de control de migraciones; anota las aplicadas. No ejecutes migraciones down sobre datos que quieras conservar.
5. Para actualizar una base ya existente con IDs públicos, primero toma y valida un respaldo restaurable y detén nuevas escrituras. Aplica `backend/migrations/20261214_public_record_ids.up.sql` una sola vez antes de desplegar el backend/frontend nuevos; la versión nueva consulta las columnas que esa migración agrega. Mantén el archivo de respaldo fuera del repositorio. No uses el `down` después de empezar a compartir IDs.
6. Ejecuta npm run dev para iniciar frontend y backend juntos. Si el puerto 5173 está ocupado, Vite selecciona otro puerto disponible. También puedes arrancarlos por separado con npm run dev:frontend y npm run dev:backend.
7. Comprueba http://127.0.0.1:3000/api/health y abre el frontend. El endpoint responde OK si el servidor alcanza MySQL.

## Comprobaciones
- npm test: pruebas unitarias backend/frontend.
- RUN_MYSQL_INTEGRATION=1 npm run check: integra con moneytrack local, luego lint y build. Solo usar la instancia local de pruebas/desarrollo. La suite crea cuentas sintéticas y las elimina al finalizar.
- npm run lint y npm run build: validan estilo estático y bundle.
- npm start --prefix backend inicia backend sin recarga automática.
