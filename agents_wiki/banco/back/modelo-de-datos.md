---
description: "Tablas de la base de datos, sus campos como se llaman en Java y sus relaciones"
---

# Modelo de datos

Es el diagrama entidad-relación de la [especificación](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:banco). Los campos se llaman así en Java y cada tabla lleva la clave ajena de la tabla con la que se relaciona.

```plantuml
class Cliente {
  id : Long
  tipo : TipoCliente
  nombre : String
  documento : String
  contrasena : String
  apiKey : String
  fechaApiKey : LocalDateTime
  intentosFallidos : int
  fechaBloqueo : LocalDateTime
  bancoId : Long
}

class Cuenta {
  id : Long
  iban : String
  saldo : BigDecimal
  cerrada : boolean
  clienteId : Long
}

class Movimiento {
  id : Long
  tipo : TipoMovimiento
  fecha : LocalDateTime
  concepto : String
  importe : BigDecimal
  saldo : BigDecimal
  idOperacion : String
  comercio : String
  referencia : String
  nombreOrdenante : String
  ibanOrdenante : String
  cuentaId : Long
  tarjetaId : Long
  terminalId : Long
  transferenciaId : Long
}

class Retencion {
  id : Long
  idOperacion : String
  fecha : LocalDateTime
  importe : BigDecimal
  fuc : String
  terminal : String
  comercio : String
  referencia : String
  tarjetaId : Long
}

class RetencionDenegada {
  id : Long
  idOperacion : String
  motivo : String
  fecha : LocalDateTime
}

class TransferenciaLlegada {
  id : String
  fecha : LocalDateTime
}

class ContadorTransferencia {
  anyo : int
  ultimo : int
}

class Transferencia {
  id : String
  fecha : LocalDateTime
  nombreDestino : String
  ibanDestino : String
  importe : BigDecimal
  concepto : String
  cuentaOrigenId : Long
}

class Tarjeta {
  id : Long
  numero : String
  caducidad : String
  cvv : String
  estado : EstadoTarjeta
  limiteDiario : BigDecimal
  limitePedido : BigDecimal
  fechaLimitePedido : LocalDateTime
  cuentaId : Long
}

class Comercio {
  id : Long
  fuc : String
  nombre : String
  dadoDeBaja : boolean
  cuentaId : Long
}

class Terminal {
  id : Long
  numero : String
  comercioId : Long
}

class Banco {
  id : Long
  codigo : String
  nombre : String
  propio : boolean
  bin : String
  apiKeyVisa : String
}

class Trabajador {
  id : Long
  nombre : String
  email : String
  contrasena : String
  fechaAlta : LocalDate
  dadoDeBaja : boolean
  bancoId : Long
}

enum TipoCliente {
  PARTICULAR
  EMPRESA
}

enum TipoMovimiento {
  SALDO_INICIAL
  CARGO
  ABONO
  TRANSFERENCIA_ENVIADA
  TRANSFERENCIA_RECIBIDA
}

enum EstadoTarjeta {
  ACTIVA
  BLOQUEADA
  CANCELADA
}

Banco "1" -- "*" Cliente
Banco "1" -- "*" Trabajador
Cliente "1" -- "*" Cuenta
Cuenta "1" -- "*" Movimiento
Cuenta "1" -- "*" Transferencia : origen
Cuenta "1" -- "*" Tarjeta
Cuenta "1" -- "*" Comercio : cobra en
Comercio "1" -- "*" Terminal
Tarjeta "1" -- "*" Retencion
Tarjeta "0..1" -- "*" Movimiento
Terminal "0..1" -- "*" Movimiento
Transferencia "0..1" -- "1..2" Movimiento
```

## Lo que no se ve en el diagrama

- `Cliente.documento` es el DNI o el CIF.
- El disponible de una cuenta no es un campo: es el `saldo` menos lo retenido.
- Cerrar una cuenta, dar de baja un comercio y dar de baja un trabajador no borran la fila: `Cuenta.cerrada`, `Comercio.dadoDeBaja` y `Trabajador.dadoDeBaja`.
- `Movimiento.referencia` es la referencia de la tienda en un cargo o un abono, y el concepto original de la transferencia en una enviada o una recibida. Es la `referencia` de la API de movimientos. En el saldo inicial es `null`.
- `Movimiento.idOperacion` es el de la operación de VISA en un cargo o un abono; `nombreOrdenante` e `ibanOrdenante`, los de una transferencia recibida.
- `Movimiento.fecha` de un cargo es la de su retención (cuenta para el límite diario de ese día); la de un abono o una transferencia que llega de otro banco, la de llegada.
- Para no aplicar dos veces lo repetido: una retención autorizada sigue en `Retencion` hasta su cargo y después queda su `idOperacion` en el `Movimiento` del cargo; una denegada queda en `RetencionDenegada` con su motivo; un abono, en el `idOperacion` de su `Movimiento`; y cada transferencia que llega de otro banco, también las que se devuelven o se ignoran, en `TransferenciaLlegada` con el `id` que trae.
- El número correlativo del id de las transferencias no se saca contando filas de `Transferencia`, porque también lo consumen las devoluciones que publica el banco, que no son transferencias. Se guarda en `ContadorTransferencia`, una fila por año con el último número dado: cada transferencia o devolución lo sube en uno, y un año nuevo empieza con su propia fila.
- La tabla `Banco` incluye el propio (`propio = true`), el banco de esta instalación; solo una fila lo es. El `bancoId` de `Cliente` y de `Trabajador` solo puede ser el suyo: los clientes y los trabajadores nuevos se crean en él.
- La fila del propio guarda los datos propios del banco (ADR-05 de [`comun/ADR.md`](../comun/ADR.md)): `codigo`, `nombre`, `bin` (BIN de sus tarjetas) y `apiKeyVisa` (la API key de VISA, la misma en todos los bancos del proyecto: `FAKE-7f3a-9c21-4b8e-5d06-ad3f-67e3`). En las filas de los demás bancos `bin` y `apiKeyVisa` son `null`. El código para los nombres de las colas, los IBAN, los FUC y los ids de transferencia, y el BIN para los números de tarjeta, se leen de esa fila.
- Los datos iniciales, que carga Flyway al crear el esquema, crean la fila del banco propio, con el código, el nombre y el BIN que pone cada grupo y la API key de VISA `FAKE-7f3a-9c21-4b8e-5d06-ad3f-67e3`, y el trabajador con email `admin@bancomislata.es` y contraseña `admin` (ADR-02 de [`comun/ADR.md`](../comun/ADR.md)).
- `Cliente.documento` se guarda en mayúsculas y sin espacios, y es único.
- `Tarjeta.caducidad` tiene la forma `MM/AA` (`12/28`).
