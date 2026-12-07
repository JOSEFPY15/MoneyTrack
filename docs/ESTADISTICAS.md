# Estadísticas

La pantalla frontend/src/pages/Statistics.jsx consume /api/dashboard/summary y /api/dashboard/charts. Los filtros son semana, mes, año y fechas personalizadas. Para fechas personalizadas, el backend exige ambas fechas válidas, orden correcto y máximo diez años. Agrupa en días (hasta 62 días) y meses para rangos más largos.

El modelo limita cada consulta al usuario autenticado. Genera ingresos/gastos en el periodo, gastos agrupados por categoría y la evolución de saldo. Esta última parte del saldo anterior al rango y suma el neto diario. También consulta current_amount y target_amount de cada meta propia para mostrar avance. Las gráficas se construyen con Recharts; si la consulta no tiene filas, la página explica cómo aparecerán los datos al registrar actividad.

El resumen de importes acumulados y comparativa mensual es independiente del filtro de gráfico y siempre representa la cuenta completa/mes calendario.
