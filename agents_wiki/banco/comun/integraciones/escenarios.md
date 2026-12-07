---
description: "Qué le llega al banco y qué hace en cada caso, cuando todo va bien"
---

# Escenarios

## 1. Cobro con tarjeta

![Escenario 1](assets/integracion-escenario-1.png)

1. El banco de la **tienda** recibe de VISA `GET /api/visa/comercios/{fuc}`: responde con el nombre de la tienda y sus terminales.
2. El banco del que **paga** recibe de VISA `POST /api/visa/tarjetas/retenciones`: retiene el importe y responde `AUTORIZADO`.
3. El banco del que **paga** lee de `banco.tarjeta.cargo.{banco}`: convierte la retención en un cargo en su cuenta.
4. El banco de la **tienda** lee de `banco.comercio.abono.{banco}`: ingresa el importe en la cuenta en la que cobra la tienda.

Si la tienda y el que paga son del mismo banco, ese banco hace los cuatro pasos. El cobro visto desde VISA y la tienda está en la especificación de [VISA](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:visa).

## 2. Una empresa paga por transferencia a una cuenta del mismo banco

![Escenario 2](assets/integracion-escenario-2.png)

1. Recibe `POST /api/transferencias`: resta el importe de la cuenta de origen y responde con el id.
2. Suma el importe en la cuenta de destino.
3. Si el titular del destino es una empresa, publica en `comercio.transferencia.recibida.{CIF}`.

## 3. Una empresa paga por transferencia a una cuenta de otro banco

![Escenario 3](assets/integracion-escenario-3.png)

1. Recibe `POST /api/transferencias`: resta el importe de la cuenta de origen y responde con el id.
2. Publica en `banco.transferencia.orden.{otroBanco}`. Ese banco suma el importe en la cuenta de destino (escenario 4).

## 4. Llega una transferencia de otro banco

![Escenario 4](assets/integracion-escenario-4.png)

1. Lee de `banco.transferencia.orden.{banco}`: suma el importe en la cuenta de destino.
2. Si el titular es una empresa, publica en `comercio.transferencia.recibida.{CIF}`.

## 5. Una empresa consulta sus transferencias

![Escenario 5](assets/integracion-escenario-5.png)

1. Recibe `GET /api/cuentas/{iban}/movimientos?desde={fecha}`: responde con los movimientos de esa cuenta desde esa fecha, del más antiguo al más reciente. Entre ellos están las transferencias enviadas, en negativo, y las recibidas.
