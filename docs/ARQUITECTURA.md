# Arquitectura de MoneyTrack

MoneyTrack se divide en dos procesos independientes: React/Vite entrega la interfaz y Express expone la API REST. Ambos se comunican con JSON y cookie de sesión; Express accede a MySQL mediante mysql2/promise.

~~~mermaid
flowchart LR
  User[Persona usuaria] --> Browser[React + React Router]
  Browser -->|HTTP JSON + cookie HttpOnly| API[Express API]
  API --> Middleware[Helmet, CORS, límites, autenticación]
  Middleware --> Controller[Controladores]
  Controller --> Model[Modelos SQL parametrizados]
  Model --> DB[(MySQL moneytrack)]
~~~

## Responsabilidades

- frontend/src/pages: páginas públicas y módulos privados.
- frontend/src/components: cabecera, navegación, layout, tema y pie.
- frontend/src/context/AuthContext.jsx: restaura sesión al cargar la aplicación.
- frontend/src/services/api.js: solicitudes fetch, cookies incluidas y errores comunes.
- backend/src/app.js: middleware y montaje de rutas.
- backend/src/server.js: valida configuración e inicia/cierra el servidor.
- backend/src/routes: asigna métodos y URL a cada controlador.
- backend/src/controllers: valida parámetros, coordina modelos y da respuestas HTTP.
- backend/src/models: consultas parametrizadas, propiedad y transacciones de datos.
- backend/src/middleware/authenticate.js: valida JWT, sesión revocable y usuario.
- backend/src/utils/validation.js: reglas compartidas de entradas.

El proyecto no tiene una capa backend/src/services separada. La validación y coordinación están en los controladores; las consultas están en modelos. No se documenta una capa que no existe.

## Operación financiera

Los movimientos, presupuestos y metas se filtran por req.user.id que establece el middleware a partir de una sesión válida. El navegador no decide el propietario. La aportación de ahorro bloquea la meta con FOR UPDATE, inserta la aportación y actualiza el total dentro de una transacción SQL.

## Código principal

Lee también [architecture.md](architecture.md), que contiene diagramas de secuencia; [BACKEND.md](BACKEND.md) y [FRONTEND.md](FRONTEND.md).
