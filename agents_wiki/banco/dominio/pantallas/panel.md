---
description: "Pantallas del trabajador: clientes, accesos bloqueados, límites, bancos y trabajadores"
---

# Pantallas del panel

«Mis datos» está en [acceso.md](acceso.md).

## Clientes, bloqueados y límites

| Pantalla | Ruta | Contenido | Botones → destino |
|----------|------|-----------|-------------------|
| [Listado de clientes](assets/listado-de-clientes.png) | `/panel/clientes` | Campos: tipo (todos, particulares o empresas) y búsqueda por nombre, DNI o CIF. Columnas: nombre, tipo, DNI o CIF, número de cuentas y de tarjetas | Fila → detalle del cliente |
| [Detalle del cliente](assets/panel-detalle-del-cliente.png) | `/panel/clientes/{DNI o CIF}` | Nombre, tipo, DNI o CIF y acceso (no bloqueado, o bloqueado con la fecha del bloqueo); listados de cuentas (IBAN, estado, saldo, disponible), tarjetas (número, estado, cuenta, límite diario) y comercios (nombre, FUC, estado, cuenta en la que cobra, terminales); API key y su fecha de creación (solo empresas), siempre a la vista | «Crear API key»: la enseña ahí y sustituye a la anterior; fila → detalle de la cuenta, tarjeta o comercio (ver abajo) |
| [Listado de accesos bloqueados](assets/listado-de-accesos-bloqueados.png) | `/panel/bloqueados` | Fecha del bloqueo, nombre, tipo y DNI o CIF | En cada fila, «Desbloquear»: la quita del listado; fila → detalle del cliente |
| [Listado de límites por autorizar](assets/listado-de-limites-por-autorizar.png) | `/panel/limites` | Fecha en que se pidió, cliente, tarjeta, límite diario y límite pedido | En cada fila, «Autorizar» y «Rechazar»: la fila desaparece (también si ya no había límite pedido, con el aviso de abajo); fila → detalle de la tarjeta (abajo) |

El trabajador no da de alta, cambia ni da de baja clientes. El acceso se desbloquea solo en el listado de accesos bloqueados, y desbloquearlo pone a cero los intentos fallidos. Un límite pedido se autoriza o se rechaza solo en el listado de límites por autorizar: el detalle de la tarjeta es de consulta, por si se quiere mirar antes.

## Lo de un cliente

El trabajador baja por lo del cliente con las mismas pantallas que el cliente (ver [cuentas.md](cuentas.md), [transferencias.md](transferencias.md), [tarjetas.md](tarjetas.md) y [comercios.md](comercios.md)), pero en estas rutas y con el menú del panel. Son solo de consulta: no tienen los campos ni los botones del cliente, salvo el filtro de movimientos y «Descargar PDF».

| Pantalla | Ruta | Botones del trabajador |
|----------|------|------------------------|
| Detalle de la cuenta | `/panel/clientes/{DNI o CIF}/cuentas/{iban}` | Campos desde y hasta; «Descargar PDF» → PDF de movimientos en `/panel/clientes/{DNI o CIF}/cuentas/{iban}/movimientos.pdf?desde={fecha}&hasta={fecha}` |
| Detalle del movimiento | `/panel/clientes/{DNI o CIF}/cuentas/{iban}/movimientos/{id}` | «Ver la transferencia» (si es una transferencia enviada) |
| Detalle de la retención | `/panel/clientes/{DNI o CIF}/cuentas/{iban}/retenciones/{operación de VISA}` | |
| Detalle de la transferencia | `/panel/clientes/{DNI o CIF}/transferencias/{id}` | |
| [Detalle de la tarjeta](assets/panel-detalle-de-la-tarjeta.png) | `/panel/clientes/{DNI o CIF}/tarjetas/{número}` | |
| Detalle del comercio | `/panel/clientes/{DNI o CIF}/comercios/{fuc}` | |
| Detalle de la terminal | `/panel/clientes/{DNI o CIF}/comercios/{fuc}/terminales/{número}` | |

## Bancos

| Pantalla | Ruta | Contenido | Botones → destino |
|----------|------|-----------|-------------------|
| [Listado de bancos](assets/listado-de-bancos.png) | `/panel/bancos` | Código y nombre de todos, también el propio, marcado «Propio» | Fila → detalle (edición); «Nuevo banco» |
| [Detalle del banco (creación)](assets/detalle-del-banco-creacion.png) | `/panel/bancos/nuevo` | Campos: código y nombre | «Dar de alta el banco» → detalle (edición) |
| [Detalle del banco (edición)](assets/detalle-del-banco-edicion.png) | `/panel/bancos/{código}` | Código, que no se cambia. Campo: nombre | «Guardar»; «Borrar el banco» → listado, al momento y sin confirmar |
| [Detalle del banco (edición), el propio](assets/detalle-del-banco-propio.png) | `/panel/bancos/{código}` | Marcado «Propio». Código y BIN de sus tarjetas, de solo lectura. Campo: nombre. La API key de VISA no se enseña | «Guardar». No tiene «Borrar el banco»: el propio no se borra |

## Trabajadores

| Pantalla | Ruta | Contenido | Botones → destino |
|----------|------|-----------|-------------------|
| [Listado de trabajadores](assets/listado-de-trabajadores.png) | `/panel/trabajadores` | Nombre, email y fecha de alta de los que no están de baja | Fila → detalle del trabajador (la propia lleva a «Mis datos»); «Nuevo trabajador» |
| [Detalle del trabajador (creación)](assets/detalle-del-trabajador-creacion.png) | `/panel/trabajadores/nuevo` | Campos: nombre, email y contraseña | «Dar de alta al trabajador» → detalle |
| [Detalle del trabajador](assets/detalle-del-trabajador.png) | `/panel/trabajadores/{id}` | Nombre, email y fecha de alta, solo de consulta | «Dar de baja al trabajador» → listado, al momento y sin confirmar; deja de salir en él y su sesión, si la tiene abierta, deja de valer |

## Validaciones y mensajes

| Pantalla | Se comprueba | Mensaje |
|----------|--------------|---------|
| Detalle del banco (creación) | El código tiene 4 dígitos | «El código tiene que tener 4 dígitos» |
| Detalle del banco (creación) | El código no está ya en la lista | «Ya hay un banco con ese código» |
| Detalle del banco (creación y edición) | El nombre está relleno | «Escribe el nombre del banco» |
| Detalle del trabajador (creación) | Nombre, email y contraseña rellenos | «Rellena todos los campos» |
| Detalle del trabajador (creación) | El email no es de otro trabajador, tampoco de uno dado de baja | «Ya hay un trabajador con ese email» |
| Listado de límites por autorizar | La tarjeta sigue teniendo límite pedido (el cliente no lo ha cambiado ni la ha cancelado) | «La tarjeta ya no tiene límite pedido». No se cambia nada |
