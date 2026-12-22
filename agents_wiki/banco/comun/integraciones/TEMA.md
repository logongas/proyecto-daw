---
description: "Contrato con VISA, otros bancos y empresas: API HTTP, colas de RabbitMQ, mensajes y escenarios"
---

# Integraciones

- [TEMA.md](TEMA.md): esta página; el mapa de relaciones y las reglas comunes de integración.
- [api-http.md](api-http.md): las rutas que llaman VISA y las empresas, con peticiones, respuestas y records Java.
- [colas.md](colas.md): las colas de RabbitMQ que lee y en las que publica el banco, con sus mensajes.
- [escenarios.md](escenarios.md): qué le llega al banco y qué hace en cada caso.
- [assets/](assets/): diagramas de [relaciones](assets/relaciones.png), de [integración](assets/integracion.png) y de cada escenario.

Es un contrato con aplicaciones de otros grupos: nombres de rutas, colas y campos son los de la [especificación](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:banco). Cómo se envían y leen los mensajes está en la página común de [RabbitMQ](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:rabbitmq).

**Pendiente**: nada de este tema está hecho todavía. El back no tiene rutas `/api/visa/...` ni de empresas, ni dependencia ni configuración de RabbitMQ; lo que cuenta es el contrato que tendrá que cumplir.

## Con quién y para qué

| Con | Sentido | Qué | Por |
|-----|---------|-----|-----|
| VISA | entra | Comprobar comercios y pedir retenciones | HTTP |
| VISA | entra | Cargos y abonos | RabbitMQ |
| Otros bancos | sale y entra | Transferencias entre bancos | RabbitMQ |
| Empresas | entra | Ordenar transferencias y consultar movimientos | HTTP |
| Empresas | sale | Aviso de transferencia recibida | RabbitMQ |

La integración de las empresas es opcional para ellas.

## Reglas

- **API key**: va en la cabecera `X-API-Key`. Las rutas `/api/visa/...` solo aceptan la API key de VISA, que es una sola y pública para todo el proyecto (la misma en todos los bancos) y está en los datos del banco propio: VISA no es un cliente (ADR-04 de [`comun/ADR.md`](../ADR.md)). Las demás rutas solo aceptan las API key de las empresas clientes, que les crea un trabajador; la de VISA no vale en ellas. Sin cabecera, o con una clave que no vale para esa ruta: `401` sin cuerpo.
- **Idempotencia**:
  - Retención repetida con el mismo `idOperacion` (VISA no recibió la respuesta): no se vuelve a comprobar ni a retener y se responde lo mismo que la primera vez, también si fue `DENEGADO` (con el mismo motivo) o si ya se cargó.
  - `tarjeta.cargo` o `comercio.abono` con el mismo `idOperacion`, o `transferencia.orden` con el mismo `id`: no se carga, no se abona ni se devuelve dos veces. El banco guarda esos identificadores, también los de lo que ignora o devuelve.
- **La retención comprueba en orden**: que el importe es mayor que cero (`IMPORTE_INCORRECTO`, pendiente de acordar con VISA: ADR-01 de [`comun/ADR.md`](../ADR.md)), que la tarjeta existe, que no está caducada (la caducidad enviada es la suya y no ha pasado), bloqueada ni cancelada, que el CVV coincide, que hay disponible y que no se pasa el límite diario. Responde con el primer motivo que falla y no toca nada.
- **Los mensajes de VISA no se responden**: la especificación dice que se hacen siempre; el banco los ignora en los casos de abajo, en los que no hay dónde aplicarlos (ADR-03 de [`comun/ADR.md`](../ADR.md)). El cargo solo se hace si hay una retención con ese `idOperacion`, por el importe retenido y con la fecha de la retención; si no, se ignora. El abono se hace con la fecha de llegada, salvo si el banco no tiene el FUC, si la terminal no es de ese comercio o si el comercio está borrado y su cuenta está cerrada: entonces se ignora.
- **Una `transferencia.orden` que llega mal**: si su importe es cero o negativo, o le falta algún campo, se ignora: no se abona ni se devuelve, pero se recuerda su `id` (si lo trae) para no volver a mirarla.
- **Banco de destino fuera de la lista de bancos** (también si se borró): la transferencia se da por enviada y no se publica nada. Lo que llega de un banco que no está en la lista se abona igual.
- **Devolución**: si llega una `transferencia.orden` a una cuenta que no existe o está cerrada, no se abona nada y se publica otra `transferencia.orden` en la cola del banco de origen: a la cuenta de origen, por el mismo importe y con concepto `DEVOLUCION {id}` (`DEVOLUCION 1234-2026-000871`). El banco de origen la trata como cualquier otra, salvo que no la puede abonar: una devolución no se devuelve, se ignora. El mensaje completo está en [colas](colas.md#bancotransferenciaordenbanco).
- **Una cuenta, de una en una**: lo que llega por HTTP y por las colas a una misma cuenta se aplica de uno en uno, sin mezclarse con lo que hace el cliente.
- **Aviso a las empresas**: `transferencia.recibida` se publica a toda empresa que recibe una transferencia, use o no la API y venga de este banco o de otro, también si es una devolución. A un particular no. `{CIF}` va en mayúsculas, como el banco guarda el CIF.
