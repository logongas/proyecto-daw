---
description: "Autenticación, permisos y API key"
---

# Seguridad

Lo que exige la especificación. Todavía no está decidido cómo se implementa.

## Quién entra y cómo

| Quién | Dónde | Con qué |
|-------|-------|---------|
| Cliente | Banca online | DNI o CIF y contraseña |
| Trabajador | Panel | Email y contraseña |
| Empresa | API HTTP (rutas de empresas) | Cabecera `X-API-Key` con la clave de la empresa |
| VISA | API HTTP (`/api/visa/...`) | Cabecera `X-API-Key` con la API key de VISA |

- Al **cuarto intento fallido** de login se bloquea el acceso del cliente, guardando la fecha. Solo lo desbloquea un trabajador. La especificación solo prevé el bloqueo para clientes.
- Al trabajador no se le bloquea el acceso por fallar al entrar. Si no entra, el mensaje dice qué falla: que no hay ningún trabajador con ese email o que la contraseña no es correcta.
- El primer trabajador, con email `admin@bancomislata.es` y contraseña `admin1234`, existe al instalar (ADR-02 de [`comun/ADR.md`](../comun/ADR.md)). Los demás los da de alta otro trabajador.
- El trabajador queda conectado hasta que sale. Sin un trabajador conectado, cualquier pantalla del panel lleva a «Entrar al panel».
- El cliente, para cambiar su contraseña, tiene que escribir la actual. La de un trabajador la cambia cualquier trabajador en su detalle, sin pedir la actual.

## Permisos

- Un cliente solo opera con sus cuentas, tarjetas y comercios. Los comercios, solo las empresas.
- Un trabajador consulta lo de los clientes sin cambiarlo, salvo desbloquear el acceso, crear la API key y autorizar o rechazar límites.
- Un trabajador da de alta, modifica y da de baja a cualquier trabajador, pero no se da de baja a sí mismo: así el panel nunca se queda sin trabajadores. La baja borra el trabajador, que ya no puede entrar.

## API key

- La crea un trabajador desde el panel; crear otra sustituye a la anterior.
- VISA no es un cliente: su API key es una sola y pública para todo el proyecto, la misma en todos los bancos, y está en la fila del banco propio (ADR-04 y ADR-05 de [`comun/ADR.md`](../comun/ADR.md)). No la crea ni la ve un trabajador.
- Las rutas `/api/visa/...` solo aceptan la API key de VISA; las demás, solo las de las empresas. Si falta o no vale para la ruta: `401` sin cuerpo.
- El bloqueo del acceso a la banca online no afecta a la API key.
- En el wireframe del panel tiene la forma `bm_7f3c2a91e04b4d6f9a21c8d5e6b0f417`.
- Una empresa solo accede a sus cuentas: si no, `422` con `CUENTA_AJENA`.

Entre bancos no hay claves.
