# Autenticación y autorización

1. El registro valida nombre, correo, fortaleza y confirmación de contraseña y aceptación de términos.
2. authController aplica bcrypt con costo 12; MySQL recibe solo el hash.
3. El backend crea un identificador aleatorio de sesión. Guarda su SHA-256 en auth_sessions y firma el JWT HS256 con issuer, audience y vencimiento de ocho horas.
4. El JWT viaja en cookie HttpOnly, SameSite Strict por defecto y Secure en producción.
5. authenticate verifica firma, emisor, audiencia, expiración, claims y existencia de sesión activa; establece req.user.id.
6. Los controladores pasan ese ID a modelos; consultas de actualización/eliminación limitan también por propietario.
7. Cerrar sesión revoca el hash y limpia la cookie. Cambiar contraseña revoca sesiones previas y emite una nueva.
8. React no guarda JWT en localStorage. Al cargar consulta /api/auth/me.

La cookie HttpOnly protege contra lectura desde JavaScript. CORS valida orígenes y SameSite ofrece defensa adicional contra solicitudes cruzadas; producción debe usar HTTPS y orígenes exactos. No se afirma protección CSRF mediante token independiente.

Archivos: backend/src/controllers/authController.js, backend/src/middleware/authenticate.js, backend/src/models/sessions.js, backend/src/routes/authRoutes.js, frontend/src/context/AuthContext.jsx y frontend/src/services/api.js.
