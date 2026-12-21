---
description: "Decisiones que afectan solo al back: la sesión en una cookie HttpOnly con un JWT sin caducidad y GET /api/Sesion, que sin sesión responde 200 con data null, para saber quién está conectado"
---

# Decisiones del back

## ADR-01 · La sesión es un JWT HS256 sin caducidad en una cookie HttpOnly

**Contexto:** la especificación pide que el trabajador quede conectado hasta que pulse «Salir», que la sesión no se guarde en la base de datos y que el token lleve el id y el tipo (`TRABAJADOR` o `CLIENTE`) del usuario. Hay que decidir dónde viaja el token y cómo se comprueba.
**Decisión:** el back crea un JWT firmado con HS256 con una clave del servidor (`banco.jwt.clave`), con los claims `idUsuario` y `tipoUsuario` y sin `exp`, y lo manda en la cookie `sesion` (`HttpOnly`, `SameSite=Strict`, `Path=/`, sin `Max-Age`). Un filtro propio protege `/api`: comprueba la firma, el tipo y que el usuario sigue existiendo en la base de datos, en cada petición.
**Alternativas descartadas:** guardar el JWT en `localStorage` y mandarlo en `Authorization`, porque la especificación pide una cookie y un script puede leer `localStorage` (con `HttpOnly` no); un token con fecha de caducidad y renovación, porque la especificación pide que no caduque; una tabla de sesiones, porque la sesión no se guarda en la base de datos.
**Consecuencias:** un token robado vale hasta que cambie la clave del servidor (cambiarla cierra todas las sesiones) o se dé de baja al trabajador. Como el filtro consulta al trabajador en cada petición, darlo de baja le quita la sesión al instante. La cookie solo viaja al mismo origen: por eso el front se sirve con un proxy a `/api` y no hay CORS. Se aplica en [seguridad](seguridad.md#la-sesión-del-trabajador).

## ADR-02 · El front pregunta quién está conectado con GET /api/Sesion

**Contexto:** la cabecera del panel enseña el nombre del trabajador conectado, y el front tiene que saber al cargar cualquier pantalla si hay sesión. La cookie es `HttpOnly`, así que el front no puede leerla ni decodificar el token.
**Decisión:** `GET /api/Sesion` devuelve la sesión del trabajador de la cookie (tipo, id, nombre y apellidos), o `200` con `data` a `null` si no hay sesión válida. El filtro deja pasar esa ruta sin sesión y el controller decide. Entrar (`POST`) devuelve la misma respuesta y salir (`DELETE`) es una ruta pública que borra la cookie aunque no haya sesión.
**Alternativas descartadas:** poner el nombre en una cookie legible por el front, porque duplica el dato y puede quedar desfasado; decodificar el JWT en el front, porque exige que no sea `HttpOnly`; que `DELETE` exija sesión, porque salir con una cookie ya inválida daría un error absurdo; que `GET` sin sesión responda `401`, porque preguntar «¿quién soy?» al abrir `/entrar` es lo normal y el navegador pinta todo `4xx` como error en la consola (ADR-06 de [`comun/ADR.md`](../../comun/ADR.md)).
**Consecuencias:** una llamada más al cargar el panel. El `data: null` de `GET /api/Sesion` es la señal de «no hay sesión» para el guard del front. Se aplica en la [API](../comun/api.md#sesion).
