---
description: "Qué es una transferencia, cuándo se acepta, cómo va a otro banco y cómo se devuelve"
---

# Transferencia

La orden de mandar dinero de una [cuenta](cuenta.md) de este banco a un IBAN. Es la entidad central: es lo que mueve el dinero entre cuentas y entre bancos. Tiene un id, la fecha, la cuenta de origen, el IBAN de destino, el nombre del destinatario, el importe y el concepto.

Solo son transferencias las que se ordenan desde este banco. Las que llegan de otro banco no se guardan como transferencia: solo dejan su [movimiento](movimiento.md) de transferencia recibida.

El id lleva el código del banco de origen, el año y un número correlativo de 6 cifras que vuelve a empezar cada año, y es único: `1234-2026-000871`. El correlativo lo consumen también las devoluciones que manda el banco, aunque no sean transferencias. Los ids que llegan de otros bancos se guardan tal cual, sin suponer su formato.

## Hacerla y consultarla

- El cliente elige la cuenta de origen y escribe el IBAN de destino, el nombre del destinatario, el importe y el concepto. Queda hecha al momento.
- Una empresa también puede ordenarla desde su aplicación, para pagar un pedido o una factura.
- El **concepto** es texto libre que escribe quien la ordena: normalmente el número de pedido que se paga (`IR-PED-2026-0042`) o, si no hay pedido, el de la factura (`GT-F-2026-1180`). El banco no lo interpreta, salvo el de una devolución (`DEVOLUCION …`).
- El cliente ve las que ha ordenado, de todas sus cuentas o de una, y el detalle de cada una.

## Cuándo se acepta

El banco la acepta o no al ordenarla. Se comprueba en este orden y no se acepta si:

1. la cuenta de origen no es de quien la ordena,
2. la cuenta de origen está cerrada,
3. falta el nombre del destinatario o el concepto,
4. el IBAN de destino no es válido,
5. el IBAN de destino es el de la propia cuenta de origen,
6. el IBAN de destino es de este banco y la cuenta no existe o está cerrada (para quien la ordena, una cuenta de destino cerrada es como una que no existe),
7. el importe es cero o negativo,
8. el disponible de la cuenta de origen no llega al importe.

Un **IBAN válido** tiene 24 caracteres: `ES` y 22 dígitos, con los dígitos de control correctos (módulo 97). Ver [cuenta](cuenta.md#iban).

## Reglas

- **No tiene estados** (ni pendiente ni rechazada): si se acepta, el importe sale de la cuenta en ese momento y está hecha. Si el banco de destino no la puede abonar, no cambia: la devuelve con otra transferencia.
- **No se modifica ni se borra**.
- **Sin comisiones**, tampoco a otro banco.
- **A qué banco va**: se mira el código de banco del IBAN de destino en la [lista de bancos](banco.md). Si es el propio, se queda en el banco; si no, va a ese banco.
- **Banco de destino**: el que se enseña se saca siempre de la lista de bancos actual. Si su código ya no está en ella (no se dio de alta o se borró), se enseña «Banco desconocido» con el código, también en las transferencias antiguas.

## A otro banco

- Se le manda al banco de destino en un mensaje, y él abona el importe en la cuenta.
- Si el banco de destino no está en la lista de bancos (tampoco si se borró), se acepta igual y se simula que ha llegado: el importe sale de la cuenta y no se manda nada.
- **Devolución**: si en el banco de destino la cuenta no existe o está cerrada, no abona nada y la devuelve con otra transferencia a la cuenta de origen, por el mismo importe y con el concepto `DEVOLUCION` y el id de la que devuelve (`DEVOLUCION 1234-2026-000871`). Para el banco de origen es una transferencia que llega, como cualquier otra.

## Lo que llega de otro banco

- Una transferencia que llega de otro banco se abona en la cuenta de destino, con la fecha en que llega, aunque el banco de origen no esté en la lista de bancos.
- Si la cuenta de destino no existe o está cerrada, este banco no abona nada y la devuelve al banco de origen (al IBAN de origen) con un id propio, del mismo correlativo que las transferencias pero sin guardarse como transferencia; como ordenante, el IBAN al que iba y el nombre del banco propio; el mismo importe; el concepto `DEVOLUCION` y el id que devuelve; y la fecha en que se devuelve. Si el banco de origen no está en la lista, no se manda nada.
- **Una devolución no se devuelve**: si lo que llega es una devolución (concepto `DEVOLUCION …`) y su cuenta no existe o está cerrada, se ignora y el dinero se pierde. Así dos bancos no se la devuelven sin fin.
- **Lo que llega mal se ignora**: si el importe es cero o negativo, o le falta algún dato, no se abona ni se devuelve.
- **Lo repetido no se hace dos veces**: el banco recuerda el id de cada transferencia que le llega, también de las que ignora por llegar mal, también de las que devuelve o ignora, y si llega otra vez con el mismo id no hace nada.

## Aviso a las empresas

El banco avisa de cada transferencia recibida a toda empresa, use o no la API y venga de este banco o de otro. A un particular no se le avisa. El aviso va a la cola de la empresa formada con su CIF, que el banco guarda en mayúsculas (ver [cliente](cliente.md#registrarse-y-entrar)).

Una devolución que llega a una cuenta de una empresa también se le avisa, como cualquier transferencia recibida, con su concepto `DEVOLUCION …`. Como ese concepto no es un número de pedido, la aplicación de la empresa no encontrará ningún pedido que apuntarle.
