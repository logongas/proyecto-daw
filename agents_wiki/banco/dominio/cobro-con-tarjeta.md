---
description: "El proceso de un cobro con tarjeta: comprobación del comercio, retención, cargo y abono"
---

# Cobro con tarjeta

Los cobros con tarjeta le llegan al banco desde VISA. Intervienen el banco de la tienda y el banco del que paga; si son el mismo, ese banco hace los cuatro pasos. Los cuatro pasos de un mismo cobro llevan el identificador de la operación de VISA.

1. **Comprobación del comercio** (banco de la tienda): VISA pregunta por el FUC y el banco responde con el nombre y las terminales del [comercio](comercio.md). Si no lo tiene o está de baja, dice que no lo tiene.
2. **Retención** (banco del que paga): VISA pide [retener](retencion.md) el importe y el banco lo autoriza o lo deniega.
3. **Cargo** (banco del que paga): VISA manda convertir la retención en un cargo en la cuenta de la tarjeta.
4. **Abono** (banco de la tienda): VISA manda ingresar el importe, entero y sin comisión, en la cuenta en la que cobra el comercio.

## Cuándo se deniega la retención

Se comprueba en este orden, y se responde con el primer motivo que falla sin tocar nada:

1. El importe es mayor que 0. Este motivo no está en la especificación de VISA y está pendiente de que VISA lo admita (ADR-01 de [`comun/ADR.md`](../comun/ADR.md)).
2. La tarjeta existe.
3. No está caducada: la caducidad que manda VISA es la de la tarjeta y su mes no ha pasado.
4. No está bloqueada ni cancelada (la de una cuenta cerrada está cancelada).
5. El CVV coincide.
6. El disponible de la cuenta llega al importe.
7. No se pasa el [límite diario](tarjeta.md#límite-diario) de la tarjeta.

## Reglas

- **El cargo solo se hace si hay retención**: se carga la retención de esa operación, por el importe retenido y con la fecha de la retención. Si no hay retención de esa operación, el cargo se ignora. Así la cuenta nunca queda en negativo.
- **El abono se hace**, también si el comercio está de baja: lo que había que comprobar se comprobó al retener. Entra con la fecha en que llega. Se ignora, y no entra dinero, si el banco no tiene ese FUC, si la terminal no es de ese comercio o si el comercio está de baja y su cuenta está cerrada. La especificación dice que el abono se hace siempre: ignorarlo en estos casos, en los que no hay dónde ingresarlo, es una desviación consciente (ADR-03 de [`comun/ADR.md`](../comun/ADR.md)).
- **El cargo y el abono no se responden**.
- **Lo repetido no se hace dos veces**: una retención, un cargo o un abono de la misma operación de VISA solo se aplica una vez. Si VISA repite una retención, el banco no vuelve a comprobar nada ni a retener: responde lo mismo que la primera vez, autorizada (aunque ya sea cargo) o denegada con el mismo motivo.
