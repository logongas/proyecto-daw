---
description: Las pantallas del banco que están hechas, qué enseña cada una y qué pasa al usar sus botones, desde la portada hasta el CRUD de trabajadores, y cómo se enseñan los mensajes en todas
---

# Pantallas del banco

El recorrido que hay hecho: la portada, la entrada al panel, el panel con su menú lateral y la gestión de los trabajadores. Los clientes, las cuentas, las tarjetas y el resto del menú del panel todavía no tienen pantallas.

## Páginas del tema

- [Portada y entrada al panel](acceso.md): la portada pública, «Entrar al panel» con sus mensajes por campo, y salir.
- [Panel](panel.md): la pantalla principal con la cabecera, el menú lateral con sus opciones activas y desactivadas, y la bienvenida.
- [Trabajadores](trabajadores.md): el listado, el detalle en modo new y edit, las validaciones con sus textos y el borrado con confirmación.

## Cómo se recorren

```
Portada ──"Acceso de trabajadores"──▶ Entrar al panel ──"Entrar"──▶ Panel (bienvenida)
                                                                      │  "Trabajadores"
                                                                      ▼
                                      Listado ──"Nuevo trabajador" / una fila──▶ Detalle ──"Borrar"──▶ Confirmación
```

«Salir», en el menú del panel, vuelve a la portada. Sin nadie conectado, cualquier pantalla del panel lleva a «Entrar al panel».

## Reglas que valen para todas las pantallas

- **Los mensajes salen en un solo panel**, normalmente abajo, junto a los botones, y no junto a cada campo. Son las validaciones que fallan —tanto las que comprueba la pantalla antes de pedir nada al servidor como las que responde el servidor— y cualquier otro aviso, todos con el mismo formato. Si una validación falla, lo escrito se conserva.
- **El detalle de algo es siempre un diálogo encima de su listado**, que sigue detrás. Tiene dos modos: «new», para dar de alta, y «edit», para ver y cambiar uno que existe. El mismo botón «Guardar» sirve en los dos modos; si va bien, el diálogo se cierra y se ve el listado al día, sin ningún mensaje.
- **Antes de borrar** (y de cualquier acción que haya que confirmar) sale un diálogo de confirmación encima de la pantalla desde la que se pidió: solo una pregunta con «Cancelar» y «Aceptar». Se cierra siempre al pulsar cualquiera de los dos y no lleva panel de mensajes; la × y la tecla Escape equivalen a «Cancelar». Si la acción falla, el mensaje sale en el panel de la pantalla desde la que se pidió, que sigue abierta.
- **Todo diálogo** tiene una × arriba a la derecha y se cierra también con Escape, sin hacer nada. **Pulsar fuera de un diálogo no lo cierra**, para no perder lo escrito.
- Las fechas se enseñan como `dd/MM/yyyy`.
- Las opciones que todavía no tienen funcionalidad se ven desactivadas y no hacen nada; no hay avisos de «en construcción».
