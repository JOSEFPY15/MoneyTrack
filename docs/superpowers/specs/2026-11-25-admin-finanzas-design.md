# Diseño: administración financiera por usuario

## Intención

Ampliar el panel Administrador existente para que la cuenta administradora pueda buscar y gestionar todos los datos financieros de una cuenta seleccionada: movimientos, presupuestos, metas de ahorro y aportaciones. La interfaz debe permitir consultar, crear, modificar y eliminar registros, manteniendo el aislamiento actual entre cuentas y usando las validaciones del backend.

## Enfoque elegido

El panel conservará la búsqueda de usuarios y los datos de cuenta existentes. Al seleccionar una cuenta, mostrará secciones o pestañas para **Movimientos**, **Presupuestos** y **Ahorro**. Cada sección tendrá búsqueda propia y controles para crear, editar y eliminar sus registros. Ahorro incluirá las metas y el historial de aportaciones de cada meta.

El servidor tendrá rutas de administración autenticadas y restringidas a `ADMIN_EMAILS`. Además, antes de mostrar datos o permitir acciones, pedirá una clave adicional de administrador. La clave se verificará en el servidor contra un hash configurado en `backend/.env`; nunca se guardará en texto claro en el código. Los intentos tendrán rate limit y el acceso aprobado se mantendrá temporalmente en una cookie HttpOnly, SameSite y Secure en producción, ligada a la sesión autenticada.

Cada operación recibirá el identificador del usuario seleccionado desde la ruta y usará los modelos financieros actuales, que ya aplican validaciones, transacciones SQL y propiedad de datos. Las aportaciones modificadas actualizarán el acumulado de la meta dentro de una transacción de base de datos.

## Alternativas consideradas

1. **Panel único con secciones separadas (elegido):** una cuenta seleccionada y una pestaña por módulo. Mantiene el flujo de búsqueda de usuario y evita mezclar registros distintos.
2. **Páginas independientes por módulo:** permite pantallas más amplias, pero fragmenta la administración de una misma cuenta y requiere navegación adicional.
3. **Acceso directo desde DBeaver:** no ofrece validación de aplicación ni flujo protegido; no satisface la gestión desde MoneyTrack.

## Alcance

- Buscar cuentas por nombre o correo.
- Consultar, crear, editar, buscar y eliminar movimientos de ingreso y gasto.
- Consultar, crear, editar, buscar y eliminar presupuestos por categoría y periodo.
- Consultar, crear, editar, buscar y eliminar metas de ahorro.
- Consultar, crear, editar y eliminar aportaciones; al cambiar o borrar una aportación, recalcular el acumulado de su meta correctamente.
- Mantener el borrado de cuenta con confirmación y su eliminación de datos asociados existente.
- No mostrar contraseñas ni hashes.
- No cambiar datos de otra cuenta mediante identificadores manipulados.

## Fuera de alcance

- Crear cuentas de usuarios desde el panel.
- Administrar el catálogo de categorías o cambiar qué cuentas son administradoras.
- Cambios al esquema MySQL: se usarán las tablas actuales (`transactions`, `budgets`, `savings_goals`, `savings_contributions`).

## Restricciones y decisiones

- Todas las rutas de administración exigen sesión y permiso de administrador comprobado por el backend.
- La puerta adicional de administrador se exige también en llamadas API directas; ocultar el panel en frontend no cuenta como autorización.
- El hash de la clave compartida por el usuario queda solo en `backend/.env` local (ignorado por Git) como `ADMIN_ACCESS_PIN_HASH`; en el ejemplo se documenta únicamente el nombre de la variable.
- La autorización temporal dura 15 minutos; el cierre de sesión elimina tanto la cookie normal como la de administrador.
- Las operaciones usarán consultas parametrizadas y filtros por usuario/meta seleccionados.
- Las validaciones existentes para importes, fechas, tipos y descripciones se conservan.
- Las aportaciones no tienen propietario propio; el backend las localizará a través de una meta que pertenezca al usuario seleccionado.
- No se despliega el proyecto ni se cambia ningún servicio externo.

## Comprobación prevista

- Pruebas de autorización: sin sesión o sin permiso no se consulta ni modifica información administrativa.
- Pruebas de propiedad: una operación administrativa queda ligada al usuario seleccionado y las aportaciones a una meta de esa cuenta.
- Pruebas de actualización del acumulado al crear, editar o borrar aportaciones.
- Pruebas de búsqueda y operaciones de los tres módulos en el panel.
- Build de producción y lint del frontend.
