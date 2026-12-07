# Presupuestos

frontend/src/pages/Budgets.jsx administra presupuesto por categoría y mes/año. backend/src/controllers/budgetController.js valida identificador, importe, mes y año; backend/src/models/budgets.js valida categoría de gasto, evita duplicado y guarda con SQL parametrizado.

GET /api/budgets calcula spent al sumar movimientos tipo expense del usuario, categoría y periodo. La interfaz muestra límite, gasto, disponible, porcentaje y avisos al 80% y 100%. Crear, editar y borrar usan POST, PUT y DELETE. Un índice único de usuario/categoría/mes/año complementa la comprobación del modelo.
