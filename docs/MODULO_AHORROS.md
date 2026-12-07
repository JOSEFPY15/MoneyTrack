# Metas de ahorro y aportaciones

frontend/src/pages/Savings.jsx permite crear/editar/eliminar metas, registrar y consultar aportaciones, revertir una aportación y ver saldo acumulado, porcentaje y faltante. El registro consulta POST /api/savings; las aportaciones usan POST y GET /api/savings/:id/contributions. Una reversión usa DELETE /api/savings/:id/contributions/:contributionId.

savings_goals guarda nombre, descripción opcional, objetivo, total actual y fecha meta. savings_contributions registra cada importe/fecha. El modelo hace SELECT ... FOR UPDATE de la meta perteneciente al usuario, inserta la aportación y suma current_amount dentro de una transacción. El total ahorrado del dashboard es la suma de las metas, separado del balance de transacciones; una aportación no se cuenta como nuevo gasto.

La reversión bloquea y verifica la meta del usuario, resta el importe del acumulado y elimina la fila de aportación en la misma transacción. Si falla una consulta, se hace rollback. El endpoint no permite alterar aportaciones de metas ajenas. Eliminar una meta también elimina sus aportaciones.
