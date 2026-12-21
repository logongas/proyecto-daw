---
description: La portada pública del banco, la pantalla Entrar al panel con sus mensajes por campo y el botón Salir
---

# Portada y entrada al panel

## Portada

Es la primera pantalla del banco y es pública. Enseña:

- El título «Banco Mislata» y, a su lado, el enlace «Acceso de trabajadores», que lleva a «Entrar al panel».
- Un texto de lo que ofrece el banco: «Qué ofrece el banco: cuentas sin comisiones, tarjetas y transferencias a otros bancos».
- Los botones «Hazte cliente» y «Entrar», **desactivados**: son de la banca online de los clientes, que todavía no está hecha.

## Entrar al panel

Pide el **Email** y la **Contraseña** y tiene dos botones, «Cancelar» (vuelve a la portada) y «Entrar». Se envía también con la tecla Intro.

Si algo falla, no se entra y los mensajes salen en el panel de mensajes, abajo. El email y la contraseña escritos se conservan:

| Qué pasa | Mensaje |
|----------|---------|
| El email está vacío | Escribe el email |
| La contraseña está vacía | Escribe la contraseña |
| No hay ningún trabajador con ese email | No hay ningún trabajador con ese email |
| La contraseña no es la del trabajador | La contraseña no es correcta |

Cada fallo tiene su mensaje, en vez de uno genérico: el motivo está en el [ADR-07](../../comun/ADR.md). No hay bloqueo por intentos fallidos.

Si las credenciales son correctas, se abre la sesión y se pasa al [panel](panel.md). Quien ya tiene una sesión abierta y vuelve a «Entrar al panel» va directamente al panel.

## Salir

La opción «Salir» del menú del [panel](panel.md) cierra la sesión y lleva a la portada.
