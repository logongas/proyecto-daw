---
description: "Pantallas de listado, petición, detalle y cancelación de tarjetas"
---

# Pantallas de tarjetas

A una tarjeta se llega desde el listado de mis tarjetas o desde el detalle de su cuenta.

| Pantalla | Ruta | Contenido | Botones → destino |
|----------|------|-----------|-------------------|
| [Listado de mis tarjetas](assets/listado-de-mis-tarjetas.png) | `/tarjetas` | Número, estado, caducidad, cuenta y límite diario | Fila → detalle (edición); «Pedir tarjeta» → detalle (creación) |
| [Detalle de la tarjeta (creación)](assets/detalle-de-la-tarjeta-creacion.png) | `/tarjetas/nueva` | Campo: cuenta, entre las cuentas abiertas del cliente | «Pedir tarjeta» → detalle (edición) |
| [Detalle de la tarjeta (edición)](assets/detalle-de-la-tarjeta-edicion.png) | `/tarjetas/{número}` | Número, caducidad, CVV, estado, cuenta y, si lo hay, límite pedido pendiente de autorizar. Campo: límite diario, con el aviso «De 0 € a 5.000 € el límite cambia al momento; por encima, queda pendiente de autorizar» | «Guardar»; «Bloquear» o «Desbloquear» según el estado, ahí mismo; «Cancelar la tarjeta» |
| [Cancelar la tarjeta](assets/cancelar-la-tarjeta.png) | `/tarjetas/{número}/cancelar` | La tarjeta y el aviso «Una tarjeta cancelada no se puede volver a usar» | «Cancelar la tarjeta» → detalle |

Al pulsar «Guardar» con un límite diario:

- Igual al que ya tiene, sea cual sea: no cambia, y si había un límite pedido, desaparece.
- Otro de 0 € a 5.000 €: pasa a ser el límite diario al momento, y si había un límite pedido, desaparece.
- Otro de más de 5.000 €: el límite diario no cambia y el importe queda como límite pedido, con la fecha de ahora, en lugar del que hubiera.

Una tarjeta cancelada ya no tiene campos ni botones, ni límite pedido: al cancelarla desaparece.

## Listados del detalle de la tarjeta

| Listado | Columnas | Fila → destino |
|---------|----------|----------------|
| Retenciones | Fecha, comercio, referencia e importe | Detalle de la retención |
| Cargos | Fecha, comercio, referencia e importe | Detalle del movimiento |

## Validaciones y mensajes

| Pantalla | Se comprueba | Mensaje |
|----------|--------------|---------|
| Detalle de la tarjeta (creación) | Se ha elegido una cuenta abierta del cliente | «Elige una cuenta abierta». Si no tiene ninguna: «No tienes cuentas abiertas» |
| Detalle de la tarjeta (edición) | El límite diario es un importe de 0 € o más | «El límite diario no puede ser negativo» |
