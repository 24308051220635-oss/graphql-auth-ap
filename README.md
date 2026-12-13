# graphql-auth-api

API de autenticación y autorización con Node.js 20+, Apollo Server, MongoDB/Mongoose, JWT y bcryptjs. Incluye perfiles, bitácora de inicio de sesión, roles y desactivación lógica de usuarios.

## Requisitos y configuración

1. Instala Node.js 20 o superior y crea una base de datos en MongoDB Atlas.
2. Copia `.env.example` como `.env` y configura `MONGODB_URI`, un `JWT_SECRET` aleatorio de al menos 32 caracteres, y `ADMIN_USERNAME`, `ADMIN_EMAIL` y `ADMIN_PASSWORD` (mínimo 12 caracteres).
3. En Atlas crea usuario de base de datos y permite tu IP en Network Access. Para una prueba temporal puedes permitir `0.0.0.0/0`, pero es más seguro autorizar solo tu IP.
4. Ejecuta:

```bash
npm install
npm run seed:admin
npm run dev
```

GraphQL/Apollo Sandbox: `http://localhost:4000/`.

## Operaciones

```graphql
mutation { register(input: { username: "ana", email: "ana@example.com", password: "secreto123" }) { token user { id username email role profile { firstName lastName phone } } } }
mutation { login(email: "ana@example.com", password: "secreto123") { token user { id role } } }
query { me { id username email role profile { firstName lastName phone } } }
mutation { updateMyProfile(input: { firstName: "Ana", lastName: "Pérez", phone: "555-0101" }) { profile { firstName lastName phone } } }
query { users { id username email role isActive } }
mutation { deactivateUser(userId: "ID_DEL_USUARIO") { id isActive deletedAt } }
```

En Apollo Sandbox, manda el token del usuario en **Headers** como `{ "Authorization": "Bearer TU_TOKEN" }`. `users` y `deactivateUser` requieren `ADMIN`. La API consulta la base de datos en cada petición autenticada, de modo que los tokens de usuarios desactivados dejan de funcionar inmediatamente.

## Colecciones y seguridad

Mongoose crea `users`, `profiles` y `accesslogs`. Las contraseñas se guardan como hash bcrypt (12 rondas), nunca en texto plano. La bitácora registra eventos `SUCCESS` y `FAILED` de autenticación. `.env` está excluido por `.gitignore`; nunca subas secretos, cadenas de conexión ni capturas que los revelen.

## Pruebas y despliegue

`npm test` ejecuta las pruebas automatizadas. Para Render: Build Command `npm install`, Start Command `npm start`; configura las variables de entorno en el panel privado de Render, no en el repositorio. El servicio necesita una URI de MongoDB Atlas accesible desde Render.

## Evidencias de la práctica

Las capturas de Apollo Sandbox y MongoDB Atlas deben tomarse después de configurar tu propia base de datos y ejecutar las operaciones con datos reales. Incluye cuatro evidencias: registro/login y AccessLog; actualización de perfil y denegación por rol; baja lógica; rechazo del token/login del usuario inactivo. Añade también la vista de colecciones `users`, `profiles` y `accesslogs`.
