# Práctica de laboratorio: backend GraphQL

## Autenticación, autorización y borrado lógico

**Alumno(a):** Luis Angel Monarrez  
**Grupo:** 5°G  
**Fecha:** 13 de diciembre de 2026  
**Repositorio:** [github.com/24308051220635-oss/graphql-auth-ap](https://github.com/24308051220635-oss/graphql-auth-ap)

## Objetivo

Implementar y validar una API GraphQL con Node.js, Apollo Server, MongoDB Atlas, JWT y bcryptjs. Incluye registro, inicio de sesión, perfiles, permisos por rol, bitácora de accesos y desactivación lógica de cuentas.

## Configuración

La API se conectó al clúster `Cluster0` de MongoDB Atlas y creó la base `graphql_auth_api`. Se implementó un administrador inicial con rol `ADMIN`. El archivo `.env` está excluido del repositorio. Este documento no incluye contraseñas, cadenas de conexión ni tokens.

## Resultados de pruebas

Se completaron doce comprobaciones reales contra la API conectada a Atlas. En las pruebas negativas, los errores indicados eran el resultado esperado.

| Prueba | Resultado observado | Estado |
|---|---|---|
| Contraseña menor al mínimo | `BAD_USER_INPUT` | Aprobada |
| Registro válido | Usuario `USER` creado | Aprobada |
| Inicio con contraseña incorrecta | `UNAUTHENTICATED` | Aprobada |
| Inicio con contraseña correcta | Sesión `USER` iniciada | Aprobada |
| Consulta `me` | Devolvió usuario y perfil | Aprobada |
| Actualización de perfil | Cambios guardados | Aprobada |
| Consulta administrativa con rol `USER` | `FORBIDDEN` | Aprobada |
| Inicio de administrador | Sesión `ADMIN` iniciada | Aprobada |
| Consulta administrativa con rol `ADMIN` | Permitida | Aprobada |
| Desactivación lógica | `isActive: false` y `deletedAt` asignado | Aprobada |
| Token anterior del usuario inactivo | `UNAUTHENTICATED` | Aprobada |
| Inicio de cuenta desactivada | `FORBIDDEN` | Aprobada |

El usuario de prueba fue `user95820752`. Quedó desactivado al terminar las pruebas. Su contraseña se almacenó con hash bcrypt.

## Verificación de MongoDB Atlas

La base contiene tres colecciones: `users` (2 documentos), `profiles` (2) y `accesslogs` (6). La colección de bitácora registra resultados `SUCCESS` y `FAILED`, incluidos intentos con credenciales incorrectas y el rechazo de una cuenta desactivada.

## Implementación publicada

El repositorio incluye el servidor GraphQL, los modelos Mongoose, las operaciones de autenticación y perfiles, los controles por rol, la bitácora, la desactivación lógica, `.env.example`, `.gitignore` y las instrucciones de uso. Las tres pruebas automatizadas pasan y `npm audit` reportó cero vulnerabilidades.

## Evidencias

### 1. Consulta autenticada en Apollo Studio Sandbox

La consulta `me` devolvió el usuario administrador. La captura no muestra tokens.

![Apollo Studio Sandbox: consulta me](apollo-sandbox-me.webp)

### 2. Base de datos y colecciones en Atlas

La captura de Data Explorer muestra `graphql_auth_api` y las colecciones `accesslogs`, `profiles` y `users`.

![MongoDB Atlas: colecciones](atlas-collections.webp)

### 3. Actualización de perfil y autorización por rol

Lámina gráfica basada en las respuestas reales guardadas en `evidence/test-results.json`.

![Pruebas de actualización de perfil y autorización por rol](evidence-profile-auth.png)

### 4. Baja lógica y revocación de sesión

Lámina gráfica basada en las respuestas reales guardadas en `evidence/test-results.json`.

![Pruebas de baja lógica y revocación de sesión](evidence-deactivation-revocation.png)

Las evidencias 3 y 4 son resúmenes visuales de resultados HTTP automatizados, no capturas literales de Apollo Studio. Todos los resultados se presentan sin credenciales ni tokens.
