---
description: "Pantallas de cuentas, movimientos, retenciones, PDF de movimientos y cierre de cuenta"
---

# Pantallas de cuentas y movimientos

El listado de mis cuentas es la pantalla a la que llega el cliente al entrar. Una cuenta no se modifica. Una cuenta cerrada sigue saliendo en los listados, con su estado, y su detalle no tiene botones.

| Pantalla | Ruta | Contenido | Botones → destino |
|----------|------|-----------|-------------------|
| [Listado de mis cuentas](assets/listado-de-mis-cuentas.png) | `/cuentas` | IBAN, estado (abierta o cerrada), saldo y disponible. Recién registrado el cliente, sale vacío | Fila → detalle de la cuenta; «Abrir cuenta»: la añade al listado al momento, abierta, con su IBAN y 1.000 € |
| [Detalle de la cuenta](assets/detalle-de-la-cuenta.png) | `/cuentas/{iban}` | IBAN, estado, saldo, disponible y cuatro listados (abajo). Campos: desde y hasta | Solo si está abierta: «Transferir» → nueva transferencia desde esa cuenta y «Cerrar la cuenta» → Cerrar la cuenta. Siempre: «Descargar PDF» |
| [Detalle de la retención](assets/detalle-de-la-retencion.png) | `/cuentas/{iban}/retenciones/{operación de VISA}` | Operación de VISA, fecha, importe, tarjeta, comercio y referencia de la tienda | |
| [Detalle del movimiento](assets/detalle-del-movimiento.png) | `/cuentas/{iban}/movimientos/{id}` | Fecha, concepto, importe, saldo que deja y lo propio de su clase (ver abajo) | «Ver la transferencia» (si es una transferencia enviada) → detalle de la transferencia |
| [PDF de movimientos](assets/pdf-de-movimientos.png) | `/cuentas/{iban}/movimientos.pdf?desde={fecha}&hasta={fecha}` | Banco, fecha de emisión, IBAN, titular, periodo y movimientos de las fechas elegidas, del más antiguo al más reciente | |
| [Cerrar la cuenta](assets/cerrar-la-cuenta.png) | `/cuentas/{iban}/cerrar` | IBAN, saldo y el aviso «Al cerrarla se cancelan sus tarjetas. Una cuenta cerrada no se puede volver a abrir». Si no se puede cerrar, los motivos (abajo) | Si se puede cerrar: «Cerrar la cuenta» → mis cuentas. Si no: solo «Volver» |

## Listados del detalle de la cuenta

Cada fila lleva a su detalle.

| Listado | Columnas |
|---------|----------|
| Retenciones pendientes de cargo | Fecha, tarjeta, comercio, referencia e importe (en positivo: no es un movimiento) |
| Movimientos (entre «desde» y «hasta»; en el wireframe, del más reciente al más antiguo) | Fecha, concepto, importe y saldo que deja |
| Transferencias ordenadas desde la cuenta | Fecha, destinatario, concepto e importe |
| Tarjetas | Número, estado y límite diario |

## Detalle del movimiento según su clase

- Saldo inicial: nada más; son los 1.000 € con los que se abre la cuenta.
- Cargo: operación de VISA, tarjeta, comercio y referencia de la tienda.
- Abono: operación de VISA, terminal y referencia de la tienda.
- Transferencia enviada: nombre del destinatario e IBAN de destino, y el botón «Ver la transferencia».
- Transferencia recibida: nombre del ordenante y su IBAN. Una devolución sale así.

## Validaciones y mensajes

| Pantalla | Se comprueba | Mensaje |
|----------|--------------|---------|
| Detalle de la cuenta | «Desde» no es posterior a «hasta» | «La fecha desde no puede ser posterior a la fecha hasta» |
| Cerrar la cuenta | El saldo es 0 € | «Su saldo no es 0 €» |
| Cerrar la cuenta | No tiene retenciones pendientes de cargo | «Tiene retenciones pendientes de cargo» |
| Cerrar la cuenta | Ningún comercio de alta cobra en ella (uno de baja no lo impide) | «El comercio {nombre} cobra en ella» |

«Cerrar la cuenta» se puede pulsar siempre que la cuenta esté abierta. Si falla alguna condición, la pantalla de confirmación enseña todos los motivos que fallan y no deja confirmar, como en el wireframe. Al confirmar, la cuenta pasa a cerrada y sus tarjetas se cancelan.
