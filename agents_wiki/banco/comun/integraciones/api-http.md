---
description: "Rutas HTTP que llaman VISA y las empresas, con peticiones, respuestas, motivos de rechazo y records Java"
---

# API HTTP

Se llama por Internet con la cabecera `X-API-Key`: en las rutas de las empresas, la que un trabajador le ha creado a cada empresa cliente; en las de VISA, la API key de VISA, que es una sola para todo el proyecto y no es la de ningún cliente (ADR-04 de [`comun/ADR.md`](../ADR.md)). Las reglas están en [TEMA.md](TEMA.md#reglas).

| Ruta | Quién | Para qué |
|------|-------|----------|
| `GET /api/cuentas/{iban}/movimientos?desde={fecha}` | Empresas | Movimientos de una de sus cuentas desde una fecha |
| `POST /api/transferencias` | Empresas | Ordenar una transferencia desde una de sus cuentas |
| `GET /api/visa/comercios/{fuc}` | VISA | Comprobar que el comercio existe y sacar su nombre y terminales |
| `POST /api/visa/tarjetas/retenciones` | VISA | Retener el importe de un cobro; el banco autoriza o deniega |

Los rechazos de las rutas de empresas son un `422` con este cuerpo:

```java
public record Rechazo(String motivo) {
}
```

## GET /api/cuentas/{iban}/movimientos?desde={fecha}

```text
GET /api/cuentas/ES3012340001700012345678/movimientos?desde=2026-11-11
```

`desde` es una fecha `AAAA-MM-DD` y el movimiento de ese día ya entra. Si falta, se devuelven todos los movimientos de la cuenta; si está mal formada, `400` sin cuerpo.

**200**: del más antiguo al más reciente; el importe, en negativo si sale dinero.

```json
[
  {
    "fecha": "2026-11-11T10:32:00",
    "concepto": "Cobro con tarjeta · VISA PAG-8891 · terminal 001",
    "referencia": "MP-PED-2026-0012",
    "importe": 351.00,
    "saldo": 9800.00
  },
  {
    "fecha": "2026-11-12T09:05:00",
    "concepto": "Transferencia a Fábrica Hermanos García S.L. · HG-PED-2026-0047",
    "referencia": "HG-PED-2026-0047",
    "importe": -320.40,
    "saldo": 9479.60
  }
]
```

`referencia` es el número de pedido al que corresponde: la referencia de la tienda en un cargo o un abono, el concepto original en una transferencia enviada o recibida y `null` en el saldo inicial. `saldo` es el de la cuenta después del movimiento. El controlador devuelve una `List<Movimiento>`:

```java
public record Movimiento(LocalDateTime fecha, String concepto, String referencia,
                         BigDecimal importe, BigDecimal saldo) {
}
```

**422**: `{ "motivo": "CUENTA_AJENA" }` si la cuenta no existe o no es de la empresa de la API key. De una cuenta cerrada se pueden consultar los movimientos.

## POST /api/transferencias

```json
{
  "ibanOrigen": "ES3012340001700012345678",
  "ibanDestino": "ES3656780001950087654321",
  "nombreDestino": "Imprenta Ruzafa S.L.",
  "importe": 1250.00,
  "concepto": "IR-PED-2026-0042"
}
```

`ibanOrigen` es una cuenta de la empresa; `ibanDestino`, de este banco o de otro; `importe`, en euros y mayor que cero; `concepto`, texto libre que el banco no interpreta: normalmente el número de pedido que se paga, tal cual, o el de la factura si no hay pedido.

```java
public record OrdenTransferencia(String ibanOrigen, String ibanDestino, String nombreDestino,
                                 BigDecimal importe, String concepto) {
}
```

**200**: la transferencia ya está hecha. `{ "id": "1234-2026-000871" }`

```java
public record TransferenciaHecha(String id) {
}
```

**422**: el banco no la acepta. `{ "motivo": "SALDO_INSUFICIENTE" }`. Se comprueba en este orden y se responde con el primer motivo que falla, sin hacer nada:

| Motivo | Cuándo |
|--------|--------|
| `CUENTA_AJENA` | Falta `ibanOrigen`, o la cuenta de origen no existe o no es de la empresa de la API key |
| `CUENTA_CERRADA` | La cuenta de origen está cerrada. Solo se usa para la de origen |
| `DATOS_INCOMPLETOS` | Falta `nombreDestino` o `concepto` (ausente, `null` o vacío) |
| `IBAN_INCORRECTO` | Falta `ibanDestino`, o no es válido (`ES` y 22 dígitos, con control módulo 97), o es el de la propia cuenta de origen, o es de este banco y la cuenta no existe o está cerrada |
| `IMPORTE_INCORRECTO` | Falta el importe, o es cero o negativo |
| `SALDO_INSUFICIENTE` | El disponible de la cuenta de origen (el saldo menos lo retenido) no llega al importe |

La especificación solo da `CUENTA_AJENA`, `IBAN_INCORRECTO`, `IMPORTE_INCORRECTO` y `SALDO_INSUFICIENTE`. `CUENTA_CERRADA` y `DATOS_INCOMPLETOS`, y los casos de datos que faltan, de IBAN de destino igual al de origen y de cuenta de destino cerrada, son ampliaciones. Las empresas enseñan tal cual el motivo de un `422`, así que no les cambia nada.

## GET /api/visa/comercios/{fuc}

```text
GET /api/visa/comercios/123400017
```

**200**: `nombre` es el que pone VISA en el movimiento del cliente.

```json
{
  "fuc": "123400017",
  "nombre": "Muebles Pérez",
  "terminales": ["001", "002"]
}
```

```java
public record ComercioVisa(String fuc, String nombre, List<String> terminales) {
}
```

**404** sin cuerpo: el banco no tiene ese comercio (también si está dado de baja).

## POST /api/visa/tarjetas/retenciones

```json
{
  "idOperacion": "PAG-8891",
  "tarjeta": {
    "numero": "4111111111111111",
    "caducidad": "12/28",
    "cvv": "123"
  },
  "importe": 351.00,
  "comercio": {
    "fuc": "123400017",
    "terminal": "001",
    "nombre": "Muebles Pérez"
  },
  "referencia": "MP-PED-2026-0012"
}
```

`idOperacion` es el id del pago en VISA (si se repite, no se vuelve a comprobar ni a retener y se responde lo mismo que la primera vez, también si fue `DENEGADO` o si ya es cargo); `caducidad` es mes/año; `comercio` y `referencia` (número de pedido de la tienda) se guardan para el movimiento del cargo.

```java
public record Retencion(String idOperacion, Tarjeta tarjeta, BigDecimal importe,
                        Comercio comercio, String referencia) {

    public record Tarjeta(String numero, String caducidad, String cvv) {
    }

    public record Comercio(String fuc, String terminal, String nombre) {
    }
}
```

**200**, tanto si autoriza como si deniega:

```text
{ "estado": "AUTORIZADO" }
{ "estado": "DENEGADO", "motivo": "SALDO_INSUFICIENTE" }
```

```java
public record RespuestaRetencion(String estado, String motivo) {
}
```

Con `AUTORIZADO`, `motivo` es `null`. Motivos de `DENEGADO`. `IMPORTE_INCORRECTO` es un **cambio pendiente de acordar con VISA**: no está entre los motivos de la especificación de VISA, y hasta que los profesores lo añadan VISA lo tratará como una respuesta fuera del contrato (`BANCO_NO_DISPONIBLE`). Ver ADR-01 de [`comun/ADR.md`](../ADR.md).

| Motivo | Cuándo |
|--------|--------|
| `IMPORTE_INCORRECTO` | El importe es cero o negativo (pendiente de acordar con VISA) |
| `TARJETA_INEXISTENTE` | El banco no tiene esa tarjeta |
| `TARJETA_CADUCADA` | La caducidad enviada no es la de la tarjeta, o su mes ya ha pasado |
| `TARJETA_BLOQUEADA` | El cliente la ha bloqueado o cancelado |
| `CVV_INCORRECTO` | El CVV no coincide |
| `SALDO_INSUFICIENTE` | El disponible de la cuenta de la tarjeta no llega al importe |
| `LIMITE_SUPERADO` | Con este importe se pasa el límite diario de la tarjeta |
