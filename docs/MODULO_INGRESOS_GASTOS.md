# Ingresos, gastos e historial

El formulario unificado está en frontend/src/pages/Transactions.jsx. Permite seleccionar ingreso o gasto, importe, categoría compatible, fecha y descripción. Métodos de recepción/pago son opcionales en el requerimiento, pero no se almacenan porque transactions no tiene esa columna.

El cliente consulta GET /api/transactions/categories?type=income|expense y envía POST /api/transactions. El controlador valida tipo, decimal positivo de hasta dos centavos, categoría, fecha y texto. El modelo comprueba que la categoría sea global o del usuario y del tipo correcto, y ejecuta INSERT parametrizado con user_id autenticado.

El historial comparte el módulo, pide GET /api/transactions con from, to, type, categoryId, search, limit y offset. Responde lista paginada y total. PUT y DELETE aplican id y user_id en SQL. La pantalla permite editar, borrar, filtrar y paginar.

Dashboard resume ingresos/gastos mediante SUM(CASE...), y el saldo disponible es ingresos totales menos gastos totales. Aportaciones a metas no se duplican como gasto ni alteran el saldo de movimientos.
