---
description: "Las palabras propias del back y qué significan: sesión, sesión actual y trabajador conectado"
---

# Glosario del back

- **Sesión**: quién está conectado al panel. No se guarda en la base de datos: vive en un token JWT dentro de la cookie `sesion`. Es también el recurso `/api/Sesion` y el modelo `Sesion` del módulo `sesion` (tipo de usuario, id, nombre y apellidos).
- **Sesión actual**: la `SesionActual` (`shared.security`) que el filtro deja en la petición cuando la sesión es válida; lleva solo el tipo de usuario y su id. Los controllers la leen con `@RequestAttribute`.
- **Trabajador conectado**: el trabajador de la sesión actual. Es el que no puede darse de baja a sí mismo.
