---
description: "Roles del banco, cliente y trabajador, y qué puede hacer cada uno"
---

# Usuarios

## Cliente

Un particular (como Ana Pérez) o una empresa (como Muebles Pérez o Fábrica Hermanos García). Son dos tipos del mismo [cliente](cliente.md). Usa la banca online.

| Sobre | Puede | Procesos |
|-------|-------|----------|
| [Cliente](cliente.md) | crear, ver, cambiar su contraseña | Registrarse y entrar; ver sus datos y cambiar su contraseña |
| [Cuenta](cuenta.md) | crear, ver, cerrar | Abrir, consultar y cerrar cuentas |
| [Movimiento](movimiento.md) | ver | Consultarlos y descargarlos en PDF |
| [Retención](retencion.md) | ver | Consultar lo retenido en cada cuenta y tarjeta |
| [Transferencia](transferencia.md) | crear, ver | Hacerlas y consultarlas |
| [Tarjeta](tarjeta.md) | crear, ver, modificar, cancelar | Pedir, consultar, cambiar el límite diario, bloquear, desbloquear y cancelar |
| [Comercio](comercio.md) (solo empresas) | crear, ver, modificar, dar de baja | Dar de alta, consultar, cambiar y dar de baja |

La empresa, además, puede usar el banco desde su aplicación: con su API key ordena transferencias para pagar sus facturas y consulta los movimientos de sus cuentas, y recibe un mensaje del banco por cada transferencia que le llega. No es obligatorio: sin esa integración, el trabajador de la empresa lo hace en la banca online.

## Trabajador

Un empleado de Banco Mislata, con nombre, email, contraseña y fecha de alta. Usa el panel, en el que entra con su email, que por eso no se repite entre trabajadores.

| Sobre | Puede | Procesos |
|-------|-------|----------|
| Cliente | ver, desbloquear su acceso, crear la API key | Atender a los clientes, desbloquear su acceso y dar la API key a las empresas |
| Cuenta, movimiento, retención, transferencia y comercio | ver | Consultar lo de un cliente, sin poder cambiar nada |
| Tarjeta | ver, autorizar o rechazar el límite pedido | Autorizar o rechazar los límites pedidos |
| [Banco](banco.md) | crear, ver, modificar, borrar | Llevar la lista de bancos |
| Trabajador | crear, ver, modificar (solo sus datos), dar de baja | Gestionar los trabajadores y ver y cambiar sus datos |

- **Atender a los clientes**: busca un cliente por nombre, DNI o CIF, o los filtra por tipo, y en su detalle ve sus datos, cuentas, tarjetas y comercios. Desde ahí llega a los mismos detalles que ve el cliente.
- **Gestionar los trabajadores**: ve el listado, da de alta uno nuevo con nombre, email y contraseña, y da de baja a los que ya no están.
- **Mis datos**: cada trabajador ve y cambia su nombre, su email y su contraseña, pero no los de los demás.

### Reglas de los trabajadores

- **No se registran**: a un trabajador lo da de alta otro. El primero, con email `admin@bancomislata.es` y contraseña `admin`, ya existe al instalar la aplicación (la especificación dice «`admin`»: ver ADR-02 de [`comun/ADR.md`](../comun/ADR.md)).
- **Baja**: la hace otro trabajador. Nadie se da de baja a sí mismo, así el panel nunca se queda sin trabajadores. El trabajador dado de baja no se borra: deja de salir en el listado, ya no puede entrar y, si estaba dentro, su sesión deja de valer. Su email no se puede usar para otro trabajador.
- **Sin bloqueo**: a un trabajador no se le bloquea el acceso por fallar al entrar.
- **Solo del banco propio**: ver [banco](banco.md).
