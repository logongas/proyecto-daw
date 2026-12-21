---
description: "Las palabras propias del front del banco y qué significan: marco, panel, zona pública y privada, opción desactivada y sesión"
---

# Glosario del front

- **Marco**: el componente de `shared/common/` que coloca la cabecera y el menú alrededor de las pantallas de una zona privada. El del banco es `main-layout`, la ruta `/panel`.
- **Opción desactivada**: una entrada del menú lateral sin funcionalidad todavía. Es un `mat-list-item` con `[disabled]="true"`, en gris y sin ratón; no navega ni recibe el foco.
- **Panel**: en el front, el marco `main-layout` con su cabecera, su menú lateral y sus pantallas hijas (`/panel/...`). Es la zona privada de los trabajadores; el negocio lo explica el [glosario del dominio](../dominio/glosario.md).
- **Sesión**: lo que `SesionService` sabe de quién está conectado, copia de lo que responde `GET /api/Sesion`. No es la cookie, que el front no puede leer.
- **Zona pública**: las rutas que ve cualquiera, fuera de todo marco: la portada (`/`) y el login (`/entrar`).
- **Zona privada**: las rutas con `authGuard` y su marco. Hoy solo el panel (`/panel`).
