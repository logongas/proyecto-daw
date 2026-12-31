---
description: "Decisiones que afectan a front y back"
---

# Decisiones comunes

## ADR-01 · La retención deniega con IMPORTE_INCORRECTO un importe cero o negativo

**Contexto:** la especificación del banco no dice qué hacer si VISA pide retener un importe cero o negativo, y los motivos de denegación de VISA no tienen ninguno para ese caso (`TARJETA_INEXISTENTE`, `TARJETA_CADUCADA`, `CVV_INCORRECTO`, `TARJETA_BLOQUEADA`, `SALDO_INSUFICIENTE`, `LIMITE_SUPERADO`, `COMERCIO_INEXISTENTE`, `BANCO_NO_DISPONIBLE`). Retener un importe negativo subiría el disponible.
**Decisión:** la retención comprueba primero que el importe es mayor que cero y, si no lo es, responde `DENEGADO` con `IMPORTE_INCORRECTO`, el mismo motivo que usa `POST /api/transferencias`. Hay que pedir a los profesores que lo añadan a los motivos de VISA: hasta entonces es un cambio pendiente de acordar, y VISA lo tratará como una respuesta fuera del contrato (`BANCO_NO_DISPONIBLE`).
**Alternativas descartadas:** no comprobarlo y confiar en que VISA nunca manda importes así, porque un importe negativo subiría el disponible; responder con un motivo que VISA ya conoce, como `SALDO_INSUFICIENTE`, porque engaña al que paga sobre por qué se ha denegado; responder `400`, porque no dice el motivo.
**Consecuencias:** está marcado como pendiente en [api-http.md](integraciones/api-http.md#post-apivisatarjetasretenciones). Si VISA no lo acepta, se cambia esta decisión.

## ADR-02 · El trabajador inicial entra con admin@bancomislata.es y admin1234

**Contexto:** la especificación dice que el trabajador entra en el panel con su email y que el primero es «`admin` con contraseña `admin`»; `admin` no es un email y la contraseña de un trabajador tiene al menos 8 caracteres.
**Decisión:** al instalar la aplicación existe un solo trabajador, Administrador Banco Mislata, con DNI `12345678Z`, email `admin@bancomislata.es` y contraseña `admin1234`. Es una desviación consciente de la especificación.
**Alternativas descartadas:** el email y la contraseña literales `admin`, porque obligan a saltarse las validaciones del trabajador solo para él; aceptar los dos al entrar, porque es una excepción en el login; el DNI `00000000T`, porque es un NIF de prueba que la comprobación del DNI rechaza.
**Consecuencias:** quien pruebe el panel tiene que saber que el usuario es `admin@bancomislata.es` con `admin1234`, no `admin`.

## ADR-03 · Un abono que no se puede ingresar se ignora

**Contexto:** la especificación dice que los mensajes de VISA se hacen siempre. Pero un `comercio.abono` puede llegar para un FUC que el banco no tiene, para una terminal que no es de ese comercio, o para un comercio borrado cuya cuenta ya se ha cerrado (un comercio borrado no impide cerrar su cuenta). En esos casos no hay una cuenta abierta en la que ingresarlo.
**Decisión:** en esos tres casos el abono se ignora y el dinero no entra en ninguna cuenta, aunque VISA dé el pago por autorizado. Es una desviación consciente de la especificación.
**Alternativas descartadas:** no dejar cerrar una cuenta en la que cobre un comercio, aunque esté borrado, porque obliga a la empresa a cambiar de cuenta un comercio que ya no usa; ingresarlo en la cuenta cerrada, porque rompe la regla de que una cuenta cerrada tiene siempre saldo 0 €.
**Consecuencias:** se aplica en [colas](integraciones/colas.md#bancocomercioabonobanco).

## ADR-04 · VISA no es un cliente: su API key es una sola, pública, para todo el proyecto

**Contexto:** la especificación dice que «VISA es una empresa cliente más: también recibe la suya», y que las rutas `/api/visa/...` solo aceptan la clave de VISA. Pero las peticiones de VISA van por otras rutas que las de las empresas, VISA no tiene cuentas ni usa la banca online, y el proyecto es educativo: VISA usa la misma API key con todos los bancos de la clase.
**Decisión:** VISA no es un cliente del banco. Su API key es un valor único y público para todo el proyecto, el mismo en todos los bancos (`FAKE-7f3a-9c21-4b8e-5d06-ad3f-67e3`), y se guarda en la fila del banco propio (ADR-05). Solo vale en las rutas `/api/visa/...`; las demás rutas solo aceptan las API key de las empresas clientes. Es una desviación consciente de la especificación.
**Alternativas descartadas:** dar de alta a VISA como empresa cliente y que un trabajador le cree la clave, como dice la especificación, porque obliga a registrar un cliente que no tiene cuentas y a reconocerlo de alguna forma (por su CIF), y cada banco tendría una clave distinta que VISA tendría que apuntar; ponerla en una propiedad de Spring, porque la configuración propia del banco va en la fila del banco propio (ADR-05).
**Consecuencias:** al dar de alta el banco en VISA no hace falta darle ninguna clave: es la del proyecto. El trabajador del banco no crea ni ve la clave de VISA en el panel. Se aplica en [integraciones](integraciones/TEMA.md#reglas) y [seguridad](../back/seguridad.md#api-key).

## ADR-05 · Los datos propios del banco van en su fila de la tabla de bancos

**Contexto:** cada grupo elige el código de su banco, el BIN de sus tarjetas y su nombre, y el banco necesita además la API key de VISA. Los clientes pertenecen a un banco de la lista de bancos, y uno de ellos es el de esta instalación. Los trabajadores no guardan banco: todos son del propio.
**Decisión:** la tabla de bancos marca con una columna (`propio`) cuál es el banco de esta instalación; solo uno lo es. Esa fila guarda los datos propios del banco: su código, su nombre, el BIN de sus tarjetas y la API key de VISA. Los clientes nuevos se crean en ese banco, y todo lo que necesita el código o el BIN propio (los nombres de las colas que lee, los IBAN, los FUC, los números de tarjeta y los ids de transferencia) lo lee de esa fila. La fila se crea al instalar la aplicación, con los datos iniciales, igual que el trabajador inicial (ADR-02): cada grupo pone en ellos su código, su nombre y su BIN, y la clave de VISA, que es la común del proyecto.
**Alternativas descartadas:** propiedades de Spring (`banco.codigo`, `banco.bin`, la clave de VISA), porque duplican lo que ya está en la tabla de bancos (el código y el nombre del propio) y pueden no coincidir con ella; fijar los valores en el código, porque cada grupo tiene los suyos.
**Consecuencias:** el código y el BIN del propio se enseñan en su detalle del panel, de solo lectura, y no se cambian, porque con ellos VISA y los demás bancos de la clase reconocen al banco; tampoco la clave de VISA. Su nombre sí se cambia. Lo de RabbitMQ (servidor, usuario y contraseña) sigue en las propiedades de Spring, porque cambia entre el ordenador local y el servidor. Se aplica en [compilar y arrancar](compilar-y-arrancar.md#configuración).

## ADR-06 · Cada aplicación va en su carpeta y el `justfile` está en la raíz del repositorio

**Contexto:** el repositorio guarda todas las aplicaciones del proyecto (tienda, fábrica, banco...), cada una con su back y su front. El contrato del skill `k-just` pide un `justfile` en la raíz con las recetas `setup`, `build`, `start`, `stop`, `info`, `reset-database-develop` y `test-*`, sin argumentos.
**Decisión:** el código del banco está en `banco/back` (Maven) y `banco/front` (Angular), y el `justfile` y sus `scripts/` están en la raíz del repositorio. Por ahora solo manejan el banco, y los puertos por defecto son los del contrato (8080, 4200 y 3306); si están ocupados, se cambian en un `.env` de la raíz que no se commitea.
**Alternativas descartadas:** un `justfile` dentro de `banco/`, porque el contrato de `k-just` lo quiere en la raíz; `back/` y `front/` directamente en la raíz, porque chocarían con las demás aplicaciones del repositorio.
**Consecuencias:** cuando llegue otra aplicación al repositorio habrá que replantear las recetas (qué hace `build` o `start` con varias aplicaciones). Se aplica en [compilar y arrancar](compilar-y-arrancar.md).

## ADR-07 · Al entrar con credenciales incorrectas, un mensaje por campo y no uno global

**Contexto:** lo habitual al entrar es un único mensaje global («credenciales incorrectas») que no dice si falla el usuario o la contraseña. La especificación del banco pide que el mensaje diga qué falla: «No hay ningún trabajador con ese email» o «La contraseña no es correcta».
**Decisión:** entrar con un email que no existe es un `422` `EMAIL_NO_EXISTE` en el campo `email`, y con una contraseña que no es la suya, un `422` `CONTRASENA_INCORRECTA` en el campo `contrasena`. Los lanza el servicio con una `BusinessRuleException`. La wiki común no fija el mensaje: lo deja a la especificación de cada aplicación.
**Alternativas descartadas:** un mensaje global `CREDENCIALES_INCORRECTAS`, porque no dice qué falla y la especificación pide un mensaje por campo; un `401`, porque queda para cuando falta la sesión en una ruta protegida y el front lo trataría como sesión caducada.
**Consecuencias:** quien conoce un email puede saber si pertenece a un trabajador (se acepta: es el panel interno del banco y lo pide la especificación). El front muestra cada mensaje en su `mlt-mensajes`, como cualquier otro `422`. Se aplica en la [API de la sesión](api.md#sesion).

## ADR-08 · Que la máquina es de desarrollo lo dice solo `ENTORNO` en el `.env`

**Contexto:** `just reset-database-develop` borra todos los datos y no puede hacerlo en producción. Que la base de datos esté en `localhost` no basta para saberlo, porque también lo está en la máquina de producción.
**Decisión:** solo se borra si el `.env` de la raíz, que no se sube a git, tiene `ENTORNO=desarrollo`. Sin la variable, o con otro valor, no se borra.
**Alternativas descartadas:** guardar además una marca dentro de la base de datos, porque repite el mismo dato en dos sitios, y si la pone `just start` al crear la base de datos, la tendría también una de producción creada así.
**Consecuencias:** el `.env` de desarrollo no se copia a producción. Se aplica en [compilar y arrancar](compilar-y-arrancar.md#vaciar-la-base-de-datos).
