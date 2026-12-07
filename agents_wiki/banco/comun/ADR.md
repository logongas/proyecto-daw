---
description: "Decisiones que afectan a front y back"
---

# Decisiones comunes

## ADR-01 · La retención deniega con IMPORTE_INCORRECTO un importe cero o negativo

**Contexto:** la especificación del banco no dice qué hacer si VISA pide retener un importe cero o negativo, y los motivos de denegación de VISA no tienen ninguno para ese caso (`TARJETA_INEXISTENTE`, `TARJETA_CADUCADA`, `CVV_INCORRECTO`, `TARJETA_BLOQUEADA`, `SALDO_INSUFICIENTE`, `LIMITE_SUPERADO`, `COMERCIO_INEXISTENTE`, `BANCO_NO_DISPONIBLE`). Retener un importe negativo subiría el disponible.
**Decisión:** la retención comprueba primero que el importe es mayor que cero y, si no lo es, responde `DENEGADO` con `IMPORTE_INCORRECTO`, el mismo motivo que usa `POST /api/transferencias`. Hay que pedir a los profesores que lo añadan a los motivos de VISA: hasta entonces es un cambio pendiente de acordar, y VISA lo tratará como una respuesta fuera del contrato (`BANCO_NO_DISPONIBLE`).
**Alternativas descartadas:** no comprobarlo y confiar en que VISA nunca manda importes así, porque un importe negativo subiría el disponible; responder con un motivo que VISA ya conoce, como `SALDO_INSUFICIENTE`, porque engaña al que paga sobre por qué se ha denegado; responder `400`, porque no dice el motivo.
**Consecuencias:** está marcado como pendiente en [api-http.md](integraciones/api-http.md#post-apivisatarjetasretenciones). Si VISA no lo acepta, se cambia esta decisión.

## ADR-02 · El trabajador inicial entra con el email admin@bancomislata.es

**Contexto:** la especificación dice que el trabajador entra en el panel con su email y que el primero es «`admin` con contraseña `admin`»; `admin` no es un email.
**Decisión:** al instalar la aplicación existe el trabajador con email `admin@bancomislata.es` y contraseña `admin`. Es una desviación consciente de la especificación.
**Alternativas descartadas:** el email literal `admin`, porque obliga a no validar el formato del email solo para él; aceptar los dos al entrar, porque es una excepción en el login.
**Consecuencias:** quien pruebe el panel tiene que saber que el usuario es `admin@bancomislata.es`, no `admin`.

## ADR-03 · Un abono que no se puede ingresar se ignora

**Contexto:** la especificación dice que los mensajes de VISA se hacen siempre. Pero un `comercio.abono` puede llegar para un FUC que el banco no tiene, para una terminal que no es de ese comercio, o para un comercio de baja cuya cuenta ya se ha cerrado (un comercio de baja no impide cerrar su cuenta). En esos casos no hay una cuenta abierta en la que ingresarlo.
**Decisión:** en esos tres casos el abono se ignora y el dinero no entra en ninguna cuenta, aunque VISA dé el pago por autorizado. Es una desviación consciente de la especificación.
**Alternativas descartadas:** no dejar cerrar una cuenta en la que cobre un comercio, aunque esté de baja, porque obliga a la empresa a cambiar de cuenta un comercio que ya no usa; ingresarlo en la cuenta cerrada, porque rompe la regla de que una cuenta cerrada tiene siempre saldo 0 €.
**Consecuencias:** se aplica en [cobro con tarjeta](../dominio/cobro-con-tarjeta.md#reglas), [comercio](../dominio/comercio.md#reglas) y [colas](integraciones/colas.md#bancocomercioabonobanco).

## ADR-04 · VISA no es un cliente: su API key es una sola, pública, para todo el proyecto

**Contexto:** la especificación dice que «VISA es una empresa cliente más: también recibe la suya», y que las rutas `/api/visa/...` solo aceptan la clave de VISA. Pero las peticiones de VISA van por otras rutas que las de las empresas, VISA no tiene cuentas ni usa la banca online, y el proyecto es educativo: VISA usa la misma API key con todos los bancos de la clase.
**Decisión:** VISA no es un cliente del banco. Su API key es un valor único y público para todo el proyecto, el mismo en todos los bancos (`FAKE-7f3a-9c21-4b8e-5d06-ad3f-67e3`), y se guarda en la fila del banco propio (ADR-05). Solo vale en las rutas `/api/visa/...`; las demás rutas solo aceptan las API key de las empresas clientes. Es una desviación consciente de la especificación.
**Alternativas descartadas:** dar de alta a VISA como empresa cliente y que un trabajador le cree la clave, como dice la especificación, porque obliga a registrar un cliente que no tiene cuentas y a reconocerlo de alguna forma (por su CIF), y cada banco tendría una clave distinta que VISA tendría que apuntar; ponerla en una propiedad de Spring, porque la configuración propia del banco va en la fila del banco propio (ADR-05).
**Consecuencias:** al dar de alta el banco en VISA no hace falta darle ninguna clave: es la del proyecto. El trabajador del banco no crea ni ve la clave de VISA en el panel. Se aplica en [cliente](../dominio/cliente.md#api-key), [banco](../dominio/banco.md), [integraciones](integraciones/TEMA.md#reglas) y [seguridad](../back/seguridad.md#api-key).

## ADR-05 · Los datos propios del banco van en su fila de la tabla de bancos

**Contexto:** cada grupo elige el código de su banco, el BIN de sus tarjetas y su nombre, y el banco necesita además la API key de VISA. Los clientes y los trabajadores pertenecen a un banco de la lista de bancos, y uno de ellos es el de esta instalación.
**Decisión:** la tabla de bancos marca con una columna (`propio`) cuál es el banco de esta instalación; solo uno lo es. Esa fila guarda los datos propios del banco: su código, su nombre, el BIN de sus tarjetas y la API key de VISA. Los clientes y trabajadores nuevos se crean en ese banco, y todo lo que necesita el código o el BIN propio (los nombres de las colas que lee, los IBAN, los FUC, los números de tarjeta y los ids de transferencia) lo lee de esa fila. La fila se crea al instalar la aplicación, con los datos iniciales, igual que el trabajador `admin`: cada grupo pone en ellos su código, su nombre y su BIN, y la clave de VISA, que es la común del proyecto.
**Alternativas descartadas:** propiedades de Spring (`banco.codigo`, `banco.bin`, la clave de VISA), porque duplican lo que ya está en la tabla de bancos (el código y el nombre del propio) y pueden no coincidir con ella; fijar los valores en el código, porque cada grupo tiene los suyos.
**Consecuencias:** el código y el BIN del propio se enseñan en su detalle del panel, de solo lectura, y no se cambian, porque con ellos VISA y los demás bancos de la clase reconocen al banco; tampoco la clave de VISA. Su nombre sí se cambia. Lo de RabbitMQ (servidor, usuario y contraseña) sigue en las propiedades de Spring, porque cambia entre el ordenador local y el servidor. Se aplica en [banco](../dominio/banco.md), [modelo de datos](../back/modelo-de-datos.md) y [compilar y arrancar](compilar-y-arrancar.md#configuración).
