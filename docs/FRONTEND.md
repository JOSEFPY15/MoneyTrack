# Frontend

## Tecnologías y arranque

React 19 compone interfaces; Vite sirve desarrollo y crea el bundle; React Router define rutas; Tailwind CSS está instalado mediante el plugin Vite; CSS propio conserva la identidad visual; Lucide React provee iconos y Recharts dibuja estadísticas.

## Organización real

- src/main.jsx monta React.
- src/App.jsx registra rutas públicas y privadas, tema y carga diferida.
- src/pages contiene inicio, contenido institucional, registro, acceso y módulos privados.
- src/components contiene Header, Navbar, Footer, PrivateLayout y ThemeToggle.
- src/context/AuthContext.jsx recupera la sesión consultando /api/auth/me.
- src/hooks/useAuth.js expone el contexto de sesión.
- src/services/api.js agrega URL base, credentials: include y mensajes de error.
- src/utils/date.js forma fecha calendario local para formularios.
- src/index.css y src/App.css definen estilos globales, tema y componentes.

## Flujo de datos

Las páginas llaman api(path, options). El cliente agrega la URL VITE_API_URL o usa http://127.0.0.1:3000 por defecto, manda cookies y convierte respuestas JSON en resultados. Los módulos privados solo se montan tras AuthGate y, de todos modos, la API revalida cada operación.

Los totales no se inventan en React: llegan de endpoints del dashboard calculados en SQL. La página Estadísticas ofrece semana, mes, año y rango personalizado.

## Validación

Pruebas Vitest en src/**/*.test.jsx cubren cliente API, sesión/rutas, filtros de estadísticas, accesos de Servicios, fechas, paginación y alertas.
