# API REST

Base local predeterminada: http://127.0.0.1:3000. Todas las rutas financieras requieren cookie moneytrack_session salvo que se indique. Entrada inválida suele responder 400; sin sesión, 401; registro duplicado, 409; registro no encontrado o ajeno, 404. Errores internos devuelven 500 con requestId, sin stack. DELETE exitoso devuelve 204 sin cuerpo.

## Autenticación
- POST /api/auth/register — nombre, email, password, passwordConfirm, acceptedTerms; 201 {user}, cookie de sesión. 400 validación; 409 correo duplicado.
- POST /api/auth/login — email y password; 200 {user}, cookie; 400 entrada inválida; 401 credenciales genéricas.
- POST /api/auth/logout — revoca sesión si existe, limpia cookie; 204.
- GET /api/auth/me — autenticada; 200 {user}; 401 no válida/expirada.

## Categorías y movimientos
- GET /api/transactions/categories?type=income|expense — autenticada; 200 {categories}; type opcional, 400 no válido.
- POST /api/transactions/categories — name, type, color opcional; crea categoría personalizada con ID `Cnn`.
- PUT /api/transactions/categories/:categoryId — modifica nombre/color; el tipo queda fijo y solo se permiten categorías de la cuenta.
- DELETE /api/transactions/categories/:categoryId — elimina una categoría personalizada sin movimientos ni presupuestos asociados; responde 409 si está en uso.
- GET /api/transactions — autenticada; filtros from, to (YYYY-MM-DD), type, categoryId, search, publicId, limit y offset; 200 {transactions,total}; 400 fechas/filtros/paginación inválidos.
- GET /api/transactions/:id — consulta detalle por clave interna, siempre acotada a la cuenta autenticada.
- POST /api/transactions — type, amount, categoryId, transactionDate, description opcional; 201 {transaction}; 400 validación/categoría.
- PUT /api/transactions/:id — mismos campos; 200 {transaction}; 400 validación; 404 no propio/no encontrado.
- DELETE /api/transactions/:id — 204; 400 ID inválido; 404 no propio/no encontrado.

## Presupuestos
- GET /api/budgets?month=&year= — 200 {budgets}, cada elemento incluye spent; 400 periodo inválido.
- GET también admite `publicId=Pnn`; cada presupuesto incluye `publicId` y `description` opcional.
- POST /api/budgets — categoryId, amount, month, year y description opcional; 201 {budget}; 400 validación/categoría; 409 duplicado.
- PUT /api/budgets/:id — mismos campos; 200 {budget}; conserva el ID público; 400, 404, 409.
- DELETE /api/budgets/:id — 204; 400 o 404.

## Metas
- GET /api/savings — 200 {goals}, descripción, targetAmount, currentAmount, targetDate y total contribuido.
- POST /api/savings — name, description opcional (máx. 500), targetAmount y targetDate opcional; 201 {goal}; 400 validación. Las metas llevan IDs `Ann`.
- PUT /api/savings/:id — mismos campos; 200 {goal}; 400 o 404.
- DELETE /api/savings/:id — 204; borra meta y aportaciones; 400 o 404.
- GET /api/savings/:id/contributions — 200 {contributions}; 400 ID inválido; 404 meta ajena/no encontrada.
- POST /api/savings/:id/contributions — amount y contributionDate; 201 {contribution} con ID `APnn`; 400 validación; 404 meta no propia.
- PUT /api/savings/:id/contributions/:contributionId — modifica importe/fecha y ajusta el acumulado de la meta en transacción; conserva el ID público.
- DELETE /api/savings/:id/contributions/:contributionId — revierte historial y acumulado en una transacción; 204; 400 ID inválido; 404 aportación no propia/no encontrada.

## Búsqueda autenticada de la API
- GET /api/search?q=M01 — busca por ID público; prefijos: `M` movimiento, `P` presupuesto, `A` meta, `AP` aportación y `C` categoría.
- GET /api/search?q=texto&module=transactions|budgets|savings|contributions|categories — coincidencia parcial en campos descriptivos; el módulo es opcional.
- Todas las búsquedas usan la sesión y filtran por propietario; el endpoint devuelve como máximo 50 resultados.

Cada registro existente conserva su clave interna y añade un `publicId` inmutable. La secuencia se comparte entre usuarios por módulo; se asigna en el backend dentro de una transacción. Antes de usar esta versión, aplica la migración `20261214_public_record_ids.up.sql` a la base correspondiente con respaldo previo.

## Dashboard y perfil
- GET /api/dashboard/summary — 200 {summary}; totales de transacciones, balance, meses actual/anterior, ahorros y conteo.
- GET /api/dashboard/charts?period=week|month|year — 200 {charts}; period omitido conserva rango por defecto de seis meses.
- GET /api/dashboard/charts?period=custom&from=YYYY-MM-DD&to=YYYY-MM-DD — 200 {charts}; 400 rango inválido o mayor a diez años. Devuelve series monthly, balance, categorías y metas.
- GET /api/dashboard/recent — 200 {transactions} con ocho últimos movimientos propios.
- GET /api/users/profile — 200 {user}; autenticada.
- PUT /api/users/profile — name, email y opcional currentPassword, newPassword, passwordConfirm; 200 {user}; 400 validación, 401 contraseña actual incorrecta, 409 correo duplicado.

GET /api/health verifica SELECT 1 en MySQL; GET /api/docs lista grupos de rutas. La respuesta completa vive en controladores y se debe contrastar con estos archivos al cambiar la API.
