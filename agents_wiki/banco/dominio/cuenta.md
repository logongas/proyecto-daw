---
description: "Qué es una cuenta, su IBAN, su saldo y su disponible, su estado y cómo se abre y se cierra"
---

# Cuenta

Donde está el dinero del [cliente](cliente.md). Un cliente puede tener varias. Tiene:

- **IBAN**.
- **Saldo**.
- **Disponible**: el saldo menos lo [retenido](retencion.md).
- **Estado**: abierta o cerrada.

## IBAN

24 caracteres: `ES`, 2 dígitos de control, **4 dígitos del código del banco**, 4 de oficina, 2 de control y 10 de cuenta. Todas las cuentas de Banco Mislata llevan el código del banco propio (`ES.. 1234 ....` en los ejemplos; ver [banco](banco.md#el-banco-propio)).

Al abrir una cuenta, el banco forma su IBAN así: la oficina es siempre `0001`, el número de cuenta es correlativo entre todas las cuentas del banco (`0000000001`, `0000000002`…), y los 2 dígitos de control nacionales y los 2 del IBAN se calculan con los algoritmos reales (los del código cuenta cliente español y el módulo 97). Así sus IBAN son válidos en cualquier banco.

Un IBAN es válido si tiene `ES` y 22 dígitos y los dígitos de control son correctos (módulo 97).

## Abrir, consultar y cerrar

- **Abrir**: el cliente abre una cuenta, que recibe su IBAN y empieza abierta con **1.000 €** de saldo, que entran con un [movimiento](movimiento.md) de saldo inicial. No necesita que nadie la apruebe. Al registrarse no tiene ninguna.
- **Consultar**: ve el saldo y el disponible de cada cuenta y, en su detalle, sus movimientos, lo retenido, las transferencias ordenadas desde ella y sus tarjetas.
- **Cerrar**: desde su detalle, después de confirmarlo.

## Estados

| Estado | Puede pasar a |
|--------|---------------|
| Abierta | Cerrada, cuando la cierra el cliente |
| Cerrada | Ningún otro: es para siempre |

Para cerrarla:

- Su saldo tiene que ser 0 € y no puede tener retenciones.
- Ningún [comercio](comercio.md) de alta puede cobrar en ella. Uno de baja no impide cerrarla.

Al cerrarla, sus [tarjetas](tarjeta.md) se cancelan solas.

Una cuenta cerrada:

- No se borra: sigue saliendo en sus listados, con sus movimientos.
- No recibe dinero: una transferencia a ella desde este banco no se acepta, y una que llega de otro banco se devuelve, o se ignora si es una devolución (ver [transferencia](transferencia.md)), y el abono de un comercio de baja que cobraba en ella se ignora: el dinero se pierde (ver [cobro con tarjeta](cobro-con-tarjeta.md)). Su saldo siempre es 0 €.
- No manda dinero: ya no se puede usar como cuenta de origen de una transferencia ni se puede pedir una tarjeta para ella.

## Reglas

- **Una cuenta no se modifica**: su IBAN, su saldo y su disponible los pone el banco.
- **Nunca queda en negativo**: no sale de ella nada que no tenga, ni por transferencia ni por tarjeta. Lo que se mira es el disponible: lo retenido ya no se puede gastar.
- **Las operaciones sobre una cuenta se aplican de una en una**: una retención, un cargo, un abono, una transferencia que sale o que llega y el cierre no se mezclan; cada una comprueba y cambia la cuenta antes de que empiece la siguiente. Así, por ejemplo, no se cierra una cuenta a la que acaba de entrar dinero.
