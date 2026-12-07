---
description: "Colas de RabbitMQ que lee y en las que publica el banco, con sus mensajes y records Java"
---

# Colas de RabbitMQ

`{banco}` es el código de este banco, que se lee de la fila del banco propio (ADR-05 de [`comun/ADR.md`](../ADR.md)); `{otroBanco}`, el del banco de destino, que va en el IBAN; `{CIF}`, el de la empresa, en mayúsculas, tal como lo guarda el banco.

## Escucha

| Cola | Quién la envía | Para qué |
|------|----------------|----------|
| `banco.tarjeta.cargo.{banco}` | VISA | Cargar en la cuenta de la tarjeta lo retenido |
| `banco.comercio.abono.{banco}` | VISA | Ingresar un cobro con tarjeta en la cuenta de un comercio |
| `banco.transferencia.orden.{banco}` | Otros bancos | Una transferencia a una cuenta de este banco, o la devolución de una |

## Publica

| Cola | A quién | Para qué |
|------|---------|----------|
| `banco.transferencia.orden.{otroBanco}` | Otros bancos | Una transferencia a una cuenta de otro banco |
| `comercio.transferencia.recibida.{CIF}` | Empresas | Avisar de que le ha llegado una transferencia |

## banco.tarjeta.cargo.{banco}

`idOperacion` es el de la retención que se convierte en cargo, por el importe retenido y con la fecha de la retención. Si no hay retención con ese `idOperacion` (tampoco si ya se cargó), el cargo se ignora.

```json
{ "idOperacion": "PAG-8891" }
```

```java
public record TarjetaCargo(String idOperacion) {
}
```

## banco.comercio.abono.{banco}

```json
{
  "idOperacion": "PAG-8891",
  "fuc": "123400017",
  "terminal": "001",
  "importe": 351.00,
  "referencia": "MP-PED-2026-0012"
}
```

`importe` es lo cobrado entero, sin comisión; `referencia`, el número de pedido de la tienda, que va en el movimiento, con la fecha de llegada. El abono se ignora si el banco no tiene ese `fuc`, si la `terminal` no es de ese comercio, si el comercio está de baja y su cuenta está cerrada (ADR-03 de [`comun/ADR.md`](../ADR.md)), o si ya se abonó ese `idOperacion`.

```java
public record ComercioAbono(String idOperacion, String fuc, String terminal, BigDecimal importe, String referencia) {
}
```

## banco.transferencia.orden.{banco}

El mismo mensaje se lee de la cola propia y se publica en la de `{otroBanco}`.

```json
{
  "id": "1234-2026-000871",
  "ibanOrigen": "ES3012340001700012345678",
  "nombreOrigen": "Muebles Pérez S.L.",
  "ibanDestino": "ES3656780001950087654321",
  "importe": 1250.00,
  "concepto": "IR-PED-2026-0042",
  "fecha": "2026-11-19T10:32:00"
}
```

`id` es el código del banco de origen y un número propio, único; `nombreOrigen`, el titular de la cuenta de origen; `concepto`, texto libre (normalmente el número de pedido o de factura), o `DEVOLUCION` y el id que se devuelve; `fecha`, cuándo se ordenó. El movimiento que deja en la cuenta de destino lleva la fecha en que llega, no esta.

Al leerla de la cola propia:

- Si ya llegó una con el mismo `id`, no se hace nada.
- Si su `importe` es cero o negativo, o le falta algún campo, se ignora: no se abona ni se devuelve, y se recuerda su `id` si lo trae.
- Si la cuenta de destino existe y está abierta, se abona, aunque el banco de origen no esté en la lista de bancos.
- Si no existe o está cerrada y no es una devolución, se publica una devolución en `banco.transferencia.orden.{código del ibanOrigen}` (si ese banco no está en la lista, no se publica nada). La devolución lleva: `id`, uno propio de este banco (`1234-2026-000872`); `ibanOrigen`, el `ibanDestino` de la que se devuelve; `nombreOrigen`, el nombre del banco propio; `ibanDestino`, el `ibanOrigen` de la que se devuelve; el mismo `importe`; `concepto`, `DEVOLUCION {id}`; y `fecha`, cuándo se devuelve.
- Si es una devolución (`concepto` empieza por `DEVOLUCION`) y su cuenta no existe o está cerrada, se ignora: una devolución no se devuelve.

```java
public record TransferenciaOrden(String id, String ibanOrigen, String nombreOrigen, String ibanDestino,
                                 BigDecimal importe, String concepto, LocalDateTime fecha) {
}
```

## comercio.transferencia.recibida.{CIF}

```json
{
  "id": "1234-2026-000869",
  "ibanDestino": "ES7912340001200000123456",
  "importe": 320.40,
  "nombreOrigen": "Muebles Pérez S.L.",
  "ibanOrigen": "ES3012340001700012345678",
  "concepto": "HG-PED-2026-0047",
  "fecha": "2026-11-12T09:05:00"
}
```

`ibanDestino` es la cuenta de la empresa en la que ha entrado; `concepto`, el número de pedido que paga, con el que la empresa busca el pedido.

```java
public record TransferenciaRecibida(String id, String ibanDestino, BigDecimal importe, String nombreOrigen,
                                    String ibanOrigen, String concepto, LocalDateTime fecha) {
}
```
