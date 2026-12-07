---
description: "Pantallas de listado, creación y detalle de transferencias"
---

# Pantallas de transferencias

Una transferencia se crea en su detalle, en modo creación, desde el listado de transferencias ordenadas o desde el detalle de una cuenta abierta, que ya la trae elegida. Al enviarla está hecha y se ve su detalle, que es solo de consulta.

| Pantalla | Ruta | Contenido | Botones → destino |
|----------|------|-----------|-------------------|
| [Listado de transferencias ordenadas](assets/listado-de-transferencias-ordenadas.png) | `/transferencias` | Campo: cuenta (todas o una, también las cerradas). Columnas: fecha, cuenta de origen, destinatario, concepto e importe | Fila → detalle; «Nueva transferencia» |
| [Detalle de la transferencia (creación)](assets/detalle-de-la-transferencia-creacion.png) | `/transferencias/nueva` | Campos: cuenta de origen (entre las abiertas, con su disponible), nombre del destinatario, IBAN de destino, concepto e importe. Muestra el banco de destino, que sale del IBAN de destino; si su código no está en la lista de bancos, «Banco desconocido (9999)», y se deja enviar igual | «Enviar transferencia» → detalle |
| [Detalle de la transferencia](assets/detalle-de-la-transferencia.png) | `/transferencias/{id}` | Id, fecha, cuenta de origen, nombre del destinatario, IBAN de destino, banco de destino según la lista de bancos actual (`Banco Turia (5678)`, o `Banco desconocido (9999)` si no está en ella, también si se borró después), concepto e importe | |

## Validaciones y mensajes

Se comprueban al pulsar «Enviar transferencia», en este orden. Si falla una, no se hace nada.

| Se comprueba | Mensaje |
|--------------|---------|
| La cuenta de origen es una cuenta abierta del cliente | «Elige una cuenta de origen abierta» |
| El nombre del destinatario y el concepto están rellenos | «Rellena todos los campos» |
| El IBAN de destino es válido: `ES` y 22 dígitos, con los dígitos de control correctos | «El IBAN de destino no es válido» |
| El IBAN de destino no es el de la cuenta de origen | «La cuenta de destino no puede ser la de origen» |
| Si el IBAN de destino es de este banco, la cuenta existe y está abierta | «La cuenta de destino no existe o está cerrada» |
| El importe es mayor que 0 | «El importe tiene que ser mayor que 0» |
| El disponible de la cuenta de origen llega al importe | «No tienes disponible suficiente en la cuenta de origen» |
