---
description: "Qué es una tarjeta, sus estados y su límite diario"
---

# Tarjeta

Ligada a una [cuenta](cuenta.md): lo que se paga con ella se resta de esa cuenta. Tiene número (16 dígitos), caducidad (mes y año), CVV (3 dígitos), estado, límite diario y, si lo hay, el **límite pedido** y la fecha en que se pidió. Con ella el cliente paga en las tiendas a través de VISA.

Su número empieza por el BIN: 6 dígitos que empiezan por 4 y no se repiten entre bancos. El de Banco Mislata está en los datos del banco propio (`411111` en los ejemplos; ver [banco](banco.md#el-banco-propio)). VISA los tiene apuntados y así sabe de qué banco es cada tarjeta. Los 9 dígitos siguientes son al azar y el último es el dígito de control de Luhn, como en una tarjeta real. El número no se repite: si sale uno que ya existe, se genera otro.

La caducidad se escribe `MM/AA` (`12/28`), como la manda VISA.

## Pedir y consultar

- El cliente la pide para una de sus cuentas abiertas y la tiene al momento, sin aprobación: número, caducidad y CVV se generan solos, con un límite diario de **3.000 €**. La caducidad es a los **5 años** de crearla.
- Una cuenta puede tener varias tarjetas.
- En su detalle ve el número, la caducidad, el CVV, el límite diario, lo retenido y los cargos hechos con ella.

## Estados

| Estado | Pagos nuevos | Puede pasar a |
|--------|--------------|---------------|
| Activa | Sí | Bloqueada, cancelada |
| Bloqueada | No | Activa, cancelada |
| Cancelada | No | Ningún otro: es para siempre |

- Solo el cliente cambia el estado: la bloquea si no la encuentra y la desbloquea cuando aparece. Cancelarla se confirma antes.
- Al cerrar su cuenta, la tarjeta se cancela sola.
- Al cancelarla, a mano o al cerrar su cuenta, deja de tener límite pedido.
- En una tarjeta bloqueada o cancelada, lo ya retenido se carga igual.
- La caducidad no es un estado: una tarjeta caducada sigue activa, pero VISA no puede retener con ella (ver [cobro con tarjeta](cobro-con-tarjeta.md)).

## Límite diario

Lo que se puede pagar con la tarjeta en un **día natural**: se suman las retenciones y los cargos de la tarjeta de ese día. Un cargo cuenta en el día de su retención, que es la fecha de su movimiento: así un mismo cobro no cuenta en dos días.

- El cliente lo sube o lo baja al momento entre **0 €** y **5.000 €**. Con 0 € no se puede pagar nada con ella.
- Si pide más, sin máximo, la tarjeta sigue con su límite y guarda el **límite pedido**, pendiente de que lo autorice un trabajador.
  - Si lo autoriza, el límite pedido pasa a ser su límite.
  - Si lo rechaza, se queda el que tenía.
  - En los dos casos deja de haber límite pedido.
- Si el cliente cambia el límite mientras tiene uno pedido, el cambio nuevo sustituye al pedido, con la fecha en que se pide el nuevo.
- Si el límite que pone es el mismo que ya tiene, no cambia nada, sea cual sea el importe; si había un límite pedido, desaparece.
- Si el trabajador va a autorizar o rechazar un límite pedido que ya no existe (el cliente lo ha cambiado o la tarjeta se ha cancelado), no se hace nada y se le avisa.
