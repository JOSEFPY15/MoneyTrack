# MoneyTrack Fases 5 y 6 — Plan de implementación

> Ejecutar tareas en orden y validar cada una antes de continuar.

**Objetivo:** cerrar las brechas funcionales de estadísticas y metas, y documentar MoneyTrack para que pueda explicarse durante la evaluación EC0727.

**Arquitectura:** conservar React/Vite y Express/MySQL. Las páginas consumen la API existente; filtros y agregados se calculan en backend bajo el usuario autenticado. La documentación refleja rutas, migraciones y columnas reales.

**Tecnologías:** React, React Router, Recharts, Express, mysql2/promise, MySQL, bcrypt, JWT en cookie HttpOnly, node:test y Vitest.

**Especificación:** texto proporcionado para “MoneyTrack — Fase 5 y Fase 6”.

## Restricciones

- Conservar la identidad MoneyTrack y funcionalidades existentes.
- No exponer credenciales ni modificar datos reales ajenos a pruebas de integración.
- No inventar campos, endpoints ni comportamientos.
- Los cambios al esquema deben ser aditivos, reversibles y documentados.
- Mantener autorización mediante usuario autenticado, validación de servidor y SQL parametrizado.

## Enfoque

Mantener la arquitectura existente y completar sus brechas: extender estadísticas con filtros y métricas reales; añadir descripción nullable a metas con migración reversible; enlazar la página Servicios a módulos ya existentes; y crear documentación didáctica basada en implementación.

## Tareas

1. **Confirmar brechas y esquema:** inspeccionar rutas, controladores, modelos, formularios, pruebas y migraciones. Documentar que métodos de pago/recepción no están en el esquema y distinguir funciones existentes de faltantes.
2. **Estadísticas:** extender `backend/src/models/dashboard.js` y `backend/src/controllers/dashboardController.js` con periodos semana/mes/año y fechas personalizadas, series temporales, balance acumulado, gasto por categoría y progreso de ahorro, siempre acotados por usuario. Añadir filtros, estados vacíos y errores en `frontend/src/pages/Statistics.jsx`. Probar validación, agregados y aislamiento.
3. **Metas y Servicios:** añadir `description` nullable a `savings_goals` con migración up/down; validar, persistir y editarla. Añadir historial visible y reversión individual de aportación dentro de transacción. En `Services.jsx`, enlazar cada tarjeta al módulo privado con sesión y a registro/inicio de sesión sin sesión, sin exponer datos privados ni duplicar módulos. Añadir pruebas.
4. **Documentación:** crear `ARQUITECTURA.md`, `FRONTEND.md`, `BACKEND.md`, `BASE_DE_DATOS.md`, `AUTENTICACION.md`, `MODULO_INGRESOS_GASTOS.md`, `MODULO_PRESUPUESTOS.md`, `MODULO_AHORROS.md`, `ESTADISTICAS.md`, `RUTAS_API.md`, `GUIA_DE_INSTALACION.md` y `GUIA_DE_EXPLICACION.md`. Incluir ER real, rutas existentes, flujo real de gasto, estructura, tecnologías y 30 preguntas/respuestas. Actualizar README y conectar con documentación existente.
5. **Comentarios y validación:** comentar límites de confianza, autorización, transacciones y cálculos donde ayude. Ejecutar pruebas backend/frontend, integración MySQL si está disponible, lint y build. Informar limitaciones sin declarar certificación oficial.

## Riesgos y límites conocidos

- El esquema actual no tiene método de pago/recepción ni descripción de meta; la descripción se añadirá nullable, métodos siguen opcionales/no almacenados.
- Aportaciones actualizan metas pero no se registran como gasto ni reducen saldo disponible, para evitar doble conteo.
- No hay destinatario confirmado para correo de contacto.
- Pruebas API no equivalen a E2E de navegador ni certificación EC0727.
