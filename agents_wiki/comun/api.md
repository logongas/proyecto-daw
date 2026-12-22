---
description: "Contrato entre front y back de todas las aplicaciones: rutas REST con el nombre de la clase que devuelven, todas las respuestas, también las de error, con data y messages, verbos y respuestas de un CRUD, y estado y excepción de cada error"
---

# API

## Rutas

Todas las rutas del back empiezan por `/api`. Detrás va el nombre del recurso, que es el de la clase Java del dominio que devuelve y, por eso, va **en singular y PascalCase** (ADR-04 de [las decisiones](ADR.md)). Es también el de su controller sin `Controller` (`ProductoController` → `/api/Producto`). Después va, si hace falta, su identificador:

| Ruta | Qué es |
|------|--------|
| `/api/Producto` | Los productos |
| `/api/Producto/7` | El producto `7` |
| `/api/LineaPedido` | Las líneas de pedido |

El front las monta con `apiUrl('Producto', id)` ([arquitectura del front](front/arquitectura.md#api)). Son distintas de las URL del navegador, que van en plural y kebab-case (`/productos/7`, ver [las rutas del front](front/arquitectura.md#rutas)).

Las rutas que llaman otras aplicaciones son exactamente las que diga la especificación, aunque no sigan esta forma.

## Respuestas

Toda respuesta de la API, correcta (`2xx`) o de error (`4xx` y `5xx`), lleva siempre el mismo envoltorio, con `Content-Type: application/json` (ADR-05 de [las decisiones](ADR.md)):

```json
{
  "data": { "id": 123, "fecha": "2026-12-07" },
  "messages": [
    {
      "severity": "WARNING",
      "field": "codigoPostal",
      "label": "Codigo postal",
      "code": "CP_NO_VERIFICADO",
      "message": "No hemos podido verificar el código postal"
    }
  ]
}
```

| Campo | Qué es |
|-------|--------|
| `data` | Los datos de la respuesta: un objeto, una lista o `null` si la operación no devuelve nada. Va siempre, también con `null`. En un error es siempre `null`. Por eso no se responde `204`, que no tiene cuerpo |
| `messages` | La lista de mensajes sobre el resultado (ver [La lista `messages`](#la-lista-messages)). Va siempre, vacía si no hay ninguno. En una respuesta correcta solo hay `WARNING` e `INFO` |

Las rutas que llaman otras aplicaciones no llevan este envoltorio: responden lo que diga la especificación de cada una, también en sus errores, salvo los de autenticación: los filtros de JWT y `X-API-Key` responden siempre con el envoltorio, en todas las rutas.

## Operaciones de un CRUD

Un mantenimiento (CRUD) usa siempre los mismos verbos sobre la ruta del recurso ([Rutas](#rutas)), y todas las respuestas llevan el envoltorio `{ data, messages }` de [Respuestas](#respuestas):

| Operación | Verbo y ruta | `data` |
|-----------|--------------|--------|
| Listar | `GET /api/Producto` | La lista |
| Leer uno | `GET /api/Producto/7` | La entidad |
| Crear | `POST /api/Producto` (cuerpo: la entidad sin `id`) | La entidad creada, con su `id` y sus campos calculados |
| Modificar | `PUT /api/Producto/7` (cuerpo: la entidad) | La entidad modificada |
| Borrar | `DELETE /api/Producto/7` | `null`. No se responde `204` (ADR-05 de [las decisiones](ADR.md)) |

- En el cuerpo de `POST` y `PUT` el back ignora el `id` y los campos calculados (la fecha de alta, por ejemplo): el `id` de un `PUT` es el de la ruta. El front usa un solo modelo para leer y para guardar (ADR-03 del tema [CRUD en el front](front/crud/TEMA.md)).
- Si la operación no se puede hacer, responde un error de [Errores](#errores): `404` si no existe la entidad, `422` si incumple una regla de negocio (por ejemplo, borrar algo que tiene datos asociados).

Cómo las usa el front (listado, detalle en diálogo y borrado) lo cuenta [el CRUD en el front](front/crud/TEMA.md).

## Errores

Un error es una respuesta con el envoltorio de [Respuestas](#respuestas), `data` a `null` y, en `messages`, al menos un `ERROR` (ADR-02 de [las decisiones](ADR.md)). El estado HTTP dice qué clase de error es:

| Estado | Cuándo | Quién lo responde |
|--------|--------|-------------------|
| `400` | La petición está mal formada: falta un campo o su formato no es correcto | `InvalidRequestException`, que el negocio nunca lanza, los fallos de Bean Validation (`@Valid`) y Spring, si no puede leer el cuerpo o un parámetro tiene un tipo incorrecto (`FORMATO_INVALIDO`) |
| `401` | En una ruta que no es pública, no hay JWT o `X-API-Key`, o no es válido. Solo en ese caso: entrar con credenciales incorrectas es un `422` y preguntar quién está conectado sin estarlo es un `200` ([Preguntar quién está conectado](#preguntar-quién-está-conectado)) | Los filtros de JWT y `X-API-Key`, con el mensaje global `NO_AUTENTICADO` |
| `403` | Quien llama no tiene permiso para esa ruta | Los filtros de JWT y `X-API-Key`, con el mensaje global `SIN_PERMISO`. Ninguna aplicación lo responde todavía |
| `404` | No existe lo que se pide | `NotFoundException` |
| `422` | La operación incumple una regla de negocio, también si choca con el estado actual de los datos (un duplicado, un estado que no lo permite). También al entrar con un usuario o una contraseña incorrectos | `BusinessRuleException`; al entrar, con los mensajes que fije la especificación de la aplicación: uno por campo (`email`, `contrasena`) o uno global |
| `500` | Un fallo inesperado | Cualquier otra excepción que no sea de Spring, con el mensaje global `ERROR_INTERNO` y su traza en `stacktrace` |

El resto de excepciones de Spring (un método HTTP no permitido, un tipo de contenido no admitido, una ruta que no existe...) se responden con su propio estado y un mensaje global.

En un error de regla de negocio pueden ir **varios mensajes a la vez**, uno por campo, cuando las reglas son independientes entre sí (un email y un DNI que ya existen), para que el formulario los muestre juntos.

Petición mal formada (`400`):

```json
{
  "data": null,
  "messages": [
    { "severity": "ERROR", "field": "fecha", "code": "FORMATO_INVALIDO", "message": "Debe tener el formato YYYY-MM-DD" },
    { "severity": "ERROR", "field": "nombre", "code": "OBLIGATORIO", "message": "Es obligatorio" }
  ]
}
```

Regla de negocio (`422`), con un aviso además del error:

```json
{
  "data": null,
  "messages": [
    { "severity": "ERROR", "field": "fecha", "code": "FECHA_POSTERIOR_AL_LIMITE", "message": "La fecha no puede ser posterior al 31/12/2026" },
    { "severity": "WARNING", "field": "codigoPostal", "label": "Codigo postal", "code": "CP_NO_VERIFICADO", "message": "No hemos podido verificar el código postal" }
  ]
}
```

Sin autenticar (`401`), con un mensaje global:

```json
{
  "data": null,
  "messages": [
    { "severity": "ERROR", "code": "NO_AUTENTICADO", "message": "Hay que identificarse" }
  ]
}
```

Fallo inesperado (`500`). Sigue el mismo envoltorio que el resto de respuestas, y su único mensaje lleva la traza de la excepción en `stacktrace`:

```json
{
  "data": null,
  "messages": [
    {
      "severity": "ERROR",
      "code": "ERROR_INTERNO",
      "message": "Ha ocurrido un error inesperado",
      "stacktrace": "java.lang.NullPointerException: ...\n\tat com.fpmislata.tienda.producto.internal.domain.service.ProductoService.guardar(ProductoService.java:42)\n\t..."
    }
  ]
}
```

## Preguntar quién está conectado

Una consulta que el cliente hace en condiciones normales **sin estar autenticado** no responde `401`: el `GET` de la sesión (`GET /api/Sesion`), que el front hace al abrir el login para saber si ya hay sesión, responde `200` con `data: null` si no la hay, y la sesión en `data` si la hay. Es una ruta pública solo para ese verbo; el resto de la API sigue con `401` ([Errores](#errores)). La razón es que el navegador pinta en rojo en la consola cualquier `4xx`, aunque el front lo trate, y eso ensucia (y hace fallar) los recorridos y los tests e2e (ADR-06 de [las decisiones](ADR.md)). Entrar con credenciales incorrectas es un `422` con sus mensajes ([Errores](#errores)).

## La lista `messages`

Va en las respuestas correctas y en las de error. Cada elemento es un `ResultMessage`, con el mismo nombre en el back y en el front. Todos sus campos son opcionales salvo `message`:

| Campo | Qué es |
|-------|--------|
| `severity` | `ERROR`: impide la operación y no se ha guardado nada. `WARNING`: por sí solo no la impediría, pero conviene revisarlo. `INFO`: solo informa. Si falta, es `ERROR` |
| `field` | Nombre del campo de la petición al que se refiere. Si falta, el mensaje es global |
| `label` | Nombre del campo tal como lo ve el usuario (`Codigo postal`), para mostrarlo junto al mensaje |
| `code` | Código fijo, en mayúsculas y con `_`. Es lo que mira el front para decidir algo |
| `message` | Texto para el usuario. Es el único obligatorio |
| `stacktrace` | La traza de la excepción. Solo va en el mensaje de un `500`; en el resto de respuestas no aparece nunca |

El back no escribe los campos opcionales que no tienen valor, y el front trata igual un campo que falta y uno que vale `null`.

Una respuesta correcta puede llevar `WARNING` e `INFO`, pero no `ERROR`, porque un `ERROR` impide la operación.

En un `400` por Bean Validation hay un mensaje por cada campo que falla, con un `code` fijo según la anotación y con el `message` de la propia anotación (`@NotBlank(message = "...")`), como cuenta [la arquitectura del back](back/arquitectura.md#validación-y-errores). Cada campo da un único mensaje.
