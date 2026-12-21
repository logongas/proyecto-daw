---
description: "Decisiones de front y back que valen para todas las aplicaciones: excepciones comunes con un estado cada una, rutas de la API con el nombre de la clase que devuelven y todas las respuestas, también las de error, en un envoltorio con datos y mensajes"
---

# Decisiones comunes

## ADR-02 · Los errores son excepciones comunes, una por estado, con una lista de mensajes

**Contexto:** el back tiene que decirle al front qué ha fallado de forma que el front pueda decidir qué hacer, y a veces hay varios mensajes a la vez, algunos solo avisos.
**Decisión:** excepciones comunes en `shared.exception`, una por estado: `InvalidRequestException` (la petición está mal formada, `400`), `NotFoundException` (no existe lo que se pide, `404`) y `BusinessRuleException` (se incumple una regla de negocio, también si choca con el estado actual de los datos, como un duplicado o un estado que no lo permite, `422`). Cada una lleva una lista de `ResultMessage` (`severity`, `field`, `label`, `code`, `message` y, solo en un `500`, `stacktrace`), como describe [la API](api.md#la-lista-messages). Los fallos de Bean Validation se responden como un `400` más, las excepciones propias de Spring, con su estado, y cualquier otra excepción, como un `500` con el mismo envoltorio y la traza en `stacktrace`.
**Alternativas descartadas:** una excepción por cada error (`ProductoNotFoundException`): cada una lleva un solo mensaje, no puede acompañarlo de avisos y cada módulo repite las mismas. Responder `400` también a las reglas de negocio: el front no distingue una petición mal hecha de una operación que el negocio no permite.
**Consecuencias:** el negocio nunca lanza `InvalidRequestException` ni sabe de HTTP, y los módulos no tienen excepciones propias. El front decide por el `code` de cada mensaje, no por el texto.

## ADR-04 · El recurso de una ruta de la API es el nombre de la clase del dominio que devuelve

**Contexto:** las rutas de la API (`/api/<Recurso>`) necesitan una forma fija de nombrar el recurso.
**Decisión:** el recurso es el mismo nombre que la clase Java del dominio que devuelve (`Producto` → `/api/Producto`, `LineaPedido` → `/api/LineaPedido`). Por eso va en singular y en PascalCase, que es la norma de Java para las clases, como cuenta [la API](api.md#rutas).
**Alternativas descartadas:** plural y kebab-case (`/api/productos`, `/api/lineas-pedido`), como las URL del navegador: obliga a traducir cada nombre de clase y a decidir cada plural, y la ruta deja de decir qué clase devuelve.
**Consecuencias:** las rutas de la API y las URL del navegador tienen formas distintas (`/api/Producto/7` y `/productos/7`). El controller y la carpeta de `api/` del front llevan el mismo nombre (`ProductoController`, `api/producto/`).

## ADR-05 · Todas las respuestas de la API, también las de error, van en un envoltorio con `data` y `messages`

**Contexto:** front y back necesitan un único formato de respuesta. Una operación correcta también puede tener avisos para el usuario (un `WARNING` o un `INFO`), por ejemplo que no se ha podido verificar el código postal aunque se haya guardado, y un error puede llevar varios mensajes a la vez.
**Decisión:** toda respuesta de la API, correcta (`2xx`) o de error (`4xx` y `5xx`), lleva siempre el mismo envoltorio con `Content-Type: application/json`: `data` con los datos (`null` en un error) y `messages` con la lista de `ResultMessage`, vacía si no hay ninguno, como describe [la API](api.md#respuestas).
**Alternativas descartadas:** devolver solo los datos y que los avisos solo puedan ir junto a un error: el usuario no se entera de un aviso cuando la operación sale bien. Poner `messages` solo en los DTO que lo necesitan: cada endpoint tendría una forma distinta y el front no podría leerlos siempre igual. Los errores con RFC 9457 (Problem Details, `application/problem+json`, `ProblemDetail` de Spring): serían dos formatos distintos para leer los mensajes, uno para las respuestas correctas y otro para los errores, y sus `title` y `status` no dicen nada que no digan ya el estado HTTP y los mensajes.
**Consecuencias:** el front lee siempre los datos de `data` y los mensajes de `messages`, también en los errores. Una respuesta sin datos lleva `data: null`, por lo que no se usa `204`. Las rutas que llaman otras aplicaciones no llevan el envoltorio: responden lo que fije la especificación, también en sus errores, salvo los de los filtros de autenticación, que siempre usan el envoltorio.

## ADR-06 · Preguntar quién está conectado sin sesión responde 200 con `data: null`, no 401

**Contexto:** el front no puede leer la cookie de sesión (`HttpOnly`), así que al abrir cualquier pantalla pregunta al back quién está conectado. Sin sesión es lo normal (la portada, el login). Con un `401` el front lo trata sin problema, pero el navegador pinta todo `4xx` como `[ERROR] Failed to load resource` en la consola, y los recorridos y los tests e2e exigen una consola limpia salvo lo que el escenario provoca.
**Decisión:** el `GET` de la sesión es una ruta que el filtro de autenticación deja pasar aunque no haya sesión válida y responde `200` con `data: null` si no hay sesión. Los `4xx` se reservan para lo que de verdad es un fallo (una ruta protegida sin sesión, una regla de negocio, un formato mal). Se aplica en [la API](api.md#preguntar-quién-está-conectado).
**Alternativas descartadas:** responder `401` y dejar que los tests ignoren ese error concreto: cada recorrido y cada test e2e tendrían que saber que ese `401` es «normal», y un `401` real en esa ruta quedaría escondido. Que el front deduzca la sesión de otra forma (una cookie legible que duplique el dato, decodificar el JWT en el cliente): puede quedar desfasada y obliga a que la cookie no sea `HttpOnly`.
**Consecuencias:** el filtro tiene una excepción por ruta y verbo, que cada aplicación documenta. El front trata `data: null` como «sin sesión» y sigue tratando cualquier error de esa ruta (el back parado) igual.
