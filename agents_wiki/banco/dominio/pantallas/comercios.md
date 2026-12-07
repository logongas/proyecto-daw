---
description: "Pantallas de comercios y terminales, que solo ven las empresas"
---

# Pantallas de comercios

Solo las ven las empresas. Un comercio de baja sigue saliendo en el listado, con su estado; su detalle es solo de consulta, sin «Guardar», «Añadir terminal» ni «Dar de baja el comercio», y no se puede volver a dar de alta.

| Pantalla | Ruta | Contenido | Botones → destino |
|----------|------|-----------|-------------------|
| [Listado de mis comercios](assets/listado-de-mis-comercios.png) | `/comercios` | Nombre, FUC, estado (de alta o de baja), cuenta en la que cobra y terminales (vacío si no tiene ninguna) | Fila → detalle (edición); «Nuevo comercio» → detalle (creación) |
| [Detalle del comercio (creación)](assets/detalle-del-comercio-creacion.png) | `/comercios/nuevo` | Campos: nombre y cuenta en la que cobra, entre las cuentas abiertas de la empresa | «Dar de alta el comercio» → detalle (edición), ya con su FUC y sin terminales |
| [Detalle del comercio (edición)](assets/detalle-del-comercio-edicion.png) | `/comercios/{fuc}` | FUC y estado. Campos: nombre y cuenta en la que cobra, entre las abiertas de la empresa. Listado de terminales (número), o «Todavía no tiene terminales» | Solo si está de alta: «Guardar»; «Añadir terminal» (con el número siguiente); «Dar de baja el comercio». Siempre: fila → detalle de la terminal |
| [Dar de baja el comercio](assets/dar-de-baja-el-comercio.png) | `/comercios/{fuc}/baja` | Nombre, FUC y el aviso «Un comercio dado de baja ya no cobra y no se puede volver a dar de alta» | «Dar de baja el comercio» → mis comercios |
| [Detalle de la terminal](assets/detalle-de-la-terminal.png) | `/comercios/{fuc}/terminales/{número}` | Número y listado de sus abonos: fecha, referencia e importe | Fila → detalle del movimiento |

Cada abono de una terminal es un movimiento de la cuenta en la que cobraba el comercio cuando llegó.

## Validaciones y mensajes

| Pantalla | Se comprueba | Mensaje |
|----------|--------------|---------|
| Detalle del comercio (creación y edición) | El nombre está relleno | «Escribe el nombre del comercio» |
| Detalle del comercio (creación y edición) | La cuenta en la que cobra es una cuenta abierta de la empresa | «Elige una cuenta abierta». Si no tiene ninguna: «No tienes cuentas abiertas» |
