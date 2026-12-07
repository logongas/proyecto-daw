---
description: "Qué es un cliente, particular o empresa, y cómo se registra, entra y se bloquea"
---

# Cliente

El titular de las cuentas. Hay dos tipos:

- **Particular**: nombre y DNI.
- **Empresa**: nombre, CIF y, si un trabajador se la ha creado, una API key con su fecha de creación, para usar el banco desde su aplicación.

Los dos tienen además una contraseña, los intentos fallidos seguidos de entrar y, si su acceso está bloqueado, la fecha del bloqueo.

Lo demás es igual para los dos: se registran, tienen [cuentas](cuenta.md) y [tarjetas](tarjeta.md) y usan la banca online. La empresa, además, da de alta [comercios](comercio.md) para cobrar con tarjeta y puede usar el banco desde su aplicación.

## Registrarse y entrar

- El cliente se registra él solo como particular o como empresa, con una contraseña. Registrarse no abre ninguna [cuenta](cuenta.md): llega a su listado de cuentas vacío y la abre él.
- El DNI o el CIF se guarda en mayúsculas y sin espacios, y es único entre todos los clientes, particulares y empresas: `b46 123456` y `B46123456` son el mismo. No se valida su formato.
- Al entrar, el DNI o el CIF que se escribe se pasa igual a mayúsculas y sin espacios antes de buscarlo. Así el CIF de una empresa es siempre el de los nombres de sus colas, que van en mayúsculas (ver [transferencia](transferencia.md#aviso-a-las-empresas)).
- Entra en la banca online con su DNI o su CIF y su contraseña.
- En «Mis datos» ve su nombre, su tipo y su DNI o CIF, y cambia su contraseña. Para cambiarla se pide la actual.

## Bloqueo del acceso

- Al **cuarto intento fallido seguido** de entrar, el acceso del cliente se bloquea, con la fecha del bloqueo, y solo lo puede desbloquear un trabajador del banco.
- Al entrar se mira primero si el acceso está bloqueado: si lo está, no se deja entrar, aunque la contraseña sea la buena, y los intentos fallidos no suben. Si no lo está, se mira la contraseña. En el cuarto fallo ya se le dice que su acceso está bloqueado.
- La cuenta de intentos fallidos vuelve a cero cuando entra bien y cuando un trabajador lo desbloquea.
- El bloqueo es solo de la banca online: no afecta a la API key de la empresa.

## API key

La crea un trabajador desde el detalle del cliente (empresa) y se la da. Si la vuelve a crear, la nueva sustituye a la anterior, que deja de valer.

La API key de una empresa no vale para las peticiones de VISA. **VISA no es un cliente**: su clave es una sola para todo el proyecto y está en los datos del [banco propio](banco.md#el-banco-propio) (ADR-04 de [`comun/ADR.md`](../comun/ADR.md)).

## Reglas

- Un cliente no se da de baja.
- Los trabajadores no dan de alta, cambian ni dan de baja clientes: solo desbloquean su acceso y crean la API key de las empresas.
- Un cliente siempre es del banco propio: ver [banco](banco.md).
