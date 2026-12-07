---
description: "Qué es un comercio, su FUC, sus terminales y su estado"
---

# Comercio

Lo que da de alta una empresa para cobrar con tarjeta, asociado a la [cuenta](cuenta.md) en la que cobra, que es una cuenta abierta de la misma empresa. Tiene un nombre, un número de comercio (FUC), un estado (de alta o de baja) y sus terminales: ninguna, una o varias. Solo las empresas tienen comercios.

## FUC y terminales

- El **FUC** tiene **9 dígitos**: los 4 primeros son el código del banco propio (ver [banco](banco.md#el-banco-propio)) y los 5 siguientes, un número correlativo de los comercios del banco. El de Muebles Pérez en Banco Mislata es `123400017`. Por los 4 primeros sabe VISA de qué banco es el comercio.
- Una **terminal** es como un datáfono. Pertenece a un comercio y sus números son `001`, `002`… El número queda apuntado en el movimiento de cada abono.

## Procesos

- **Dar de alta**: la empresa le pone un nombre y elige la cuenta; el banco le da el FUC y la empresa añade terminales cuando quiere, que reciben su número. Hasta que añade la primera, el comercio no tiene ninguna. La empresa pone su FUC y su terminal en su aplicación y los manda a VISA en cada cobro.
- **Consultar**: ve sus comercios, también los dados de baja, con sus terminales y, en cada terminal, los abonos recibidos.
- **Cambiar**: el nombre o la cuenta en la que cobra.
- **Dar de baja**: después de confirmarlo.

## Estados

| Estado | Cobra | Puede pasar a |
|--------|-------|---------------|
| De alta | Sí | De baja |
| De baja | No | Ningún otro: no se reactiva |

Un comercio de baja no se borra: se sigue viendo con sus abonos. Ya no cobra: el banco le dice a VISA que no lo tiene.

## Reglas

- Los abonos entran en la cuenta en la que cobra el comercio en el momento del abono, también si el comercio está de baja, salvo que esa cuenta esté cerrada: entonces el abono se ignora y el dinero se pierde (ADR-03 de [`comun/ADR.md`](../comun/ADR.md)). También se ignora el abono a una terminal que no es del comercio.
- Mientras un comercio de alta cobre en una cuenta, esa cuenta no se puede cerrar (ver [cuenta](cuenta.md#estados)).
- Las terminales solo tienen su número: no se cambian ni se dan de baja.
