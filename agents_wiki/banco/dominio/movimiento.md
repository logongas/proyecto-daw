---
description: "Qué es un movimiento, de dónde sale y qué datos guarda cada clase"
---

# Movimiento

Cada entrada o salida de dinero de una [cuenta](cuenta.md). Nadie los crea a mano: salen de la apertura de la cuenta, de las [transferencias](transferencia.md) y de los [cobros con tarjeta](cobro-con-tarjeta.md).

Todos guardan la **fecha**, el **concepto**, el **importe** y el **saldo que deja**. La fecha es la de cuando se aplica, salvo en el cargo, que lleva la de su retención. Consecuencia conocida y aceptada: el saldo que deja un cargo se calcula cuando llega, así que, ordenados por fecha, los saldos de los movimientos pueden no ir seguidos. Además, según su clase:

| Clase | Guarda |
|-------|--------|
| Saldo inicial | Nada más: son los 1.000 € con los que se abre la cuenta |
| Cargo | El identificador de la operación de VISA, la tarjeta, el nombre del comercio y la referencia de la tienda (`MP-PED-2026-0012`), que es lo que el cliente reconoce |
| Abono | El identificador de la operación de VISA, la terminal y la referencia |
| Transferencia enviada | El nombre del destinatario, el IBAN de destino, el concepto de la transferencia como referencia y la transferencia de la que sale |
| Transferencia recibida | El nombre del ordenante, su IBAN y el concepto de la transferencia como referencia |

Una [devolución](transferencia.md#a-otro-banco) llega como una transferencia recibida más.

La **referencia** es lo que identifica el movimiento para el cliente o su aplicación: la de la tienda en un cargo o un abono, y el concepto original (el número de pedido que paga una empresa) en una transferencia. El saldo inicial no tiene.

Ejemplos de concepto, tal como se ven en las pantallas:

- `Saldo inicial`
- `Tarjeta 4111…1111 · Muebles Pérez · MP-PED-2026-0012`
- `Cobro con tarjeta · VISA PAG-8891 · terminal 001`
- `Transferencia a Juan Pérez · Cena de cumpleaños`
- `Transferencia de Juan Pérez · Entradas del concierto`

El cliente ve los movimientos de una cuenta entre dos fechas y el detalle de cada uno, y los descarga en PDF.
