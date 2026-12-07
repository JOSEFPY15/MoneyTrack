# MoneyTrack — arquitectura

```mermaid
flowchart LR
  Browser[React + Vite] -->|HTTPS JSON + cookie| API[Express API]
  API --> Auth[Autenticación JWT + bcrypt]
  API --> Models[Modelos SQL parametrizados]
  Models --> DB[(MySQL moneytrack)]
  Browser --> Router[React Router]
```

El token de sesión viaja en una cookie HttpOnly. React mantiene el perfil en memoria y consulta `/api/auth/me` al cargar. El backend obtiene el identificador de usuario únicamente del token validado; no acepta un `user_id` proporcionado por el navegador para decidir la propiedad.

```mermaid
sequenceDiagram
  actor Persona
  participant Web as React
  participant API as Express
  participant DB as MySQL
  Persona->>Web: Envía correo y contraseña
  Web->>API: POST /api/auth/login (credentials include)
  API->>DB: Busca cuenta por correo parametrizado
  DB-->>API: hash bcrypt y perfil
  API->>API: Compara hash y firma JWT
  API-->>Web: Cookie HttpOnly + perfil público
  Web->>API: GET /api/auth/me
  API->>API: Valida algoritmo, emisor y audiencia
  API->>DB: Consulta perfil por id del token
  DB-->>Web: Perfil público
```

La API Express se despliega como servicio Node separado del build estático React; Vercel solo sirve el frontend sin adaptación del backend.
