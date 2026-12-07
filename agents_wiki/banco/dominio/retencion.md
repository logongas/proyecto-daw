---
description: "Qué es una retención, cuándo se crea y cuándo se convierte en cargo"
---

# Retención

El dinero que VISA aparta de una cuenta al autorizar un cobro con tarjeta, hasta que le llega el cargo. Tiene el identificador de la operación de VISA, la fecha, el importe, la [tarjeta](tarjeta.md), el nombre del comercio (que manda VISA, y puede ser de otro banco) y la referencia de la tienda.

## Ciclo de vida

1. VISA pide retener el importe de un cobro. El banco de la tarjeta lo autoriza o lo deniega.
2. Si lo autoriza, **baja el disponible, pero no el saldo**, y no hay movimiento. El cliente la ve entre lo retenido de la cuenta y de la tarjeta.
3. Cuando llega el cargo de VISA de la misma operación, la retención desaparece y se convierte en el [movimiento](movimiento.md) del cargo, por el importe retenido, que baja el saldo.

Una retención **no caduca** y no se anula: solo desaparece con su cargo. El movimiento del cargo lleva la fecha de la retención, así cuenta en el [límite diario](tarjeta.md#límite-diario) del mismo día.

El banco recuerda cada retención que ha respondido, también las denegadas con su motivo y las que ya son cargo, para responder lo mismo si VISA la repite (ver [cobro con tarjeta](cobro-con-tarjeta.md#reglas)).

El cliente solo las consulta, en cada cuenta y en cada tarjeta: las crea VISA. El proceso completo está en [cobro con tarjeta](cobro-con-tarjeta.md).
