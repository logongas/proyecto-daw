---
description: "Autenticación, permisos y API key: cómo es la sesión del trabajador (cookie sesion con un JWT HS256 sin caducidad, filtro de /api, rutas públicas, BCrypt, clave del servidor) y qué exige la especificación para clientes, empresas y VISA, que todavía no está hecho"
---

# Seguridad

El código está en `banco/back/src/main/java/com/fpmislata/banco/` (`shared.security`, `shared.filter`, `shared.config` y el módulo `sesion`). La parte de las personas que entran al panel está hecha; la de clientes, empresas y VISA es lo que exige la especificación y todavía no está implementada.

## Quién entra y cómo

| Quién | Dónde | Con qué | Estado |
|-------|-------|---------|--------|
| Trabajador | Panel | Email y contraseña | Hecho (ver [La sesión del trabajador](#la-sesión-del-trabajador)) |
| Cliente | Banca online | DNI o CIF y contraseña | Pendiente |
| Empresa | API HTTP (rutas de empresas) | Cabecera `X-API-Key` con la clave de la empresa | Pendiente |
| VISA | API HTTP (`/api/visa/...`) | Cabecera `X-API-Key` con la API key de VISA | Pendiente |

- **Pendiente**: al **cuarto intento fallido** de login se bloquea el acceso del cliente, guardando la fecha. Solo lo desbloquea un trabajador. La especificación solo prevé el bloqueo para clientes.
- Al trabajador no se le bloquea el acceso por fallar al entrar. Si no entra, el mensaje dice qué falla: que no hay ningún trabajador con ese email (en el campo `email`) o que la contraseña no es correcta (en el campo `contrasena`), como en la [API de la sesión](../comun/api.md#sesion) (ADR-07 de [`comun/ADR.md`](../comun/ADR.md)).
- El primer trabajador, con email `admin@bancomislata.es` y contraseña `admin1234`, existe al instalar (ADR-02 de [`comun/ADR.md`](../comun/ADR.md)). Los demás los da de alta otro trabajador.
- **Pendiente**: el cliente, para cambiar su contraseña, tiene que escribir la actual. La de un trabajador la cambia cualquier trabajador en su detalle, sin pedir la actual.

## La sesión del trabajador

La sesión no se guarda en la base de datos: es un token **JWT en una cookie** (ADR-01 de [`back/ADR.md`](ADR.md)).

- **Cookie** `sesion` (`SesionCookie.NOMBRE`): `HttpOnly` (el front no la puede leer, por eso existe `GET /api/Sesion`, ADR-02 de [`back/ADR.md`](ADR.md)), `SameSite=Strict` y `Path=/`. No lleva `Max-Age` ni `Expires`: es una cookie de sesión del navegador. Salir la borra con `Max-Age=0`, mismo nombre y mismo `Path`.
- **Token** (`JwtService`): firmado con HS256 con la clave de la propiedad `banco.jwt.clave` (al menos 32 caracteres; en producción se sobrescribe con la variable `BANCO_JWT_CLAVE`), con los claims `idUsuario` y `tipoUsuario` (`TRABAJADOR` o `CLIENTE`) y **sin `exp`**: no caduca, vale mientras exista la cookie. Un token sin firma, con otra firma o con otro algoritmo, modificado, o al que le falta un claim (o con `idUsuario` que no es positivo), no es una sesión.
- **Entrar** (`POST /api/Sesion`, módulo `sesion`): el caso de uso pide a la API pública de `trabajador` (`TrabajadorModule.comprobarCredenciales`) que compruebe el email y la contraseña, crea el token y el controller lo pone en la cookie.
- **Filtro** (`SesionFilter`, registrado por `SesionFilterConfig` con un `FilterRegistrationBean`, ver [la arquitectura común](../../comun/back/arquitectura.md#autenticación-y-sesión)): se registra para todas las rutas (`/*`), pero solo actúa en `/api` y `/api/...` (`shouldNotFilter`). Lee la cookie, comprueba el token, que el tipo es `TRABAJADOR` y que el trabajador existe todavía (`ComprobadorUsuario`, que implementa `TrabajadorModuleImpl`); si todo va bien, deja la `SesionActual` en la petición. Si no, responde `401` con el envoltorio y el mensaje global `NO_AUTENTICADO` («Hay que identificarse»); la única excepción es `GET /api/Sesion`, que pasa sin `SesionActual` y responde `200` con `data: null`. Un trabajador al que dan de baja deja de tener sesión en su siguiente petición, aunque conserve la cookie.
- **Rutas públicas**: solo las de `/api/Sesion`: `POST` (entrar) y `DELETE` (salir, que borra la cookie aunque no haya sesión) no pasan por el filtro; `GET` (quién está conectado) sí pasa, para que el controller reciba la `SesionActual` si la hay, y sin sesión válida responde `data: null`. Todo lo que está fuera de `/api` (`/v3/api-docs`, `/swagger-ui`) no pasa por el filtro.
- **Contraseñas**: se guardan con BCrypt (`ContrasenaUtil`, de `spring-security-crypto`; no se usa Spring Security, ADR-06 de [`comun/back/ADR.md`](../../comun/back/ADR.md)). La API nunca las devuelve, ni en el listado ni en el detalle.

## Permisos

- **Pendiente**: un cliente solo opera con sus cuentas, tarjetas y comercios. Los comercios, solo las empresas.
- **Pendiente**: un trabajador consulta lo de los clientes sin cambiarlo, salvo desbloquear el acceso, crear la API key y autorizar o rechazar límites.
- Cualquier trabajador conectado da de alta, modifica y da de baja a cualquier trabajador, pero no se da de baja a sí mismo (`422` `BAJA_PROPIA`, que el servicio comprueba comparando con el id de la `SesionActual`): así el panel nunca se queda sin trabajadores. La baja borra el trabajador, que ya no puede entrar.

## API key

Todavía no está hecha.

- La crea un trabajador desde el panel; crear otra sustituye a la anterior.
- VISA no es un cliente: su API key es una sola y pública para todo el proyecto, la misma en todos los bancos, y está en la fila del banco propio (ADR-04 y ADR-05 de [`comun/ADR.md`](../comun/ADR.md)). No la crea ni la ve un trabajador.
- Las rutas `/api/visa/...` solo aceptan la API key de VISA; las demás, solo las de las empresas. Si falta o no vale para la ruta: `401` sin cuerpo.
- El bloqueo del acceso a la banca online no afecta a la API key.
- En el wireframe del panel tiene la forma `bm_7f3c2a91e04b4d6f9a21c8d5e6b0f417`.
- Una empresa solo accede a sus cuentas: si no, `422` con `CUENTA_AJENA`.

Entre bancos no hay claves.
