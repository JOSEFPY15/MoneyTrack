# Auditoría integral de MoneyTrack — cuatro fases

**Fecha:** 23 de noviembre de 2026  
**Alcance:** inspección del código actual, pruebas automatizadas, consulta de estructura y datos agregados de la base local `moneytrack`, comprobaciones HTTP y revisión visual local en navegador. No se desplegó ni se accedió a servicios externos.

## A. Estado inicial

Las fases 3 y 4 ya habían dejado una aplicación full stack funcional: autenticación con sesiones revocables, CRUD financiero, consultas SQL por usuario, documentación, migraciones, pruebas de backend y carga diferida de páginas. Esta auditoría integral encontró omisiones que no aparecían en la prueba de integración: el menú móvil público no recibía su estado y fallaba al abrirse; los términos decían que el registro no estaba habilitado; Tailwind figuraba como dependencia raíz pero no estaba conectado a Vite; el color de texto global, fondo suave y fuente no coincidían exactamente con la identidad solicitada; y en modo oscuro el título legal tenía contraste insuficiente. Se corrigieron y volvieron a validar.

El contenido de clientes/aliados, testimonios, contacto y textos legales continúa siendo conceptual o preliminar; no se inventaron empresas, testimonios, datos de contacto ni una entidad responsable. La primera lectura del aviso de privacidad negaba el tratamiento de datos financieros pese a que la versión de desarrollo sí los guarda; ese texto se corrigió para describir los datos y advertir que no se introduzcan datos reales hasta completar las políticas. La aplicación privada dispone de pruebas API con MySQL, pero no existe un recorrido E2E de navegador de registro/operaciones financieras; crear cuenta desde el navegador requeriría aceptar términos. La inspección de escritorio con el navegador disponible no representó de forma fiable el ancho solicitado.

## B. Matriz de cumplimiento

Estados: COMPLETADO, INCOMPLETO, NO IMPLEMENTADO, FALLIDO y NO VERIFICABLE. Un estado COMPLETADO requiere evidencia de código y comprobación apropiada; existencia visual por sí sola no basta.

| Fase | Requisito | Estado | Evidencia | Acción necesaria |
|---|---|---|---|---|
| 1 | React y React DOM | COMPLETADO | `frontend/package.json`; render en `/` comprobado en navegador | — |
| 1 | Vite y build | COMPLETADO | `frontend/vite.config.js`; `npm run build` pasó | — |
| 1 | Tailwind CSS configurado | COMPLETADO | `frontend/vite.config.js`, `frontend/src/index.css`; compilación tras conectar plugin | — |
| 1 | React Router DOM | COMPLETADO | `frontend/src/App.jsx`; portada, contacto y aviso legal cargados por URL | — |
| 1 | Lucide React y Recharts | COMPLETADO | Dependencias y uso en módulos financieros; build pasó | — |
| 1 | Carpetas organizadas y componentes compartidos | COMPLETADO | `frontend/src/components`, `context`, `hooks`, `pages`, `services`; `backend/src/{routes,controllers,models,middleware,config,utils}` | — |
| 1 | Estilos, colores e identidad tipográfica | COMPLETADO | `frontend/src/index.css`, `frontend/src/App.css`; corregidos Montserrat, `#0F172A` y `#F1F5F9` | — |
| 1 | Navegación y tema claro/oscuro | COMPLETADO | `frontend/src/App.jsx`, `Header.jsx`, `ThemeToggle.jsx`; apertura de menú móvil y persistencia visual al navegar comprobadas | — |
| 1 | Node.js y Express | COMPLETADO | `backend/package.json`, `backend/src/server.js`; servidor local arrancó | — |
| 1 | API REST, rutas y controladores | COMPLETADO | `backend/src/app.js`, `backend/src/routes/*`, `backend/src/controllers/*`; cobertura de endpoints en integración | — |
| 1 | Capa de servicios backend separada | INCOMPLETO | No hay `backend/src/services`; controladores coordinan validación y modelos | Separar reglas de negocio y orquestación en una capa de servicios si el proyecto continúa creciendo; no se introdujo una capa vacía que solo reenvíe llamadas. |
| 1 | Variables de entorno y configuración MySQL | COMPLETADO | `backend/.env.example`, `frontend/.env.example`, `backend/src/config/database.js`; conexión local validada | Completar valores reales al desplegar. |
| 1 | Base y seis tablas solicitadas | COMPLETADO | Inspección previa de `information_schema`, `docs/database.md`; integración CRUD local | — |
| 1 | Relaciones, PK/FK e integridad referencial | COMPLETADO | `docs/database.md`; esquema InnoDB inspeccionado; aportaciones enlazadas a meta | — |
| 1 | Endpoint de salud | COMPLETADO | `GET /api/health` consulta `SELECT 1`; comprobado localmente durante la auditoría | — |
| 1 | Manejo central de errores | COMPLETADO | Middleware final de `backend/src/app.js`; prueba de JSON inválido confirmó 400 genérico | — |
| 2 | Inicio / portada | COMPLETADO | `frontend/src/pages/Home.jsx`; ruta `/` comprobada | — |
| 2 | Sobre nosotros | COMPLETADO | `frontend/src/pages/About.jsx`; texto institucional propio | — |
| 2 | Misión y visión | COMPLETADO | `frontend/src/pages/Mission.jsx` | — |
| 2 | Servicios y productos | COMPLETADO | `frontend/src/pages/Services.jsx` describe herramientas que están disponibles en el espacio privado | — |
| 2 | Clientes y aliados | INCOMPLETO | `frontend/src/pages/Clients.jsx` explica que la red está en construcción | Incorporar aliados reales y autorización cuando existan; no inventar logos o nombres. |
| 2 | Galería y portafolio | COMPLETADO | `frontend/src/pages/Gallery.jsx`; cada vista y las cifras están señaladas como demostrativas | — |
| 2 | Testimonios y casos de éxito | INCOMPLETO | `frontend/src/pages/Testimonials.jsx` muestra reserva explícita para testimonios futuros | Añadir solo testimonios verificables con consentimiento. |
| 2 | Formulario de contacto | INCOMPLETO | `frontend/src/pages/Contact.jsx`; validación nativa/local probada en navegador; informa que no envía datos | Para envío real hace falta definir un destinatario y canal de atención; conectar servicio al contar con esos datos y actualizar aviso de privacidad. |
| 2 | Redes sociales y enlaces externos | INCOMPLETO | `frontend/src/components/Footer.jsx` señala que perfiles oficiales están pendientes; no hay URLs inventadas | Añadir perfiles oficiales cuando el titular los defina. |
| 2 | Aviso de privacidad y términos | INCOMPLETO | `frontend/src/pages/Legal.jsx`; rutas `/privacy` y `/terms` renderizan; aviso describe tratamiento de desarrollo y ambos textos advierten que son preliminares | Revisión legal y datos del responsable, jurisdicción, conservación, soporte y derechos antes de operar públicamente. |
| 2 | Header, navegación, Footer y rutas internas | COMPLETADO | `App.jsx`, `Header.jsx`, `Navbar.jsx`, `Footer.jsx`; enlaces renderizados y navegación móvil comprobada | — |
| 2 | Validaciones de formularios públicos | COMPLETADO | `Contact.jsx`; envío vacío detuvo la acción y presentó mensaje accesible en navegador | El contacto sigue sin transmitir/almacenar mensajes. |
| 2 | Ausencia de información ficticia presentada como real | COMPLETADO | `Home.jsx`, `Gallery.jsx`, `Testimonials.jsx`, `Clients.jsx` marcan cifras o estados como ilustrativos/pendientes | Mantener esta rotulación al añadir contenido. |
| 2 | Botones y enlaces con destino/acción | INCOMPLETO | Navegación y controles inspeccionados; menú móvil corregido; redes no tienen enlaces y contacto no envía | Definir enlaces sociales y canal real de contacto. |
| 2 | Responsive móvil | INCOMPLETO | Vista local a 390 px: cabecera, formulario, menú y navegación comprobados; CSS tiene breakpoints 760/600/520 px | Revisión completa de todas las vistas financieras y tablet en navegador visual. |
| 2 | Responsive escritorio | NO VERIFICABLE | El navegador mostró navegación de escritorio al cambiar a 1280 px, pero la captura conservó un área estrecha y recortada | Repetir con viewport de escritorio confiable y revisar todas las páginas. |
| 2 | Tema claro/oscuro y persistencia al navegar | COMPLETADO | `App.jsx`, variables de `index.css`; el tema oscuro siguió activo al abrir aviso legal | Contrastar todas las pantallas y estados. |
| 2 | Logotipo aprobado integrado y optimizado | COMPLETADO | `frontend/src/assets/moneytrack-logo-optimized.png` se comparó visualmente con la referencia; Header y Footer lo usan; dimensión reducida a 768×512 y peso de 966 KB a 292 KB | Conservar el PNG original como fuente de referencia. |
| 2 | Footer incluye crédito solicitado | COMPLETADO | `frontend/src/components/Footer.jsx`; texto “Creada por Josef Alexander Sanchez Martinez” visible en la página | — |
| 3 | Registro, validación de nombre/correo/contraseña/confirmación/términos | COMPLETADO | `Register.jsx`, `backend/src/utils/validation.js`; pruebas de validación e integración | El navegador no envió registro para evitar aceptar términos legales durante la prueba. |
| 3 | Correo duplicado, bcrypt y persistencia | COMPLETADO | `authController.js`, `users.js`; integración comprueba duplicado y cuenta persistida | — |
| 3 | Login, JWT, cookie HttpOnly/Secure/SameSite y logout | COMPLETADO | `authController.js`, `authenticate.js`, `sessions.js`; pruebas de cookie, revocación, login y logout | — |
| 3 | Protección de rutas, recuperación, expiración y cierre de sesión | COMPLETADO | `AuthContext.jsx`, `App.jsx`, `authenticate.js`; `App.test.jsx` comprueba restauración, redirección sin sesión y logout; `authorization.test.js` rechaza JWT expirado; integración confirma revocación en `/api/auth/me` | — |
| 3 | Dashboard con balance, ingresos/gastos mensuales, ahorros, movimientos y gráficas reales | COMPLETADO | `Dashboard.jsx`, `models/dashboard.js`; integración cubre summary, charts y datos sintéticos | — |
| 3 | No presentar demostraciones como datos reales | COMPLETADO | Home y galería incluyen leyendas “datos de ejemplo/ilustrativa”; dashboard obtiene API | — |
| 3 | Ingresos/gastos: crear, listar, editar y eliminar | COMPLETADO | `Transactions.jsx`, `transactionController.js`; CRUD API de integración con dos usuarios | — |
| 3 | Movimientos: fecha, categoría, texto, descripción e historial paginado | COMPLETADO | `Transactions.jsx`; `models/transactions.js` filtra, cuenta y pagina por usuario; `Transactions.test.jsx` avanza a página 2; integración filtra por fecha, categoría, texto y tipo | — |
| 3 | Categorías predeterminadas y asignación | COMPLETADO | Migración `20261123_default_categories`; endpoint de categorías; integración devuelve categorías y crea movimiento | — |
| 3 | Evitar duplicados de categorías personalizadas | COMPLETADO | La API valida unicidad por propietario y tipo al crear o modificar categorías | La interfaz principal mantiene la búsqueda en Movimientos y no agrega una opción de Catálogo. |
| 3 | Presupuestos: CRUD, categoría, periodo, gasto real, restante y progreso | COMPLETADO | `Budgets.jsx`, `models/budgets.js`; integración prueba alta, duplicado, edición, eliminación y acceso ajeno | — |
| 3 | Alertas de presupuesto | COMPLETADO | `Budgets.jsx` muestra “Cerca del límite” desde 80 % y “Límite superado” desde 100 % con `role=status`; `Budgets.test.jsx` comprueba ambos umbrales | — |
| 3 | Metas: CRUD, progreso, restante y aportaciones | COMPLETADO | `Savings.jsx`, `models/savings.js`; integración comprueba metas, aportaciones y aislamiento | — |
| 3 | Aportaciones en `savings_contributions` y transacción SQL | COMPLETADO | `models/savings.js`; integración verifica creación/actualización de aportación y saldo agregado | — |
| 3 | Estadísticas e historial completo con filtros y comparaciones | COMPLETADO | `Statistics.jsx` compara mes actual con anterior; `models/dashboard.js` agrupa ambos periodos; integración compara importes sintéticos de ambos meses; historial pagina todas las filas filtradas | — |
| 3 | Perfil: leer/editar nombre y correo; cambiar contraseña | COMPLETADO | `Settings.jsx`, `userController.js`; integración valida perfil, password change y rotación de sesión | — |
| 3 | Preferencia de tema | COMPLETADO | `App.jsx` persiste tema en `localStorage`; navegación verificada visualmente | — |
| 3 | Aislamiento usuario a usuario en lecturas y cambios | COMPLETADO | Models filtran por `user_id`; `authorization.test.js` e integración intentan acceso cruzado para movimientos, presupuestos y metas | — |
| 4 | bcrypt, JWT, cookies, Helmet, CORS, rate limit y errores genéricos | COMPLETADO | `authController.js`, `authenticate.js`, `app.js`; pruebas API/auth y servidor | El almacenamiento del rate limiter es local en memoria por proceso. |
| 4 | SQL parametrizado, validación, XSS y CSRF/CORS | COMPLETADO | Modelos usan `pool.execute`; `utils/validation.js`; React escapa texto por defecto; SameSite y lista de orígenes; prueba CORS | Revisión de seguridad profunda externa no ejecutada. |
| 4 | Secretos y `.env` | COMPLETADO | `.gitignore`, archivos `.env.example`; `backend/.env` local ignorado y con permisos restringidos | Inyectar secretos propios del proveedor al desplegar; no usar el secreto local. |
| 4 | Lazy loading, dependencias y build | COMPLETADO | `App.jsx` carga páginas con `lazy`; build genera chunks por módulo; lint pasa; auditorías npm: 0 vulnerabilidades | Optimizar PNG de logo (~989 KB). |
| 4 | Optimización de consultas y tipos monetarios | COMPLETADO | `DECIMAL(12,2)`, `pool.execute`, migraciones de índices; agregados comprobados en integración | Medir con datos de producción antes de escalar. |
| 4 | Accesibilidad: etiquetas, teclado, focus, contraste, headings y alt | INCOMPLETO | Formularios etiquetados, foco visible CSS, skip link, botones con nombre, corrección de contraste legal en tema oscuro | Auditoría WCAG automatizada/manual de todas las rutas, gráficas, tablas, diálogo/modal y contraste. |
| 4 | Pruebas frontend y backend | INCOMPLETO | `RUN_MYSQL_INTEGRATION=1 npm run check`: 20 pruebas backend + 12 Vitest frontend, lint/build; pruebas de rutas, registro, sesión, cliente API, fecha local, alertas e historial; integración de CRUD/permisos/filtros/cálculos | Añadir E2E de formularios financieros de navegador y auditoría visual automatizada de todas las rutas. |
| 4 | README, `.env.example`, arquitectura, DB, API y evidencias | COMPLETADO | `README.md`, `docs/architecture.md`, `docs/database.md`, `docs/evidence/README.md`, ejemplos de entorno | Agregar artefactos de evidencia reales (capturas y diagramas exportados) conforme se generen. |
| 4 | Hosting frontend, API Node y MySQL | INCOMPLETO | `frontend/vercel.json` configura fallback SPA; `README.md` documenta servicio Node separado para Express/MySQL; sin despliegue | Configurar dominios, DB TLS, secretos y almacén de rate-limit en el proveedor elegido; validar staging. |
| 4 | Despliegue y cumplimiento oficial EC0727 | NO VERIFICABLE | No se desplegó; documentos aclaran que no certifican estándar | Ejecutar staging y contrastar el expediente con criterios oficiales del estándar antes de declarar cumplimiento. |

## C. Omisiones y correcciones realizadas en esta auditoría

- Conecté estado, callback de apertura/cierre y cierre tras navegar del menú público en `frontend/src/App.jsx`.
- Corregí en `frontend/src/pages/Legal.jsx` la afirmación contradictoria de que registro/login no existen; el documento sigue marcado como preliminar.
- Corregí el aviso de privacidad para explicar los datos que realmente guarda la versión de desarrollo, sus finalidades, el uso de MySQL configurado y la falta de calendario/procedimiento de eliminación; advierte que no se ingrese información real hasta completar la revisión.
- Añadí paginación con total en la API e historial, comparación mensual en estadísticas y cobertura MySQL para filtros, gasto de presupuesto, aportaciones y gráficas.
- Añadí mensajes accesibles para presupuestos cerca del límite y superados; probé los umbrales de 80 % y 100 % en la interfaz.
- Corregí el desfase UTC/local de los valores iniciales de fecha y amplié las pruebas para restaurar sesión, proteger rutas, cerrar sesión y rechazar JWT expirados.
- Moví Tailwind a dependencias del frontend y activé `@tailwindcss/vite` e import CSS en `frontend/vite.config.js` y `frontend/src/index.css`.
- Ajusté tipografía a Montserrat y los tokens de tinta/fondo hielo a `#0F172A` y `#F1F5F9`.
- Corregí contraste de h1 de páginas de contenido en tema oscuro en `frontend/src/App.css`.
- Optimicé el logo aprobado a una copia de 768×512 (~292 KB) y mantuve intacto el PNG original (~966 KB).
- Actualicé el texto público de Servicios para que ya no describa los módulos como trabajo futuro.
- Añadí `docs/auditoria-integral.md` como matriz persistente de evidencia y pendientes.

## D. Base de datos

La estructura se inspeccionó mediante `information_schema`, sin consultar movimientos personales. Tablas originales InnoDB: `users`, `categories`, `transactions`, `budgets`, `savings_goals`, `savings_contributions`; relaciones y tipos monetarios `DECIMAL(12,2)` documentados en `docs/database.md`. Las migraciones de sesiones, categorías predeterminadas e índices ya estaban aplicadas en la base **local**. La prueba de integración creó y retiró solo cuentas sintéticas `@moneytrack-test.invalid`; consulta agregada final: 0 cuentas y 0 sesiones de prueba restantes. No se borraron datos financieros.

## E. Seguridad

Se comprobaron hashes bcrypt, JWT firmados con expiración, cookie HttpOnly con `Secure` en producción y SameSite configurable, hashes de identificadores de sesión revocables, autorización por usuario en SQL, validación de entrada, CORS de origen exacto, Helmet, límite de JSON, rate limiting y errores genéricos. Riesgos/ajustes pendientes: rate limiter en memoria para una sola instancia; hace falta almacén compartido para escalado horizontal. No se ejecutó pentest externo.

## F. Pruebas y resultados reales

Ejecución final con `RUN_MYSQL_INTEGRATION=1 npm run check` después de las correcciones de UI, paginación, estadísticas y fechas:

- Backend: 20 pasaron, 0 fallaron; incluye integración MySQL con dos cuentas sintéticas y datos financieros generados por prueba.
- Frontend: 12 Vitest pasaron, 0 fallaron (cliente API, paginación de historial, rutas protegidas, registro, restauración/cierre de sesión, fecha local y alertas de presupuesto).
- Oxlint: pasó sin hallazgos.
- Vite build de producción: pasó y generó chunks diferidos para páginas; chunk principal ~270 KB, chunk de gráfica ~419 KB gzip 118 KB.
- `npm audit` root, frontend y backend: 0 vulnerabilidades.
- Navegador local: portada, menú móvil, ruta de contacto, validación del formulario vacío, aviso legal y persistencia visual del modo oscuro; 390 px. Escritorio/tablet y módulos privados no se pudieron verificar visualmente de forma confiable.
- El logo optimizado pesa ~300 KB en el build; el PNG fuente original se conserva sin modificar.

## G. Inventario de archivos modificados y añadidos

En esta auditoría:

- Modificados: `backend/src/controllers/transactionController.js`, `backend/src/models/transactions.js`, `backend/src/models/dashboard.js`, `backend/test/authorization.test.js`, `backend/test/database.integration.test.js`, `frontend/package.json`, `frontend/package-lock.json`, `package.json`, `package-lock.json`, `frontend/vite.config.js`, `frontend/src/index.css`, `frontend/src/App.jsx`, `frontend/src/App.css`, `frontend/src/components/Header.jsx`, `frontend/src/components/Footer.jsx`, `frontend/src/components/Navbar.jsx`, `frontend/src/pages/Legal.jsx`, `frontend/src/pages/Services.jsx`, `frontend/src/pages/Transactions.jsx`, `frontend/src/pages/Statistics.jsx`, `frontend/src/pages/Budgets.jsx`, `frontend/src/pages/Savings.jsx`, `README.md`.
- Añadidos: `frontend/src/assets/moneytrack-logo-optimized.png`, `frontend/src/utils/date.js`, `frontend/src/utils/date.test.js`, `frontend/src/pages/Transactions.test.jsx`, `frontend/src/pages/Budgets.test.jsx`, `frontend/src/App.test.jsx`, `frontend/vercel.json`, `docs/auditoria-integral.md`.
- Eliminados: ninguno.

**Límite del inventario:** el directorio no es un repositorio Git (`git rev-parse --is-inside-work-tree` no encuentra `.git`), así que no hay historial fiable para separar qué archivos de las fases anteriores fueron creados, modificados o eliminados. La lista anterior es exacta para los cambios de esta auditoría; en esta auditoría no se eliminó ningún archivo. No atribuyo cambios anteriores sin evidencia de historial.

## H. Pendientes priorizados

**Alta:** revisión legal y datos del responsable antes de servicio público; configurar secretos, dominios/CORS/cookies, MySQL TLS y almacén compartido de rate limit para escalado.  
**Media:** implementar envío real de contacto con destinatario definido; reemplazar contenido conceptual de aliados/testimonios con contenido autorizado; completar pruebas E2E financieras y revisión responsive visual completa.  
**Baja:** evaluar capa backend de servicios al ampliar lógica de negocio; producir capturas/diagramas de evidencia académica y revisar contraste WCAG total.

## Revisión de implementación — 14 de diciembre de 2026

Se añadieron identificadores públicos por módulo, búsqueda autenticada por propietario (en Movimientos por ID o descripción) y operaciones CRUD para categorías y aportaciones. La aplicación no ofrece una pantalla independiente de buscador universal. También se documentó una migración aditiva que conserva los IDs internos y relaciones existentes, asigna identificadores a registros previos y prepara contadores separados. Los presupuestos ahora admiten una descripción opcional para facilitar su búsqueda.

**Verificaciones ejecutadas:** frontend: 19 pruebas aprobadas; lint aprobado; compilación aprobada. Sintaxis de los archivos JavaScript del backend y `git diff --check` aprobados. En las pruebas del backend, los tests unitarios y de autorización que no requieren servidor local pasaron; cuatro pruebas HTTP no pudieron arrancar porque el entorno rechazó la apertura de `127.0.0.1` (`EPERM`). La solicitud de acceso para repetirlas expiró, por lo que no se afirma que esas cuatro pruebas hayan pasado. Una prueba de integración MySQL quedó omitida.

**Pendiente antes de usar esta versión contra datos reales:** no se pudo validar ni aplicar la migración: el acceso a MySQL local fue rechazado por credenciales y no se realizó ningún cambio a la base local o alojada. Se requiere respaldo verificable y aplicar primero `backend/migrations/20261214_public_record_ids.up.sql`, antes de ejecutar el nuevo backend. No se desplegó la aplicación.

### Seguimiento de autenticación y esquema local

El 14 de diciembre se reprodujo el recorrido del formulario y se encontró que el login podía completarse, pero el dashboard mostraba un error 500: el backend consultaba `public_id` antes de que existieran las columnas. La primera aplicación de la migración detectó `last_value` como identificador SQL reservado; se escapó como `` `last_value` `` en el SQL, el asignador y el esquema de referencia. Se generó un respaldo local privado, se aplicó la migración a `moneytrack`, y se ejecutó con éxito la integración real de MySQL que incluye registro, login válido y lectura de `/auth/me`.

También se corrigió una expectativa incoherente en la prueba de integración: esta creaba un movimiento para el segundo usuario y luego esperaba que no tuviera movimientos. Ahora elimina explícitamente ese movimiento de prueba antes de verificar el aislamiento.

**Verificación final:** frontend 21/21 pruebas; backend 28/28 pruebas, incluida la integración MySQL; lint, compilación y `git diff --check` aprobados. La base local está migrada; no se desplegó ni modificó Railway.

## I. Estado final

**LISTO CON OBSERVACIONES.** La aplicación funciona localmente y pasó las verificaciones automatizadas indicadas. No se clasifica como “lista para presentación académica” ni como “preparada técnicamente para producción” en sentido final: falta validación visual completa, varios contenidos públicos requieren definición del titular, revisión legal, y configuración de infraestructura real. No se realizó despliegue ni se declara certificación oficial EC0727.
