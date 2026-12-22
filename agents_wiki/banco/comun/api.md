---
description: "Contrato entre front y back: rutas, cuerpos, respuestas y errores de Trabajador y Sesion (entrar, leer y salir), y qué usan VISA y las empresas"
---

# API

El formato de las rutas, el envoltorio `{ data, messages }`, los verbos de un CRUD y los errores es el [común a todas las aplicaciones](../../comun/api.md). La API que usan VISA y las empresas está en [integraciones](integraciones/TEMA.md). El contrato de lo que está hecho sale del código (`TrabajadorHttpApi` y `SesionHttpApi`) y, con el back arrancado, de `/v3/api-docs`; esta página cuenta lo que ahí no se ve: los cuerpos, los `code` y qué rutas piden sesión.

Todas las rutas de esta página son del panel. Piden la cookie de sesión (ver [seguridad](../back/seguridad.md#la-sesión-del-trabajador)) salvo las tres de `/api/Sesion` (`POST`, `GET` y `DELETE`); sin ella responden `401` con el mensaje global `NO_AUTENTICADO`, también si la ruta no existe (con sesión, una ruta que no existe es un `404` `NO_ENCONTRADO` del `GlobalExceptionHandler`).

## Trabajador

Un CRUD de [los verbos comunes](../../comun/api.md#operaciones-de-un-crud) sobre `/api/Trabajador`. En `data` va un `TrabajadorResponse`, nunca con la contraseña (en ningún método):

```json
{ "id": 1, "nombre": "Administrador", "apellidos": "Banco Mislata", "dni": "12345678Z",
  "email": "admin@bancomislata.es", "fechaAlta": "2026-12-21" }
```

| Operación | Ruta | Cuerpo | `data` |
|-----------|------|--------|--------|
| Listar | `GET /api/Trabajador` | | Lista de trabajadores ordenada por apellidos y nombre |
| Leer | `GET /api/Trabajador/{id}` | | El trabajador |
| Alta | `POST /api/Trabajador` | `nombre`, `apellidos`, `dni`, `email` y `contrasena` | El trabajador creado, con su `id` y `fechaAlta` de hoy |
| Modificación | `PUT /api/Trabajador/{id}` | Lo mismo, con `contrasena` opcional | El trabajador modificado |
| Borrado | `DELETE /api/Trabajador/{id}` | | `null` |

- El `id` y la `fechaAlta` del cuerpo se ignoran: el `id` es el de la ruta y la fecha de alta no cambia.
- **Contraseña**: en el alta es obligatoria. En la modificación, vacía o ausente conserva la que tenía; si se escribe, la sustituye. Tiene al menos 8 caracteres si se escribe.
- Cada operación tiene su propio DTO de entrada en el back (`TrabajadorAltaRequest` y `TrabajadorModificacionRequest`), porque no valida lo mismo; el front usa un solo modelo.

### Errores

`400` (formato de la petición, un mensaje por campo con el `message` de la anotación del DTO de entrada):

| Campo | `code` | `message` |
|-------|--------|-----------|
| `nombre` | `OBLIGATORIO` / `LONGITUD_INVALIDA` | Escribe el nombre / El nombre no puede tener más de 100 caracteres |
| `apellidos` | `OBLIGATORIO` / `LONGITUD_INVALIDA` | Escribe los apellidos / Los apellidos no pueden tener más de 100 caracteres |
| `dni` | `OBLIGATORIO` / `LONGITUD_INVALIDA` | Escribe el DNI / El DNI no es válido (si tiene más de 9 caracteres) |
| `email` | `OBLIGATORIO` / `FORMATO_INVALIDO` / `LONGITUD_INVALIDA` | Escribe el email / El email no es válido / El email no puede tener más de 100 caracteres |
| `contrasena` | `OBLIGATORIO` (solo en el alta) / `FORMATO_INVALIDO` | Escribe la contraseña / La contraseña debe tener al menos 8 caracteres (también si tiene más de 100: el `@Pattern` es `^(\|.{8,100})$`) |

Un `id` que no es un número también es un `400` (`FORMATO_INVALIDO`).

`404` `TRABAJADOR_NO_ENCONTRADO` (mensaje global): no existe el trabajador del `id` (leer, modificar y borrar).

`422` (reglas de negocio):

| `code` | Campo | Cuándo |
|--------|-------|--------|
| `DNI_INVALIDO` | `dni` | No son 8 dígitos y la letra mayúscula que le corresponde (`DniUtil`, que además rechaza los NIF de prueba `00000000T`, `00000001R` y `99999999R`). Se comprueba antes que los duplicados y, si falla, sale solo |
| `EMAIL_DUPLICADO` | `email` | Otro trabajador ya tiene ese email |
| `DNI_DUPLICADO` | `dni` | Otro trabajador ya tiene ese DNI |
| `BORRADO_PROPIO` | global | Se intenta borrar el trabajador conectado: nadie se borra a sí mismo. Se comprueba antes que el `404` |

`EMAIL_DUPLICADO` y `DNI_DUPLICADO` van juntos en la misma respuesta si ocurren a la vez. Modificar un trabajador sin cambiarle el email o el DNI no es un duplicado.

## Sesion

La sesión del panel: el recurso es la sesión de quien llama, sin id. El token va en la cookie `sesion`, que pone y borra el back ([seguridad](../back/seguridad.md#la-sesión-del-trabajador)); el front no la lee, pregunta quién está conectado con `GET` (ADR-02 de [`back/ADR.md`](../back/ADR.md)). En `data` va una `SesionResponse`:

```json
{ "tipoUsuario": "TRABAJADOR", "idUsuario": 1, "nombre": "Administrador", "apellidos": "Banco Mislata" }
```

| Operación | Ruta | Pública | Qué hace |
|-----------|------|---------|----------|
| Entrar | `POST /api/Sesion` con `email` y `contrasena` | Sí | Pone la cookie `sesion` y devuelve la `SesionResponse` |
| Quién está conectado | `GET /api/Sesion` | Sí | La `SesionResponse` del trabajador de la cookie, o `200` con `data` a `null` si no hay sesión válida (no es un `401`: ADR-02 de [`back/ADR.md`](../back/ADR.md)) |
| Salir | `DELETE /api/Sesion` | Sí | Borra la cookie y devuelve `data` a `null`, haya sesión o no |

Errores de entrar, con un mensaje **por campo** (ADR-07 de [`ADR.md`](ADR.md)):

| Estado | `code` | Campo | `message` |
|--------|--------|-------|-----------|
| `400` | `OBLIGATORIO` | `email` | Escribe el email |
| `400` | `OBLIGATORIO` | `contrasena` | Escribe la contraseña |
| `422` | `EMAIL_NO_EXISTE` | `email` | No hay ningún trabajador con ese email |
| `422` | `CONTRASENA_INCORRECTA` | `contrasena` | La contraseña no es correcta |

Con el email y la contraseña vacíos, el `400` lleva los dos mensajes. Si el email no existe, no se comprueba la contraseña.
