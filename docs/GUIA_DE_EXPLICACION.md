# Guía para explicar MoneyTrack

## A. Arquitectura general
React construye la interfaz y Vite la entrega. React Router cambia entre páginas. El cliente fetch llama a una API REST hecha con Express. Express ejecuta controladores y modelos que consultan MySQL con mysql2/promise. La cookie de sesión viaja en solicitudes, pero JavaScript no puede leerla.

## B. Flujo real al registrar un gasto
1. La persona abre Movimientos y selecciona Gasto.
2. React conserva importe, categoría, fecha y descripción en el estado del formulario.
3. Al guardar, frontend/src/pages/Transactions.jsx llama al cliente frontend/src/services/api.js con POST /api/transactions y cookies incluidas.
4. Express recibe la solicitud en backend/src/app.js y la ruta backend/src/routes/transactionRoutes.js dirige al controlador.
5. authenticate verifica JWT y sesión activa, y establece req.user.id.
6. transactionController valida tipo, monto, fecha y categoría.
7. models/transactions.js confirma que la categoría sea visible y corresponda a gasto; usa una consulta parametrizada INSERT.
8. MySQL persiste user_id, category_id, tipo, importe, descripción y fecha.
9. El backend responde 201 con el movimiento creado.
10. React actualiza el listado. Dashboard y gráficas vuelven a consultar agregados calculados desde SQL.

## C. Archivos para ubicar
- frontend/src/App.jsx: mapa de rutas públicas/privadas y protección visual.
- frontend/src/pages/Transactions.jsx: formulario e historial.
- frontend/src/pages/Dashboard.jsx: tarjetas, actividad y movimientos recientes.
- frontend/src/pages/Statistics.jsx: filtros y visualización Recharts.
- frontend/src/pages/Budgets.jsx: límites y alertas.
- frontend/src/pages/Savings.jsx: metas y aportaciones.
- frontend/src/services/api.js: cliente HTTP.
- backend/src/app.js: middleware, errores y rutas.
- backend/src/controllers/transactionController.js: respuesta de movimientos.
- backend/src/models/transactions.js: SQL de movimientos.
- backend/src/models/dashboard.js: sumas y series.
- backend/src/models/savings.js: metas y transacciones de aportación.
- backend/src/middleware/authenticate.js: cookie, JWT y propiedad.
- backend/src/config/database.js: pool de MySQL.
- backend/migrations: cambios aditivos versionados.

## D. Tecnologías y motivos
- React: divide la interfaz en componentes y estado.
- Vite: servidor de desarrollo y compilación rápida.
- React Router: rutas públicas y privadas.
- Tailwind/CSS: estilos reutilizables y responsive.
- Recharts: gráficas declarativas a partir de respuesta API.
- Node.js: runtime JavaScript del backend.
- Express: rutas y middleware HTTP.
- MySQL: persistencia relacional.
- mysql2/promise: API asíncrona de consultas parametrizadas.
- bcrypt: hash lento de contraseña.
- JWT y cookie HttpOnly: sesión firmada que JavaScript no lee.
- Helmet, CORS y express-rate-limit: cabeceras, origen y límites de frecuencia.

## E. Preguntas de evaluación (respuestas según el código actual)

1. ¿Por qué usar React? Para separar pantallas y componentes y actualizar la interfaz con estado.
2. ¿Qué es Vite? La herramienta que ejecuta el frontend en desarrollo y genera el build.
3. ¿Qué es una API REST? Una interfaz HTTP organizada por recursos y métodos como GET, POST, PUT y DELETE.
4. ¿Qué hace Express? Monta rutas y middleware para procesar solicitudes HTTP.
5. ¿Cómo se conecta Node con MySQL? mysql2/promise crea un pool en config/database.js.
6. ¿Qué es una clave primaria? Un identificador único de fila, por ejemplo users.id.
7. ¿Qué es una clave foránea? Una restricción que relaciona filas, como transactions.user_id con users.id.
8. ¿Qué es una consulta parametrizada? SQL con marcadores ? y valores separados para evitar inyectar entrada como SQL.
9. ¿Cómo se protege una contraseña? bcrypt genera un hash; la contraseña en texto no se guarda.
10. ¿Qué es JWT? Un token firmado con claims y vencimiento que demuestra una sesión válida.
11. ¿Por qué la cookie es HttpOnly? Para impedir que JavaScript lea el token de sesión.
12. ¿Cómo se cierra sesión? Se revoca el hash de sesión en auth_sessions y se limpia la cookie.
13. ¿Cómo se protege una ruta? El middleware valida JWT y sesión activa antes del controlador.
14. ¿De dónde sale el ID de usuario? Del claim sub del JWT verificado, nunca de un user_id confiado del formulario.
15. ¿Cómo se registra un gasto? Formulario React, POST, middleware, validación, modelo e INSERT en MySQL.
16. ¿Cómo se calcula saldo? SUMA de ingresos menos SUMA de gastos en transacciones propias.
17. ¿El ahorro cuenta como gasto? No; las aportaciones alimentan metas, separadas del saldo de movimientos.
18. ¿Cómo se calcula un presupuesto usado? SUMA de gastos en la misma categoría y mes del usuario.
19. ¿Cómo funciona la alerta de presupuesto? La interfaz indica proximidad desde 80% y exceso desde 100%.
20. ¿Cómo se actualiza el progreso de ahorro? Una aportación se inserta y suma a current_amount dentro de transacción.
21. ¿Por qué usar transacciones SQL en aportaciones? Para guardar el historial y total juntos o revertir ambos ante error.
22. ¿Cómo se actualizan las gráficas? La vista pide al backend agregados calculados con datos de MySQL.
23. ¿Qué filtros ofrece Estadísticas? Semana, mes, año y rango personalizado.
24. ¿Qué protege contra SQL injection? Consultas con parámetros, validación de entrada y no concatenar valores del usuario.
25. ¿Cómo se aísla cada cuenta? Cada consulta financiera recibe req.user.id y filtra por propietario.
26. ¿Qué ocurre si otro usuario cambia el ID de una URL? El modelo también compara user_id; el recurso responde como no encontrado.
27. ¿Qué es CORS? Una regla del navegador sobre qué orígenes pueden llamar con credenciales.
28. ¿Qué aporta Helmet? Cabeceras HTTP de seguridad y CSP en producción.
29. ¿Qué aporta rate limiting? Limita intentos de autenticación y solicitudes generales por ventana.
30. ¿Qué pasa si el rango de fecha está invertido? El controlador responde 400 y no ejecuta el agregado.
31. ¿Qué ocurre sin movimientos? Las gráficas muestran un estado vacío explicativo.
32. ¿Qué datos conserva MySQL de aportaciones? Meta, cantidad y fecha; no método bancario.
33. ¿Las categorías se crean desde la app? La aplicación usa categorías predeterminadas y permite consultar; no implementa CRUD de categorías personalizadas.
34. ¿Hay capa de servicios backend? No; controladores llaman a modelos directamente.
35. ¿MoneyTrack ya tiene certificación EC0727? No. El código y esta guía apoyan la explicación; una evaluación oficial es independiente.
36. ¿Cómo se revierte una aportación? Un DELETE autenticado bloquea la meta propia, elimina el registro y resta del acumulado en la misma transacción; ante error se revierte.
