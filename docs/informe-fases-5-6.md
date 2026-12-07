# Informe de implementación — Fases 5 y 6

**Fecha:** 23 de noviembre de 2026.  
**Resultado:** módulos ampliados y documentación preparada para revisión académica; no representa certificación oficial ni despliegue.

## Estado inicial

Los ingresos, gastos, historial paginado, presupuestos, metas, aportaciones y dashboard ya tenían conexión con API y MySQL. En esta inspección encontré que Estadísticas no ofrecía filtros de periodo y no mostraba la evolución del saldo ni el progreso de metas; Servicios mostraba tarjetas sin acción directa; las metas no tenían descripción; y las aportaciones no se podían consultar/revertir desde la página. La base no tenía una columna para describir metas ni campos de método de pago/recepción.

## Fase 5: cambios funcionales

- Estadísticas consulta semana, mes, año o rango personalizado. La API valida fechas y limita rangos personalizados a diez años. Las consultas regresan ingresos/gastos, gastos por categoría, evolución del balance acumulado y metas propias; los agregados se calculan desde MySQL y se filtran por el usuario autenticado.
- La página pública Servicios dirige cada tarjeta al módulo existente para una sesión activa; visitantes pueden ir a registro o inicio de sesión. No muestra información financiera.
- Metas ahora aceptan descripción opcional de hasta 500 caracteres.
- La página de ahorro muestra historial y permite revertir una aportación. La eliminación de la aportación y el ajuste del acumulado se confirman en una transacción; otro usuario recibe 404.
- Se conservaron los formularios existentes de movimientos y presupuestos, el total independiente de ahorro y el saldo de transacciones. Las aportaciones no se cuentan como gasto.
- Los métodos de pago/recepción son opcionales en el encargo, pero no se almacenan porque el esquema no los contempla.

## Fase 6: documentación

Se crearon las doce guías solicitadas: ARQUITECTURA, FRONTEND, BACKEND, BASE_DE_DATOS, AUTENTICACION, MODULO_INGRESOS_GASTOS, MODULO_PRESUPUESTOS, MODULO_AHORROS, ESTADISTICAS, RUTAS_API, GUIA_DE_INSTALACION y GUIA_DE_EXPLICACION. La guía de explicación contiene 36 preguntas y respuestas. BASE_DE_DATOS refleja los nombres, tipos, nulabilidad, claves e índices leídos de information_schema. Se añadió DDL de referencia y se actualizó README.md.

El código recibió comentarios en español en consultas agregadas, control de propiedad, flujo de solicitudes y transacciones de ahorro. La estructura existente se conservó: los controladores llaman directamente a modelos; no se agregó una capa de servicios vacía.

## Base de datos

La migración aditiva `20261123_savings_goal_description.up.sql` agregó `savings_goals.description VARCHAR(500) NULL`; existe su archivo down. La migración se aplicó a la instancia **local** `moneytrack`, sin borrar datos. La migración down no se ejecutó. `reference_schema.sql` describe el estado final para instalaciones nuevas; no debe ejecutarse como actualización encima de una base existente.

## Pruebas ejecutadas

`RUN_MYSQL_INTEGRATION=1 npm run check` terminó correctamente:

- Backend: 21 pruebas pasaron, cero fallidas; incluyó registro/inicio/cierre de sesión, CRUD de movimientos y presupuestos, metas, filtros, cálculos, aislamiento entre cuentas, aportación y reversión.
- Frontend: 8 archivos de prueba, 17 pruebas pasaron; cliente API, rutas, Servicios, filtros de estadísticas, fechas, presupuestos, historial y metas/aportaciones.
- Oxlint: pasó.
- Build Vite: pasó.
- La integración consultó los datos de prueba creados por la misma suite y al finalizar confirmó cero usuarios y cero sesiones con el marcador sintético. No consultó ni borró movimientos reales.

El endpoint de salud ya fue verificado en la auditoría anterior. No se hizo recorrido E2E completo en navegador de cada formulario privado ni revisión visual exhaustiva de tablet/escritorio.

## Archivos

**Creados:** doce documentos didácticos en `docs/`, este informe, plan de fases 5/6, migración up/down de descripción, DDL de referencia, pruebas de Estadísticas/Servicios/Ahorros.

**Modificados:** README y documentación anterior de base de datos; Estadísticas, Servicios, Ahorros y estilos; controlador/modelo del dashboard; rutas/controlador/modelo/validación de ahorro; lista de endpoints en app; pruebas unitarias e integración backend; comentarios explicativos en acceso API, autenticación y consultas SQL.

**Eliminados:** ninguno.

El proyecto no tiene historial Git disponible, así que el informe registra los archivos modificados en esta tarea y no atribuye cambios de fases anteriores.

## Pendientes y límites

- Completar los datos del responsable, revisión legal y tratamiento de datos antes de ingresar información financiera real.
- Definir el destino real del formulario público de contacto y enlaces/contenido autorizado para clientes, aliados, testimonios y redes.
- Los métodos de pago/recepción no se persisten; haría falta definir si son necesarios y qué opciones ofrece el producto.
- No hay CRUD de categorías personalizadas ni una capa backend de servicios independiente.
- Falta un recorrido E2E de navegador completo y una inspección visual confiable de escritorio/tablet.
- No se realizó despliegue ni evaluación/certificación oficial EC0727.
- En esta sesión el registro npm no estuvo disponible para repetir auditorías de dependencias de frontend/backend; no se agregaron paquetes. La auditoría previa del proyecto había registrado cero vulnerabilidades.
