---
description: "La lista de bancos, el banco propio y los códigos de banco"
---

# Banco

En la clase hay varios bancos. Cada uno guarda su **lista de bancos**, con el código y el nombre de cada banco, **incluido él mismo**, marcado como el **propio**. Solo hay un propio. Los clientes y los trabajadores son siempre del propio, y los nuevos se crean en él: nunca son de otro banco de la lista.

## Código de banco

Cuatro dígitos que elige el grupo y que **no puede repetir otro grupo**. Se apunta en la tabla de bancos de la clase, y con él se forman los nombres de sus colas de mensajes.

Con el código se sabe a qué banco pertenece un IBAN; los IBAN de las cuentas del banco y el FUC de sus comercios se forman con el del propio, y el número de sus tarjetas, con su BIN.

## El banco propio

El banco propio es el de esta instalación, y guarda además los **datos propios del banco**: su código, su nombre, el **BIN** de sus tarjetas y la **API key de VISA**. Cada grupo elige su código, su nombre y su BIN, y la clave de VISA es la común del proyecto; ninguno está fijo en la aplicación: se ponen en los datos iniciales, con los que el banco propio ya existe al instalarla. En estas páginas los ejemplos usan el código `1234`, el nombre «Banco Mislata» y el BIN `411111`. Ver ADR-05 de [`comun/ADR.md`](../comun/ADR.md).

La API key de VISA es la misma para todos los bancos del proyecto, y es pública: `FAKE-7f3a-9c21-4b8e-5d06-ad3f-67e3`. VISA no es un cliente del banco (ADR-04 de [`comun/ADR.md`](../comun/ADR.md)).

## Llevar la lista

La lleva el trabajador: da de alta cada banco de la clase con el que se conecta, les cambia el nombre y borra los que ya no están.

Al borrar un banco, las transferencias a él se aceptan y se dan por enviadas sin mandar nada, y las que ya se le hicieron pasan a enseñar «Banco desconocido» con su código (ver [transferencia](transferencia.md#reglas)). Las que llegan de él se siguen abonando.

## Reglas

- El propio ya existe al instalar la aplicación, con los datos iniciales, y no se borra. Solo hay uno.
- Del propio solo se cambia el nombre, como a los demás. Su código y su BIN se enseñan en su detalle del panel, de solo lectura; la API key de VISA ni se cambia ni se enseña.
- El **código es único** en la lista: no se da de alta un banco con un código que ya está.
- El **código no se cambia**, porque con él se forman las colas: si está mal, se borra el banco y se da de alta otra vez.
- Entre bancos **no hay claves**.
