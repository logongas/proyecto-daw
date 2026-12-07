---
description: Especificación funcional completa del banco (banca online, panel del trabajador e integración con VISA, otros bancos y empresas) sacada de la wiki.
sources:
  - resource: /agents_wiki/banco/index.md
  - resource: /agents_wiki/banco/dominio/glosario.md
  - resource: /agents_wiki/banco/dominio/usuarios.md
  - resource: /agents_wiki/banco/dominio/cliente.md
  - resource: /agents_wiki/banco/dominio/cuenta.md
  - resource: /agents_wiki/banco/dominio/movimiento.md
  - resource: /agents_wiki/banco/dominio/retencion.md
  - resource: /agents_wiki/banco/dominio/transferencia.md
  - resource: /agents_wiki/banco/dominio/tarjeta.md
  - resource: /agents_wiki/banco/dominio/comercio.md
  - resource: /agents_wiki/banco/dominio/banco.md
  - resource: /agents_wiki/banco/dominio/cobro-con-tarjeta.md
  - resource: /agents_wiki/banco/dominio/pantallas/TEMA.md
  - resource: /agents_wiki/banco/comun/ADR.md
  - resource: /agents_wiki/banco/comun/integraciones/TEMA.md
proyecto: Banco Mislata
modulo: Banco completo (banca online, panel e integraciones)
version: 0.1
estado: borrador
---

# Banco Mislata · Especificación funcional

Qué hace el banco del proyecto de 2º de DAW, contado de forma funcional para que una persona lo revise en
human-markdown: quién lo usa, qué datos guarda, qué reglas cumple, qué pantallas tiene y qué hace con lo que
le llega de VISA, de otros bancos y de las empresas.

## Intención

El banco ya está descrito en la wiki del proyecto (`agents_wiki/banco/`), pero repartido en muchas páginas:
dominio, pantallas, integraciones y decisiones. Para revisarlo entero y para que de ahí salgan el análisis,
el diseño y las tareas hace falta una especificación única, con todas las reglas numeradas, cada pantalla
dibujada y cada regla demostrada con un escenario concreto.

Al acabar, una persona puede recorrer en human-markdown todo el comportamiento del banco, marcar lo revisado
y pedir cambios sobre una pieza concreta. Los planes que vengan después (análisis, diseño, tareas) parten de
esta especificación. Solo recoge lo funcional: no hay tecnologías, rutas, mensajes JSON ni nombres de colas.

## Contexto

- La fuente es la wiki del banco (las páginas de `sources`), que a su vez sale de la especificación de
  logongas.es. Donde la wiki se aparta de logongas.es lo hace a conciencia, con un ADR
  (`agents_wiki/banco/comun/ADR.md`), y esta especificación sigue a la wiki:
  - ADR-01: VISA ve denegada la retención de un importe cero o negativo con el motivo `IMPORTE_INCORRECTO`,
    pendiente de que VISA lo admita (VAL-23).
  - ADR-02: el primer trabajador entra con `admin@bancomislata.es` y contraseña `admin` (RES-06).
  - ADR-03: un abono que no se puede ingresar se ignora y el dinero se pierde (RN-46).
  - ADR-04: VISA no es un cliente; su API key es una sola y pública para todo el proyecto (RES-11).
  - ADR-05: los datos propios del banco (código, nombre, BIN y API key de VISA) son los del banco propio de la
    lista de bancos (RES-08).
- Los ejemplos usan el banco propio «Banco Mislata» con código `1234` y BIN `411111`, y otro banco de la clase,
  «Banco Turia», con código `5678`. Los IBAN y los números de tarjeta de los ejemplos son válidos (control
  módulo 97 y Luhn).
- Datos de los ejemplos:
  - Ana Pérez, particular, DNI `12345678Z`, con las cuentas `ES65 1234 0001 7500 0000 0001` y
    `ES92 1234 0001 7100 0000 0002`, y la tarjeta `4111 1112 3456 7892` (caducidad `11/31`, CVV `123`).
  - Muebles Pérez S.L., empresa, CIF `B46123456`, con las cuentas `ES73 1234 0001 7400 0000 0003` y
    `ES27 1234 0001 7900 0000 0004`, y el comercio «Muebles Pérez» con FUC `123400017` y terminales `001` y `002`.
  - `ES13 5678 0001 9900 0000 0101` es una cuenta de Banco Turia; `ES07 9999 0001 4200 0000 0007`, de un banco
    que no está en la lista; `ES11 1234 0001 7700 0000 0099`, un IBAN de Banco Mislata que no es de ninguna cuenta.
- VISA, los otros bancos y la aplicación de las empresas no tienen pantallas: son actores externos y lo que
  piden se dibuja como una cola (P-45, P-46 y P-47).

## Resumen

Banco Mislata guarda el dinero de particulares y empresas en **cuentas**, les da **tarjetas** para pagar en
las tiendas a través de VISA y mueve el dinero con **transferencias**, dentro del banco y con los demás bancos
de la clase. Las empresas, además, dan de alta **comercios** para cobrar con tarjeta y pueden usar el banco
desde su propia aplicación.

El cliente lo hace todo él solo en la **banca online**, al momento y sin aprobaciones, salvo pedir un límite
diario de más de 5.000 €. El **trabajador** usa el **panel**: atiende a los clientes (solo consulta), les
desbloquea el acceso, crea la API key de las empresas, autoriza los límites pedidos, lleva la lista de bancos y
gestiona a los demás trabajadores. No hay comisiones, facturas ni IVA.

## Problema

Los clientes de las empresas del mueble necesitan pagar y cobrar: las tiendas cobran con tarjeta a los
particulares, y las tiendas, las fábricas y los proveedores se pagan entre ellos con transferencias, que a
veces van a otros bancos de la clase. Hace falta un banco que guarde el dinero, que nunca deje una cuenta en
negativo aunque lleguen a la vez pagos con tarjeta, transferencias y cierres, y que se entienda con VISA y con
los demás bancos sin aplicar nada dos veces.

## Actores

```actor
Cliente particular
  icono: persona
  identifica: DNI y contraseña
  puede: CU-01, CU-02, CU-03, CU-04, CU-05, CU-06, CU-07, CU-08, CU-09, CU-10, CU-11, CU-12, CU-13, CU-14
  nota: Una persona, como Ana Pérez. Usa la banca online.
```

```actor
Cliente empresa
  icono: empresa
  identifica: CIF y contraseña
  puede: CU-01, CU-02, CU-03, CU-04, CU-05, CU-06, CU-07, CU-08, CU-09, CU-10, CU-11, CU-12, CU-13, CU-14, CU-15, CU-16, CU-17, CU-18
  nota: Una empresa, como Muebles Pérez S.L. Hace lo mismo que un particular y, además, tiene comercios. Puede usar también el banco desde su aplicación (actor «Aplicación de la empresa»).
```

```actor
Trabajador
  icono: persona
  identifica: email y contraseña
  puede: CU-19, CU-20, CU-21, CU-22, CU-23, CU-24, CU-25, CU-26
  nota: Empleado de Banco Mislata. Usa el panel. No se registra: lo da de alta otro trabajador.
```

```actor
VISA
  icono: sistema
  externo: sí
  identifica: API key de VISA, la misma para todo el proyecto
  puede: CU-27, CU-28, CU-29, CU-30
  nota: La pasarela de cobro con tarjeta, que hacen los profesores. No es un cliente del banco. Sus peticiones llegan a la cola P-45.
```

```actor
Otro banco
  icono: sistema
  externo: sí
  identifica: su código de banco, en el IBAN de origen; entre bancos no hay claves
  puede: CU-31
  nota: Cualquier otro banco de la clase. Manda transferencias y devoluciones a las cuentas de este banco (cola P-46) y recibe las que este banco le manda.
```

```actor
Aplicación de la empresa
  icono: sistema
  externo: sí
  identifica: la API key que un trabajador le ha creado a la empresa
  puede: CU-32, CU-33
  nota: La aplicación de una empresa cliente (tienda, fábrica, proveedor). Es opcional para la empresa. Sus peticiones llegan a la cola P-47, y recibe del banco un aviso por cada transferencia que le llega a la empresa.
```

## Requisitos

| id   | requisito                                                                                                                  | prioridad        |
|------|----------------------------------------------------------------------------------------------------------------------------|------------------|
| R-01 | El cliente se registra él solo, como particular o como empresa, y entra en la banca online con su DNI o CIF y su contraseña. | imprescindible   |
| R-02 | Al cuarto intento fallido seguido de entrar, el acceso del cliente se bloquea y solo lo desbloquea un trabajador.          | imprescindible   |
| R-03 | El cliente ve sus datos y cambia su contraseña.                                                                            | imprescindible   |
| R-04 | El cliente abre cuentas al momento, sin aprobación, y cada una empieza con 1.000 €.                                        | imprescindible   |
| R-05 | El cliente ve sus cuentas con su saldo y su disponible y, en cada una, sus movimientos, retenciones, transferencias y tarjetas. | imprescindible   |
| R-06 | El cliente consulta los movimientos de una cuenta entre dos fechas, ve el detalle de cada uno y los descarga en PDF.        | imprescindible   |
| R-07 | El cliente cierra una cuenta con saldo 0 €, sin retenciones y sin comercios de alta que cobren en ella.                     | imprescindible   |
| R-08 | Una cuenta nunca queda en negativo, y las operaciones sobre una misma cuenta se aplican de una en una.                      | imprescindible   |
| R-09 | El cliente ordena transferencias a cualquier IBAN, de este banco o de otro, que se hacen al momento.                        | imprescindible   |
| R-10 | El cliente consulta las transferencias que ha ordenado y el detalle de cada una.                                            | imprescindible   |
| R-11 | Las transferencias a otro banco se le mandan, y las que no puede abonar vuelven como devolución.                            | imprescindible   |
| R-12 | El banco abona las transferencias que le llegan de otros bancos, devuelve las que no puede abonar y no aplica nada dos veces. | imprescindible   |
| R-13 | El banco avisa a cada empresa de cada transferencia que le llega.                                                          | imprescindible   |
| R-14 | El cliente pide tarjetas para sus cuentas abiertas y las tiene al momento.                                                  | imprescindible   |
| R-15 | El cliente bloquea, desbloquea y cancela sus tarjetas.                                                                     | imprescindible   |
| R-16 | El cliente cambia el límite diario de una tarjeta; por encima de 5.000 € queda pendiente de que lo autorice un trabajador. | imprescindible   |
| R-17 | El trabajador autoriza o rechaza los límites pedidos.                                                                      | imprescindible   |
| R-18 | La empresa da de alta comercios con sus terminales, los cambia, los da de baja y consulta los abonos de cada terminal.     | imprescindible   |
| R-19 | VISA comprueba los comercios del banco.                                                                                    | imprescindible   |
| R-20 | VISA retiene, carga y abona los cobros con tarjeta, y lo repetido no se aplica dos veces.                                  | imprescindible   |
| R-21 | La aplicación de una empresa ordena transferencias y consulta movimientos de sus cuentas con su API key.                    | imprescindible   |
| R-22 | El trabajador busca clientes y consulta todo lo suyo, sin poder cambiarlo.                                                 | imprescindible   |
| R-23 | El trabajador desbloquea el acceso de los clientes.                                                                        | imprescindible   |
| R-24 | El trabajador crea la API key de las empresas.                                                                             | imprescindible   |
| R-25 | El trabajador lleva la lista de bancos de la clase; el propio ya existe y no se borra.                                     | imprescindible   |
| R-26 | El trabajador entra en el panel con su email, da de alta y de baja a otros trabajadores y cambia sus propios datos.        | imprescindible   |
| R-27 | El banco cobra comisiones por las transferencias o por las tarjetas.                                                       | fuera de alcance |
| R-28 | El banco emite o recibe facturas y lleva el IVA.                                                                           | fuera de alcance |

## Entidades

Cada entidad lleva lo que **siempre** se cumple en ella (`RES`) y los valores que pone el banco (`CC`). Debajo,
un bloque por operación: las cuatro básicas (**Crear, Leer, Modificar, Borrar**) y las propias del dominio.
Cada una dice quién la hace, lo que envía, lo que se comprueba antes (`VAL`: si falla una, no cambia nada y se
ve su mensaje) y lo que hace el banco después (`RN`). Una operación que no aparece no se permite.

```entidad
Banco
  descripcion: Cada banco de la clase que conoce este banco, incluido él mismo, marcado como el propio. El propio guarda además los datos propios del banco.
  codigo: texto(4), obligatorio, único — 4 dígitos; va en los IBAN de sus cuentas y al principio del FUC de sus comercios
  nombre: texto(100), obligatorio
  propio: booleano, obligatorio — solo uno lo es
  bin: texto(6) — solo el propio: los 6 primeros dígitos de sus tarjetas, empiezan por 4
  apiKeyVisa: texto(100) — solo el propio: la clave con la que llama VISA
  relaciones:
    tiene 0..N Cliente
    tiene 0..N Trabajador
  restricciones:
    RES-08 · Hay un solo banco propio, existe desde que se instala la aplicación, con los datos iniciales, y no se borra
      ejemplo: cada grupo pone en los datos iniciales su código, su nombre y su BIN; los ejemplos usan 1234, «Banco Mislata» y 411111
    RES-09 · El código es único en la lista de bancos
      campo: codigo
      mensaje: "Ya hay un banco con ese código"
    RES-10 · El código no se cambia, porque con él se reconoce al banco; del propio tampoco se cambia el BIN. Si un código está mal, se borra el banco y se da de alta otra vez
      campo: codigo
    RES-11 · La API key de VISA es la misma, pública, en todos los bancos del proyecto; ni se cambia ni se enseña, y solo vale para lo que pide VISA. VISA no es un cliente
      campo: apiKeyVisa
    RES-25 · Entre bancos no hay claves
```

```accion
Banco · Crear
  actor: Trabajador
  requisitos: R-25
  envia: codigo, nombre
  valida:
    VAL-14 · El código tiene 4 dígitos
      campo: codigo
      mensaje: "El código tiene que tener 4 dígitos"
      ejemplo: «5678» → se acepta
      ejemplo: «567» o «56A8» → se rechaza
    VAL-15 · El código no está ya en la lista
      campo: codigo
      mensaje: "Ya hay un banco con ese código"
      ejemplo: ya está Banco Turia con 5678 y se da de alta otro con 5678 → se rechaza
    VAL-16 · El nombre está relleno
      campo: nombre
      mensaje: "Escribe el nombre del banco"
  hace:
    RN-01 · Lo añade a la lista de bancos, no propio; desde ese momento las transferencias a IBAN con su código se le mandan
```

```accion
Banco · Leer
  actor: Trabajador
  requisitos: R-25
  alcance: todos los bancos de la lista, también el propio; del propio se ven el código y el BIN, nunca la API key de VISA
```

```accion
Banco · Modificar
  actor: Trabajador
  requisitos: R-25
  envia: nombre
  alcance: cualquier banco de la lista, también el propio
  valida:
    VAL-17 · El nombre está relleno
      campo: nombre
      mensaje: "Escribe el nombre del banco"
  hace:
    RN-02 · Cambia solo el nombre; el nuevo se ve al momento en el banco de destino de todas las transferencias a ese código, también las antiguas
```

```accion
Banco · Borrar
  actor: Trabajador
  requisitos: R-25
  alcance: cualquier banco de la lista salvo el propio (RES-08)
  hace:
    RN-03 · Lo borra al momento, sin pedir confirmación, y vuelve al listado
    RN-04 · Las transferencias que se hagan después a su código se aceptan y se dan por enviadas sin mandarle nada
      ejemplo: se borra Banco Turia y Ana transfiere 50 € a ES13 5678 … 0101 → salen 50 € de su cuenta y no se manda nada
    RN-05 · Las transferencias que ya se le hicieron pasan a enseñar «Banco desconocido» con su código; las que llegan de él se siguen abonando
      ejemplo: transferencia antigua a ES13 5678 … 0101 → banco de destino «Banco desconocido (5678)»
```

```entidad
Cliente
  descripcion: El titular de las cuentas. Puede ser un particular (nombre y DNI) o una empresa (nombre y CIF). Lo demás es igual para los dos; la empresa, además, tiene comercios y puede tener una API key.
  tipo: enum(PARTICULAR, EMPRESA), obligatorio
  nombre: texto(100), obligatorio
  documento: texto(20), obligatorio, único, calculado — DNI o CIF, en mayúsculas y sin espacios; no se valida su formato
  contrasena: texto(100), obligatorio
  acceso: enum(DESBLOQUEADO, BLOQUEADO), obligatorio — si puede entrar en la banca online
  intentosFallidos: entero, calculado — intentos fallidos seguidos de entrar
  fechaBloqueo: fecha-hora, calculado — solo si el acceso está bloqueado
  apiKey: texto(100), calculado — solo empresas, si un trabajador se la ha creado
  fechaApiKey: fecha-hora, calculado — cuándo se creó la API key actual
  relaciones:
    es de 1 Banco
    tiene 0..N Cuenta
    tiene 0..N Comercio
  restricciones:
    RES-01 · El DNI o CIF es único entre todos los clientes, particulares y empresas
      campo: documento
      mensaje: "Ya hay un cliente con ese DNI o CIF"
      ejemplo: «b46 123456» y «B46123456» son el mismo
    RES-02 · Solo una empresa tiene comercios y API key
    RES-03 · Un cliente siempre es del banco propio
    RES-04 · Un cliente no se da de baja, y los trabajadores no dan de alta, cambian ni dan de baja clientes
    RES-26 · La API key de una empresa solo vale para su aplicación: no vale para lo que pide VISA, y el bloqueo del acceso a la banca online no le afecta
      campo: apiKey
  calculados:
    CC-01 · documento
      cuando: al registrarse y al entrar, antes de comprobar nada
      calculo: lo que se escribe, en mayúsculas y sin espacios
      ejemplo: «b46 123456» → B46123456
    CC-02 · intentosFallidos
      cuando: en cada intento de entrar con el acceso desbloqueado, al entrar bien y al desbloquearlo
      calculo: sube en 1 con cada contraseña incorrecta; vuelve a 0 al entrar bien y cuando un trabajador lo desbloquea
      ejemplo: 3 fallos seguidos y luego entra bien → 0
    CC-03 · fechaBloqueo
      cuando: al bloquearse el acceso
      calculo: el momento del cuarto intento fallido seguido; se quita al desbloquearlo
    CC-04 · apiKey
      cuando: cada vez que un trabajador la crea
      calculo: una clave nueva, que sustituye a la anterior; la anterior deja de valer
    CC-05 · fechaApiKey
      cuando: cada vez que un trabajador crea la API key
      calculo: el momento en que se crea
```

```accion
Cliente · Crear
  actor: Cliente (registrarse)
  requisitos: R-01
  envia: tipo, nombre, documento, contrasena
  valida:
    VAL-01 · Están rellenos el tipo, el nombre, el DNI o CIF y la contraseña
      mensaje: "Rellena todos los campos"
    VAL-02 · El DNI o CIF no es de otro cliente, particular o empresa
      campo: documento
      mensaje: "Ya hay un cliente con ese DNI o CIF"
      ejemplo: ya existe Muebles Pérez con B46123456 y alguien se registra con «b46 123456» → se rechaza
  hace:
    RN-06 · Crea el cliente en el banco propio, con el acceso desbloqueado y sin ninguna cuenta
    RN-07 · El cliente queda dentro de la banca online y llega a su listado de cuentas, vacío
```

```accion
Cliente · Entrar
  actor: Cliente
  requisitos: R-01, R-02
  envia: documento, contrasena
  valida:
    VAL-03 · El acceso del cliente de ese DNI o CIF no está bloqueado; se mira antes que la contraseña
      mensaje: "Tu acceso está bloqueado. Pide al banco que lo desbloquee"
      ejemplo: acceso bloqueado y contraseña correcta → no entra y los intentos fallidos no suben
    VAL-04 · El DNI o CIF y la contraseña son de un cliente
      mensaje: "DNI o CIF o contraseña incorrectos"
  hace:
    RN-08 · Si entra, los intentos fallidos vuelven a 0 y llega a su listado de cuentas
    RN-09 · Si falla VAL-04 y el DNI o CIF es de un cliente, sus intentos fallidos suben en 1; al cuarto fallo seguido el acceso se bloquea, con la fecha, y ya se ve el mensaje de VAL-03
      ejemplo: 3 fallos seguidos → «DNI o CIF o contraseña incorrectos»; el 4.º → «Tu acceso está bloqueado. Pide al banco que lo desbloquee»
```

```accion
Cliente · Leer
  actor: Cliente y Trabajador
  requisitos: R-03, R-22
  alcance: el cliente, solo sus datos (nombre, tipo y DNI o CIF); el trabajador, todos los clientes, con su acceso y, de las empresas, la API key y su fecha
```

```accion
Cliente · Cambiar contraseña
  actor: Cliente
  requisitos: R-03
  envia: contraseña actual, contraseña nueva
  valida:
    VAL-05 · La contraseña actual es la correcta
      mensaje: "La contraseña actual no es correcta"
    VAL-06 · La contraseña nueva no está vacía
      mensaje: "Escribe la contraseña nueva"
  hace:
    RN-10 · Cambia la contraseña y vuelve a «Mis datos»
```

```accion
Cliente · Modificar
  no: el cliente solo cambia su contraseña; nadie cambia su nombre, su tipo ni su DNI o CIF (RES-04)
```

```accion
Cliente · Borrar
  no: un cliente no se da de baja ni se borra (RES-04)
```

```accion
Cliente · Desbloquear
  actor: Trabajador
  requisitos: R-23
  alcance: solo desde el listado de accesos bloqueados
  hace:
    RN-11 · El acceso pasa a desbloqueado, se quita la fecha del bloqueo, los intentos fallidos vuelven a 0 y el cliente sale del listado de bloqueados
```

```accion
Cliente · Crear API key
  actor: Trabajador
  requisitos: R-24
  alcance: solo empresas, desde el detalle del cliente
  hace:
    RN-12 · Crea una API key nueva con su fecha y la enseña en el detalle del cliente; si ya tenía una, la anterior deja de valer
      ejemplo: Muebles Pérez tenía una clave del 01/11/2026; el trabajador crea otra → la aplicación de la empresa ya solo entra con la nueva
```

```entidad
Trabajador
  descripcion: Empleado de Banco Mislata, que usa el panel. Entra con su email.
  nombre: texto(100), obligatorio
  email: texto(100), obligatorio, único
  contrasena: texto(100), obligatorio
  fechaAlta: fecha, calculado
  estado: enum(ACTIVO, BAJA), obligatorio
  relaciones:
    es de 1 Banco
  restricciones:
    RES-05 · El email es único entre todos los trabajadores, también los dados de baja
      campo: email
      mensaje: "Ya hay un trabajador con ese email"
    RES-06 · Al instalar la aplicación ya existe el trabajador con email admin@bancomislata.es y contraseña admin
    RES-07 · A un trabajador no se le bloquea el acceso por fallar al entrar
    RES-27 · Nadie se da de baja a sí mismo, así el panel nunca se queda sin trabajadores
    RES-28 · Un trabajador siempre es del banco propio, y cada uno solo cambia sus propios datos
  calculados:
    CC-06 · fechaAlta
      cuando: al darlo de alta
      calculo: el día en que se da de alta
```

```accion
Trabajador · Crear
  actor: Trabajador
  requisitos: R-26
  envia: nombre, email, contrasena
  valida:
    VAL-07 · Están rellenos el nombre, el email y la contraseña
      mensaje: "Rellena todos los campos"
    VAL-08 · El email no es de otro trabajador, tampoco de uno dado de baja
      campo: email
      mensaje: "Ya hay un trabajador con ese email"
  hace:
    RN-13 · Lo crea activo, en el banco propio, con la fecha de hoy, y enseña su detalle
```

```accion
Trabajador · Leer
  actor: Trabajador
  requisitos: R-26
  alcance: en el listado, solo los que no están de baja; de los demás ve el nombre, el email y la fecha de alta
```

```accion
Trabajador · Modificar
  actor: Trabajador
  requisitos: R-26
  envia: nombre, email
  alcance: solo sus propios datos («Mis datos»)
  valida:
    VAL-09 · Están rellenos el nombre y el email
      mensaje: "Rellena todos los campos"
    VAL-10 · El email no es de otro trabajador, tampoco de uno dado de baja
      campo: email
      mensaje: "Ya hay un trabajador con ese email"
  hace:
    RN-14 · Guarda el nombre y el email; desde ese momento entra con el email nuevo
```

```accion
Trabajador · Entrar
  actor: Trabajador
  requisitos: R-26
  envia: email, contrasena
  valida:
    VAL-11 · El email y la contraseña son de un trabajador que no está de baja
      mensaje: "Email o contraseña incorrectos"
  hace:
    RN-15 · Entra en el panel y llega al listado de clientes; si falla, no se le bloquea nada (RES-07)
```

```accion
Trabajador · Cambiar contraseña
  actor: Trabajador
  requisitos: R-26
  envia: contraseña actual, contraseña nueva
  alcance: solo la suya
  valida:
    VAL-12 · La contraseña actual es la correcta
      mensaje: "La contraseña actual no es correcta"
    VAL-13 · La contraseña nueva no está vacía
      mensaje: "Escribe la contraseña nueva"
  hace:
    RN-16 · Cambia la contraseña y vuelve a «Mis datos»
```

```accion
Trabajador · Borrar
  no: un trabajador no se borra; se da de baja (Dar de baja) y su email no se puede volver a usar
```

```accion
Trabajador · Dar de baja
  actor: Trabajador
  requisitos: R-26
  alcance: cualquier otro trabajador, nunca él mismo (RES-27)
  hace:
    RN-17 · Lo da de baja al momento, sin pedir confirmación, y vuelve al listado, en el que ya no sale
    RN-18 · Ya no puede entrar y, si estaba dentro, su sesión deja de valer
```

```entidad
Cuenta
  descripcion: Donde está el dinero del cliente. Un cliente puede tener varias.
  iban: texto(24), calculado, único
  saldo: decimal(2), calculado
  disponible: decimal(2), calculado — saldo menos lo retenido; es lo que se puede gastar
  estado: enum(ABIERTA, CERRADA), obligatorio
  relaciones:
    pertenece a 1 Cliente
    tiene 0..N Movimiento
    tiene 0..N Retencion
    tiene 0..N Tarjeta
    origina 0..N Transferencia
    cobra 0..N Comercio
  restricciones:
    RES-12 · Una cuenta nunca queda en negativo: no sale de ella nada que no esté en su disponible, ni por transferencia ni por tarjeta
      campo: disponible
      requisitos: R-08
      ejemplo: saldo 1.200 € y 300 € retenidos → solo se pueden gastar 900 €
    RES-13 · Una cuenta cerrada lo es para siempre: no se borra, sigue en sus listados con sus movimientos, su saldo es siempre 0 €, no recibe ni manda dinero y no se le piden tarjetas
      requisitos: R-07
    RES-14 · Las operaciones sobre una misma cuenta se aplican de una en una: una retención, un cargo, un abono, una transferencia que sale o que llega y el cierre no se mezclan; cada una comprueba y cambia la cuenta antes de que empiece la siguiente
      requisitos: R-08
      ejemplo: llega una transferencia mientras el cliente cierra la cuenta → o entra antes y el cierre ya no se puede hacer, o se cierra antes y la transferencia se devuelve
    RES-15 · Una cuenta no se modifica: su IBAN, su saldo y su disponible los pone el banco
  calculados:
    CC-07 · iban
      cuando: al abrir la cuenta
      calculo: ES, 2 dígitos de control, el código del banco propio, la oficina 0001, 2 dígitos de control y un número de cuenta de 10 dígitos correlativo entre todas las cuentas del banco; los dígitos de control se calculan con los algoritmos reales (código cuenta cliente español y módulo 97)
      ejemplo: la primera cuenta del banco → ES65 1234 0001 7500 0000 0001
      ejemplo: la segunda → ES92 1234 0001 7100 0000 0002
      requisitos: R-04
    CC-08 · saldo
      cuando: con cada movimiento
      calculo: la suma de los importes de sus movimientos (negativos si sale dinero)
      ejemplo: se abre con 1.000 € y se transfieren 150 € → 850 €
    CC-09 · disponible
      cuando: cada vez que se enseña o se comprueba
      calculo: el saldo menos la suma de las retenciones pendientes de cargo
      ejemplo: saldo 1.200 €, retenciones de 300 € → disponible 900 €
      requisitos: R-05
```

```accion
Cuenta · Crear
  actor: Cliente
  requisitos: R-04
  envia: nada; todos los datos los pone el banco
  hace:
    RN-19 · Crea la cuenta al momento, abierta, con su IBAN, sin que nadie la apruebe, y la añade al listado
    RN-20 · Crea el movimiento «Saldo inicial» de +1.000,00 €, que deja el saldo en 1.000,00 €
      ejemplo: Ana abre su segunda cuenta → sale en el listado con saldo y disponible 1.000,00 €
```

```accion
Cuenta · Leer
  actor: Cliente y Trabajador
  requisitos: R-05, R-22
  alcance: el cliente, solo las suyas, también las cerradas; el trabajador, las de cualquier cliente, solo de consulta
```

```accion
Cuenta · Modificar
  no: una cuenta no se modifica; su IBAN, su saldo y su disponible los pone el banco (RES-15)
```

```accion
Cuenta · Borrar
  no: una cuenta no se borra; se cierra (Cerrar) y sigue en los listados con sus movimientos (RES-13)
```

```accion
Cuenta · Cerrar
  actor: Cliente
  requisitos: R-07
  envia: nada
  alcance: solo sus cuentas abiertas, después de confirmarlo
  valida:
    VAL-18 · El saldo es 0 €
      campo: saldo
      mensaje: "Su saldo no es 0 €"
      ejemplo: saldo 15,30 € → no se cierra
    VAL-19 · No tiene retenciones pendientes de cargo
      mensaje: "Tiene retenciones pendientes de cargo"
    VAL-20 · Ningún comercio de alta cobra en ella; uno de baja no lo impide
      mensaje: "El comercio {nombre} cobra en ella"
      ejemplo: el comercio «Muebles Pérez», de alta, cobra en la cuenta → «El comercio Muebles Pérez cobra en ella»
      ejemplo: el comercio que cobraba en ella está de baja → se puede cerrar
  hace:
    RN-21 · La cuenta pasa a cerrada para siempre y el cliente vuelve a su listado de cuentas
    RN-22 · Todas sus tarjetas pasan a canceladas y pierden el límite pedido, si lo tenían
```

```entidad
Movimiento
  descripcion: Cada entrada o salida de dinero de una cuenta. Sale de la apertura de la cuenta, de las transferencias (enviadas y recibidas) y de los cobros con tarjeta (cargos y abonos).
  clase: enum(SALDO_INICIAL, CARGO, ABONO, TRANSFERENCIA_ENVIADA, TRANSFERENCIA_RECIBIDA), obligatorio
  fecha: fecha-hora, calculado
  concepto: texto(200), calculado
  importe: decimal(2), obligatorio — negativo si sale dinero
  saldo: decimal(2), calculado — el saldo que deja en la cuenta
  referencia: texto(100), calculado — lo que el cliente reconoce; el saldo inicial no tiene
  operacionVisa: texto(40) — cargo y abono: el identificador de la operación de VISA
  comercio: texto(100) — cargo: el nombre del comercio que manda VISA, que puede ser de otro banco
  nombreContraparte: texto(100) — transferencia: el destinatario en la enviada, el ordenante en la recibida
  ibanContraparte: texto(24) — transferencia: el IBAN de destino en la enviada, el de origen en la recibida
  idTransferencia: texto(40) — transferencia recibida: el id con el que llega, guardado tal cual
  relaciones:
    pertenece a 1 Cuenta
    sale de 0..1 Transferencia
    hecho con 0..1 Tarjeta
    entra por 0..1 Terminal
  restricciones:
    RES-16 · Nadie crea un movimiento a mano, y un movimiento no se modifica ni se borra
  calculados:
    CC-10 · fecha
      cuando: al crearse
      calculo: el momento en que se aplica; en un cargo, la fecha de su retención
      ejemplo: retención el 30/11 a las 23:50 y cargo el 01/12 → el movimiento del cargo lleva fecha 30/11 23:50
      ejemplo: consecuencia aceptada: el saldo que deja un cargo se calcula cuando llega, así que, ordenados por fecha, los saldos pueden no ir seguidos
    CC-11 · saldo
      cuando: al crearse
      calculo: el saldo de la cuenta después de aplicar el importe
      ejemplo: saldo 1.200 €, movimiento de −150 € → 1.050 €
    CC-12 · concepto
      cuando: al crearse
      calculo: un texto según la clase del movimiento
      ejemplo: saldo inicial → «Saldo inicial»
      ejemplo: cargo → «Tarjeta 4111…7892 · Muebles Pérez · MP-PED-2026-0012»
      ejemplo: abono → «Cobro con tarjeta · VISA PAG-8891 · terminal 001»
      ejemplo: transferencia enviada → «Transferencia a Juan Pérez · Cena de cumpleaños»
      ejemplo: transferencia recibida → «Transferencia de Juan Pérez · Entradas del concierto»
    CC-13 · referencia
      cuando: al crearse
      calculo: en un cargo o un abono, la referencia de la tienda; en una transferencia, enviada o recibida, su concepto original; el saldo inicial no tiene
      ejemplo: cargo → MP-PED-2026-0012
      ejemplo: transferencia de Muebles Pérez para pagar un pedido → IR-PED-2026-0042
```

```accion
Movimiento · Crear
  actor: el banco, nunca una persona (RN-20, RN-27, RN-30, RN-40, RN-45, RN-50)
```

```accion
Movimiento · Leer
  actor: Cliente y Trabajador
  requisitos: R-06, R-22
  envia: desde, hasta
  alcance: los de una cuenta, entre las dos fechas; el cliente, solo los de sus cuentas; el trabajador, los de cualquier cliente. También se descargan en PDF
  valida:
    VAL-21 · «Desde» no es posterior a «hasta»
      campo: desde
      mensaje: "La fecha desde no puede ser posterior a la fecha hasta"
      ejemplo: desde 31/12/2026 y hasta 01/12/2026 → se rechaza
```

```accion
Movimiento · Consultar desde la aplicación
  actor: Aplicación de la empresa
  requisitos: R-21
  envia: iban, desde (opcional)
  alcance: los de una cuenta de la empresa de la API key, también si está cerrada, desde esa fecha (el día «desde» ya entra) o todos si no la manda; del más antiguo al más reciente, con fecha, concepto, referencia, importe (negativo si sale dinero) y saldo que deja
  valida:
    VAL-22 · La cuenta existe y es de la empresa de la API key
      campo: iban
      mensaje: "CUENTA_AJENA"
      ejemplo: Muebles Pérez pide los movimientos de la cuenta de Ana → CUENTA_AJENA
```

```accion
Movimiento · Recibir transferencia
  actor: Otro banco
  requisitos: R-12, R-13
  envia: id, IBAN de origen, nombre del ordenante, IBAN de destino, importe, concepto, fecha en que se ordenó
  hace:
    RN-23 · Si ya llegó una con el mismo id, no hace nada; el banco recuerda el id de todas las que le llegan, también las que ignora o devuelve
    RN-24 · Si el importe es cero o negativo, o le falta algún dato, la ignora: no la abona ni la devuelve
    RN-25 · Si la cuenta de destino existe y está abierta, la abona con un movimiento de transferencia recibida, con la fecha en que llega, aunque el banco de origen no esté en la lista de bancos
      ejemplo: Banco Turia manda 200 € a ES65 1234 … 0001 → entra un movimiento de +200 € con la fecha de hoy
    RN-26 · Si la cuenta de destino no existe o está cerrada, no abona nada y la devuelve al banco de origen: al IBAN de origen, por el mismo importe, con concepto «DEVOLUCION» y el id que devuelve, con un id propio del mismo correlativo que las transferencias (sin guardarse como transferencia), como ordenante el IBAN al que iba y el nombre del banco propio, y con la fecha en que se devuelve. Si el banco de origen no está en la lista, no manda nada
      ejemplo: Banco Turia manda 5678-2026-000012 a ES11 1234 … 0099, que no existe → devuelve 1234-2026-000873 con concepto «DEVOLUCION 5678-2026-000012»
    RN-27 · Una devolución no se devuelve: si su concepto empieza por «DEVOLUCION» y su cuenta no existe o está cerrada, se ignora y el dinero se pierde
    RN-28 · Si la cuenta abonada es de una empresa, le avisa a su aplicación de la transferencia recibida, también si es una devolución; a un particular no se le avisa
```

```accion
Movimiento · Modificar
  no: los movimientos no se tocan (RES-16)
```

```accion
Movimiento · Borrar
  no: los movimientos no se tocan (RES-16)
```

```entidad
Retencion
  descripcion: El dinero que VISA aparta de una cuenta al autorizar un cobro con tarjeta, hasta que le llega el cargo. El banco recuerda también las que ha denegado, con su motivo, y las que ya son cargo, para responder lo mismo si VISA repite la petición.
  idOperacion: texto(40), obligatorio, único — el identificador de la operación de VISA
  fecha: fecha-hora, calculado
  importe: decimal(2), obligatorio
  comercio: texto(100), obligatorio — el nombre que manda VISA; puede ser de otro banco
  referencia: texto(100), obligatorio — la de la tienda, como MP-PED-2026-0012
  estado: enum(PENDIENTE, DENEGADA, CARGADA), obligatorio
  motivo: texto(40) — solo si está denegada
  relaciones:
    hecha con 1 Tarjeta
    aparta de 1 Cuenta
  restricciones:
    RES-17 · Una retención pendiente baja el disponible pero no el saldo, no deja movimiento, no caduca y no se anula: solo desaparece cuando llega su cargo
      requisitos: R-20
  calculados:
    CC-14 · fecha
      cuando: al pedirla VISA
      calculo: el momento en que se autoriza
```

```accion
Retencion · Crear
  actor: VISA
  requisitos: R-20, R-08
  envia: idOperacion, número de tarjeta, caducidad (MM/AA), CVV, importe, comercio (FUC, terminal y nombre), referencia
  valida:
    VAL-23 · El importe es mayor que 0 (pendiente de que VISA admita este motivo)
      campo: importe
      mensaje: "IMPORTE_INCORRECTO"
      ejemplo: importe −10 € → denegada; si no, subiría el disponible
    VAL-24 · La tarjeta existe en este banco
      mensaje: "TARJETA_INEXISTENTE"
    VAL-25 · No está caducada: la caducidad que manda VISA es la de la tarjeta y su mes no ha pasado
      mensaje: "TARJETA_CADUCADA"
      ejemplo: la tarjeta caduca el 11/31 y VISA manda 12/31 → denegada
      ejemplo: la tarjeta caduca el 10/26 y hoy es 07/12/2026 → denegada
    VAL-26 · No está bloqueada ni cancelada (la de una cuenta cerrada está cancelada)
      mensaje: "TARJETA_BLOQUEADA"
    VAL-27 · El CVV coincide
      mensaje: "CVV_INCORRECTO"
    VAL-28 · El disponible de la cuenta de la tarjeta llega al importe
      mensaje: "SALDO_INSUFICIENTE"
      ejemplo: saldo 1.200 €, 300 € retenidos, retención de 1.000 € → denegada aunque el saldo llegue
    VAL-29 · Con este importe no se pasa el límite diario de la tarjeta: lo retenido y lo cargado con ella ese día natural más este importe no supera el límite
      mensaje: "LIMITE_SUPERADO"
      ejemplo: límite 3.000 €, hoy ya 2.800 € entre retenciones y cargos, retención de 300 € → denegada
  hace:
    RN-29 · Las comprobaciones se hacen en este orden y se responde con el primer motivo que falla, sin tocar nada salvo recordar la operación como denegada con su motivo
    RN-30 · Si todo se cumple, responde «autorizado» y crea la retención pendiente: baja el disponible de la cuenta, no el saldo, y no hay movimiento
      ejemplo: disponible 1.200 €, retención de 351 € → disponible 849 €, saldo 1.200 €
    RN-31 · Si VISA repite una operación que ya respondió, no comprueba nada ni retiene otra vez: responde lo mismo que la primera vez, autorizada (aunque ya sea cargo) o denegada con el mismo motivo
```

```accion
Retencion · Leer
  actor: Cliente y Trabajador
  requisitos: R-05, R-22
  alcance: solo las pendientes de cargo, en cada cuenta y en cada tarjeta; el cliente, las suyas; el trabajador, las de cualquier cliente
```

```accion
Retencion · Cargar
  actor: VISA
  requisitos: R-20
  envia: idOperacion
  hace:
    RN-32 · Si hay una retención pendiente con esa operación, la convierte en el movimiento del cargo: por el importe retenido, en negativo, con la fecha de la retención, con la tarjeta, el comercio y la referencia; baja el saldo y la retención pasa a cargada
      ejemplo: saldo 1.200 €, retención de 351 € → saldo 849 €, disponible 849 €
    RN-33 · Si no hay ninguna retención pendiente con esa operación (tampoco si ya se cargó), lo ignora; así la cuenta nunca queda en negativo
    RN-34 · Lo ya retenido se carga igual aunque la tarjeta esté bloqueada o cancelada; no se responde nada a VISA
```

```accion
Retencion · Modificar
  no: una retención no se cambia; solo VISA la crea y la convierte en cargo
```

```accion
Retencion · Borrar
  no: una retención no se anula ni caduca (RES-17)
```

```entidad
Transferencia
  descripcion: La orden de mandar dinero de una cuenta de este banco a un IBAN. Es la entidad central del banco. Solo son transferencias las que se ordenan desde este banco; las que llegan de otro banco solo dejan su movimiento.
  id: texto(16), calculado, único
  fecha: fecha-hora, calculado
  ibanDestino: texto(24), obligatorio
  nombreDestino: texto(100), obligatorio — el destinatario
  importe: decimal(2), obligatorio
  concepto: texto(140), obligatorio — texto libre de quien la ordena; normalmente el número de pedido o de factura que paga
  bancoDestino: texto(100), calculado
  relaciones:
    sale de 1 Cuenta
    deja 1 Movimiento
  restricciones:
    RES-18 · No tiene estados: si se acepta, el importe sale de la cuenta en ese momento y está hecha; si el banco de destino no la puede abonar, no cambia, la devuelve con otra transferencia
    RES-19 · No se modifica ni se borra, y no tiene comisiones, tampoco a otro banco
    RES-29 · El banco no interpreta el concepto, salvo el de una devolución, que empieza por «DEVOLUCION»
  calculados:
    CC-15 · id
      cuando: al aceptarla
      calculo: el código del banco propio, el año y un número correlativo de 6 cifras que vuelve a empezar cada año; lo consumen también las devoluciones que manda el banco
      ejemplo: 1234-2026-000871
    CC-16 · fecha
      cuando: al aceptarla
      calculo: el momento en que se acepta
    CC-17 · bancoDestino
      cuando: cada vez que se enseña
      calculo: el nombre y el código del banco de la lista de bancos actual cuyo código está en el IBAN de destino; si no está en la lista, «Banco desconocido» con el código
      ejemplo: ES13 5678 … → «Banco Turia (5678)»
      ejemplo: ES07 9999 … → «Banco desconocido (9999)»
```

```accion
Transferencia · Crear
  actor: Cliente, o la Aplicación de la empresa en su nombre
  requisitos: R-09, R-11, R-13, R-21, R-08
  envia: cuenta de origen, nombreDestino, ibanDestino, concepto, importe
  valida:
    VAL-30 · La cuenta de origen es una cuenta de quien la ordena
      campo: cuenta de origen
      mensaje: "Elige una cuenta de origen abierta"
      ejemplo: desde la aplicación de la empresa se rechaza con CUENTA_AJENA
    VAL-31 · La cuenta de origen está abierta
      campo: cuenta de origen
      mensaje: "Elige una cuenta de origen abierta"
      ejemplo: desde la aplicación de la empresa se rechaza con CUENTA_CERRADA
    VAL-32 · El nombre del destinatario y el concepto están rellenos
      mensaje: "Rellena todos los campos"
      ejemplo: desde la aplicación de la empresa se rechaza con DATOS_INCOMPLETOS
    VAL-33 · El IBAN de destino es válido: ES y 22 dígitos, con los dígitos de control correctos (módulo 97)
      campo: ibanDestino
      mensaje: "El IBAN de destino no es válido"
      ejemplo: ES13 5678 0001 9900 0000 0101 → válido
      ejemplo: ES14 5678 0001 9900 0000 0101 → no válido (control incorrecto)
      ejemplo: desde la aplicación de la empresa se rechaza con IBAN_INCORRECTO
    VAL-34 · El IBAN de destino no es el de la cuenta de origen
      campo: ibanDestino
      mensaje: "La cuenta de destino no puede ser la de origen"
      ejemplo: desde la aplicación de la empresa se rechaza con IBAN_INCORRECTO
    VAL-35 · Si el IBAN de destino es de este banco, la cuenta existe y está abierta (una cerrada es, para quien ordena, como una que no existe)
      campo: ibanDestino
      mensaje: "La cuenta de destino no existe o está cerrada"
      ejemplo: a ES11 1234 0001 7700 0000 0099 → rechazada
      ejemplo: desde la aplicación de la empresa se rechaza con IBAN_INCORRECTO
    VAL-36 · El importe es mayor que 0
      campo: importe
      mensaje: "El importe tiene que ser mayor que 0"
      ejemplo: desde la aplicación de la empresa se rechaza con IMPORTE_INCORRECTO
    VAL-37 · El disponible de la cuenta de origen llega al importe
      campo: importe
      mensaje: "No tienes disponible suficiente en la cuenta de origen"
      ejemplo: saldo 1.200 €, 300 € retenidos, transferencia de 1.000 € → rechazada
      ejemplo: desde la aplicación de la empresa se rechaza con SALDO_INSUFICIENTE
  hace:
    RN-35 · Las comprobaciones se hacen en este orden y, si falla una, no se hace nada; a la aplicación de la empresa se le responde con el motivo de la primera que falla
    RN-36 · Si se acepta, está hecha al momento: el importe sale de la cuenta de origen con un movimiento de transferencia enviada y se ve su detalle; a la aplicación de la empresa se le responde con su id
      ejemplo: saldo 1.200 €, transferencia de 150 € → saldo 1.050 € y movimiento de −150 €
    RN-37 · Si el IBAN de destino es de este banco, el importe entra en la cuenta de destino con un movimiento de transferencia recibida, y si es de una empresa se le avisa (RN-28)
    RN-38 · Si el código del IBAN de destino es de otro banco de la lista, se le manda la transferencia, con el id, los IBAN, el nombre del titular de la cuenta de origen, el importe, el concepto y la fecha
    RN-39 · Si el código no está en la lista de bancos (no se dio de alta o se borró), se acepta igual y se da por enviada sin mandar nada
      ejemplo: a ES07 9999 … de 100 € → salen 100 € de la cuenta y no se manda nada
    RN-40 · Si después llega su devolución (RN-26 en el otro banco), entra en la cuenta de origen como una transferencia recibida más, con el concepto «DEVOLUCION» y su id; la transferencia no cambia
```

```accion
Transferencia · Leer
  actor: Cliente y Trabajador
  requisitos: R-10, R-22
  alcance: el cliente, las ordenadas desde sus cuentas (todas o las de una, también cerradas); el trabajador, las de cualquier cliente; solo de consulta
```

```accion
Transferencia · Modificar
  no: una transferencia no se modifica (RES-19)
```

```accion
Transferencia · Borrar
  no: una transferencia no se borra (RES-19)
```

```entidad
Tarjeta
  descripcion: Ligada a una cuenta: lo que se paga con ella se resta de esa cuenta. Con ella el cliente paga en las tiendas a través de VISA.
  numero: texto(16), calculado, único
  caducidad: texto(5), calculado — MM/AA
  cvv: texto(3), calculado
  estado: enum(ACTIVA, BLOQUEADA, CANCELADA), obligatorio
  limiteDiario: decimal(2), obligatorio, >= 0
  limitePedido: decimal(2) — más de 5.000 €, pendiente de autorizar
  fechaLimitePedido: fecha-hora — cuándo se pidió el límite pedido
  relaciones:
    pertenece a 1 Cuenta
    tiene 0..N Retencion
    tiene 0..N Movimiento
  restricciones:
    RES-20 · El número no se repite: si al generarlo sale uno que ya existe, se genera otro
      campo: numero
    RES-21 · Solo una tarjeta activa admite pagos nuevos; una cancelada lo es para siempre y no tiene límite pedido
    RES-30 · La caducidad no es un estado: una tarjeta caducada sigue activa, pero VISA no puede retener con ella (VAL-25)
    RES-31 · El límite diario es lo que se puede pagar con la tarjeta en un día natural, sumando las retenciones y los cargos de la tarjeta de ese día; un cargo cuenta en el día de su retención
      campo: limiteDiario
  calculados:
    CC-18 · numero
      cuando: al pedirla
      calculo: el BIN del banco propio, 9 dígitos al azar y el dígito de control de Luhn
      ejemplo: 4111 1112 3456 7892
    CC-19 · caducidad
      cuando: al pedirla
      calculo: el mes y el año de dentro de 5 años
      ejemplo: pedida en noviembre de 2026 → 11/31
    CC-20 · cvv
      cuando: al pedirla
      calculo: 3 dígitos al azar
    CC-21 · limiteDiario
      cuando: al pedirla
      calculo: 3.000 €
```

```accion
Tarjeta · Crear
  actor: Cliente
  requisitos: R-14
  envia: cuenta
  valida:
    VAL-38 · Se ha elegido una cuenta abierta del cliente
      campo: cuenta
      mensaje: "Elige una cuenta abierta"
  hace:
    RN-41 · La tarjeta está al momento, sin aprobación, activa, con su número, su caducidad, su CVV y un límite diario de 3.000 €, y se ve su detalle; una cuenta puede tener varias
```

```accion
Tarjeta · Leer
  actor: Cliente y Trabajador
  requisitos: R-14, R-22
  alcance: el cliente, las suyas, también las canceladas, con su número, caducidad, CVV, límite, lo retenido y los cargos; el trabajador, las de cualquier cliente, solo de consulta
```

```accion
Tarjeta · Modificar
  actor: Cliente
  requisitos: R-16
  envia: limiteDiario
  alcance: solo sus tarjetas no canceladas (cambiar el límite diario)
  valida:
    VAL-39 · El límite diario es un importe de 0 € o más
      campo: limiteDiario
      mensaje: "El límite diario no puede ser negativo"
  hace:
    RN-42 · Si es el mismo límite que ya tiene, sea cual sea, no cambia nada; si había un límite pedido, desaparece
      ejemplo: límite 3.000 €, pedido 8.000 €, guarda 3.000 € → límite 3.000 €, sin límite pedido
    RN-43 · Si es otro de 0 € a 5.000 €, pasa a ser el límite diario al momento, y si había un límite pedido, desaparece; con 0 € no se puede pagar nada
      ejemplo: límite 3.000 €, guarda 4.500 € → límite 4.500 €
    RN-44 · Si es de más de 5.000 €, sin máximo, el límite diario no cambia y el importe queda como límite pedido, con la fecha de ahora, en lugar del que hubiera; sale en el listado de límites por autorizar
      ejemplo: límite 3.000 €, guarda 8.000 € → límite 3.000 €, límite pedido 8.000 €
```

```accion
Tarjeta · Bloquear
  actor: Cliente
  requisitos: R-15
  alcance: solo sus tarjetas activas
  hace:
    RN-51 · Pasa a bloqueada al momento: no admite pagos nuevos, pero lo ya retenido se carga igual
```

```accion
Tarjeta · Desbloquear
  actor: Cliente
  requisitos: R-15
  alcance: solo sus tarjetas bloqueadas
  hace:
    RN-52 · Vuelve a activa al momento
```

```accion
Tarjeta · Cancelar
  actor: Cliente
  requisitos: R-15
  alcance: sus tarjetas activas o bloqueadas, después de confirmarlo
  hace:
    RN-53 · Pasa a cancelada para siempre y pierde el límite pedido, si lo tenía; lo ya retenido se carga igual
```

```accion
Tarjeta · Autorizar límite
  actor: Trabajador
  requisitos: R-17
  alcance: solo desde el listado de límites por autorizar
  valida:
    VAL-40 · La tarjeta sigue teniendo límite pedido (el cliente no lo ha cambiado ni la ha cancelado)
      mensaje: "La tarjeta ya no tiene límite pedido"
  hace:
    RN-54 · El límite pedido pasa a ser el límite diario, deja de haber límite pedido y la fila sale del listado
      ejemplo: límite 3.000 €, pedido 8.000 € → límite 8.000 €
```

```accion
Tarjeta · Rechazar límite
  actor: Trabajador
  requisitos: R-17
  alcance: solo desde el listado de límites por autorizar
  valida:
    VAL-41 · La tarjeta sigue teniendo límite pedido (el cliente no lo ha cambiado ni la ha cancelado)
      mensaje: "La tarjeta ya no tiene límite pedido"
  hace:
    RN-55 · Se queda el límite que tenía, deja de haber límite pedido y la fila sale del listado
```

```accion
Tarjeta · Borrar
  no: una tarjeta no se borra; se cancela (Cancelar) y se sigue viendo con su estado
```

```entidad
Comercio
  descripcion: Lo que da de alta una empresa para cobrar con tarjeta, asociado a la cuenta en la que cobra. Solo las empresas tienen comercios.
  fuc: texto(9), calculado, único
  nombre: texto(100), obligatorio — el que VISA pone en el movimiento del que paga
  estado: enum(ALTA, BAJA), obligatorio
  relaciones:
    es de 1 Cliente
    cobra en 1 Cuenta
    tiene 0..N Terminal
  restricciones:
    RES-22 · La cuenta en la que cobra es una cuenta abierta de la misma empresa cuando se da de alta o se cambia
      campo: cuenta
    RES-23 · Un comercio de baja no se borra ni se vuelve a dar de alta: se sigue viendo con sus abonos, solo de consulta, y ya no cobra
    RES-32 · Mientras un comercio de alta cobre en una cuenta, esa cuenta no se puede cerrar (VAL-20)
  calculados:
    CC-22 · fuc
      cuando: al darlo de alta
      calculo: el código del banco propio y un número correlativo de 5 cifras de los comercios del banco
      ejemplo: el 17.º comercio de Banco Mislata → 123400017
```

```accion
Comercio · Crear
  actor: Cliente empresa
  requisitos: R-18
  envia: nombre, cuenta
  valida:
    VAL-42 · El nombre está relleno
      campo: nombre
      mensaje: "Escribe el nombre del comercio"
    VAL-43 · La cuenta en la que cobra es una cuenta abierta de la empresa
      campo: cuenta
      mensaje: "Elige una cuenta abierta"
  hace:
    RN-56 · Lo da de alta con su FUC y sin terminales, y se ve su detalle; la empresa pone el FUC y la terminal en su aplicación
```

```accion
Comercio · Leer
  actor: Cliente empresa y Trabajador
  requisitos: R-18, R-22
  alcance: la empresa, los suyos, también los de baja, con sus terminales y los abonos de cada una; el trabajador, los de cualquier empresa, solo de consulta
```

```accion
Comercio · Modificar
  actor: Cliente empresa
  requisitos: R-18
  envia: nombre, cuenta
  alcance: solo sus comercios de alta
  valida:
    VAL-44 · El nombre está relleno
      campo: nombre
      mensaje: "Escribe el nombre del comercio"
    VAL-45 · La cuenta en la que cobra es una cuenta abierta de la empresa
      campo: cuenta
      mensaje: "Elige una cuenta abierta"
  hace:
    RN-57 · Cambia el nombre o la cuenta; los abonos que lleguen después entran en la cuenta nueva
```

```accion
Comercio · Dar de baja
  actor: Cliente empresa
  requisitos: R-18
  alcance: solo sus comercios de alta, después de confirmarlo
  hace:
    RN-58 · Pasa a de baja para siempre: ya no cobra (VISA ya no lo encuentra) y deja de impedir cerrar su cuenta
```

```accion
Comercio · Comprobar
  actor: VISA
  requisitos: R-19
  envia: fuc
  valida:
    VAL-46 · El banco tiene el comercio y está de alta
      campo: fuc
      mensaje: "El banco no tiene ese comercio"
      ejemplo: el comercio 123400017 está de baja → «El banco no tiene ese comercio»
  hace:
    RN-59 · Responde con el FUC, el nombre y los números de sus terminales
      ejemplo: 123400017 → «Muebles Pérez», terminales 001 y 002
```

```accion
Comercio · Abonar
  actor: VISA
  requisitos: R-20
  envia: idOperacion, fuc, terminal, importe, referencia
  hace:
    RN-45 · Ingresa el importe entero, sin comisión, en la cuenta en la que cobra el comercio, con un movimiento de abono con la fecha en que llega, la terminal y la referencia; también si el comercio está de baja
      ejemplo: abono de 351 € al 123400017, terminal 001 → +351 € en la cuenta en la que cobra
    RN-46 · Lo ignora, y no entra dinero, si el banco no tiene ese FUC, si la terminal no es de ese comercio o si el comercio está de baja y su cuenta está cerrada; el dinero se pierde
    RN-47 · Si ya se abonó esa operación de VISA, no hace nada; no se responde nada a VISA
```

```accion
Comercio · Borrar
  no: un comercio no se borra; se da de baja (Dar de baja) y se sigue viendo (RES-23)
```

```entidad
Terminal
  descripcion: Como un datáfono: cada uno de los aparatos con los que un comercio cobra con tarjeta. Solo tiene su número.
  numero: texto(3), calculado — único dentro de su comercio
  relaciones:
    es de 1 Comercio
    recibe 0..N Movimiento
  restricciones:
    RES-24 · Una terminal no se cambia ni se da de baja
  calculados:
    CC-23 · numero
      cuando: al añadirla
      calculo: el siguiente número de las terminales del comercio, con 3 cifras
      ejemplo: el comercio tiene 001 y 002 → 003
```

```accion
Terminal · Crear
  actor: Cliente empresa
  requisitos: R-18
  envia: nada
  alcance: solo en sus comercios de alta, cuando quiera
  hace:
    RN-48 · Añade una terminal al comercio, con su número, al momento
```

```accion
Terminal · Leer
  actor: Cliente empresa y Trabajador
  requisitos: R-18, R-22
  alcance: las terminales de un comercio, con los abonos de cada una (fecha, referencia e importe)
  hace:
    RN-49 · Cada abono de una terminal es un movimiento de la cuenta en la que cobraba el comercio cuando llegó
```

```accion
Terminal · Modificar
  no: una terminal solo tiene su número y no se cambia (RES-24)
```

```accion
Terminal · Borrar
  no: una terminal no se da de baja ni se borra (RES-24)
```

```accion
Retencion · Ver en la tarjeta
  actor: Cliente
  requisitos: R-05
  alcance: las retenciones pendientes de una tarjeta, en su detalle
  hace:
    RN-50 · Junto a las retenciones, el detalle de la tarjeta enseña los cargos hechos con ella, que son movimientos de su cuenta
```

Diagramas de datos: las entidades se reparten en varios diagramas para que se lean mejor (además del completo).

```diagrama
Clientes y bancos
  Banco, Cliente, Trabajador
```

```diagrama
Dinero
  Cliente, Cuenta, Movimiento, Transferencia, Retencion
```

```diagrama
Tarjetas y comercios
  Cuenta, Tarjeta, Retencion, Comercio, Terminal, Movimiento
```

## Estados

```estados
Cliente
  [*] -> Desbloqueado : registrarse (CU-01)
  Desbloqueado -> Bloqueado : cuarto intento fallido seguido (RN-09)
  Bloqueado -> Desbloqueado : lo desbloquea un trabajador (CU-21)
```

```estados
Trabajador
  [*] -> Activo : lo da de alta otro trabajador (CU-25)
  Activo -> Baja : lo da de baja otro trabajador [no es él mismo]
  Baja -> [*]
```

```estados
Cuenta
  [*] -> Abierta : abrir cuenta (CU-05)
  Abierta -> Cerrada : cerrar cuenta (CU-08) [saldo 0 €, sin retenciones y sin comercios de alta]
  Cerrada -> [*]
```

```estados
Tarjeta
  [*] -> Activa : pedir tarjeta (CU-11)
  Activa -> Bloqueada : bloquear (CU-13)
  Bloqueada -> Activa : desbloquear (CU-13)
  Activa -> Cancelada : cancelar (CU-14) o cerrar su cuenta
  Bloqueada -> Cancelada : cancelar (CU-14) o cerrar su cuenta
  Cancelada -> [*]
```

```estados
Comercio
  [*] -> Alta : dar de alta (CU-15)
  Alta -> Baja : dar de baja (CU-17)
  Baja -> [*]
```

```estados
Retencion
  [*] -> Pendiente : VISA pide retener [se cumplen todas las comprobaciones]
  [*] -> Denegada : VISA pide retener [falla una comprobación]
  Pendiente -> Cargada : llega el cargo de la misma operación
  Cargada -> [*]
  Denegada -> [*]
```

## Casos de uso

```caso-uso
CU-01 · Registrarse
  actor: Cliente
  requisitos: R-01
  pantallas: P-01, P-02, P-05
  pasos:
    1. En la portada pulsa «Hazte cliente» -> P-02
    2. Elige particular o empresa y escribe el nombre, el DNI o CIF y la contraseña
    3. Pulsa «Registrarse» [Cliente.Crear] -> P-05
    4. Ve su listado de cuentas, vacío
  alternativas:
    1b. Pulsa «Entrar» y entra si ya es cliente (CU-02)
```

```escenario
ESC-01 · Se registra una empresa
  caso: CU-01
  tipo: feliz
  prueba: CC-01, RN-06, RN-07
  partida: No hay ningún cliente con el CIF B46123456
  pasos:
    1. En la portada pulsa «Hazte cliente» -> P-02
    2. Elige «Empresa» y escribe «Muebles Pérez S.L.», «b46 123456» y una contraseña
    3. Pulsa «Registrarse» [Cliente.Crear] -> P-05
  espera:
    - Ve «Mis cuentas» vacío, con el botón «Abrir cuenta»
    - En «Mis datos» su CIF sale como B46123456 y su tipo, empresa
```

```escenario
ESC-02 · Registro con campos vacíos
  caso: CU-01
  tipo: error
  prueba: VAL-01
  partida: Nadie ha entrado
  pasos:
    1. En «Registrarse» elige «Particular», escribe «Ana Pérez» y deja vacío el DNI -> P-02
    2. Pulsa «Registrarse» [Cliente.Crear]
  espera:
    - Ve «Rellena todos los campos» y no se crea ningún cliente
```

```escenario
ESC-03 · DNI o CIF repetido
  caso: CU-01
  tipo: error
  prueba: VAL-02, RES-01
  partida: Ya existe la empresa Muebles Pérez S.L. con CIF B46123456
  pasos:
    1. En «Registrarse» elige «Particular» y escribe «Pedro Gil», «B46 123456» y una contraseña -> P-02
    2. Pulsa «Registrarse» [Cliente.Crear]
  espera:
    - Ve «Ya hay un cliente con ese DNI o CIF» y no se crea ningún cliente
```

```caso-uso
CU-02 · Entrar en la banca online
  actor: Cliente
  requisitos: R-01, R-02
  pantallas: P-01, P-03, P-05
  pasos:
    1. En la portada pulsa «Entrar» -> P-03
    2. Escribe su DNI o CIF y su contraseña y pulsa «Entrar» [Cliente.Entrar] -> P-05
  alternativas:
    1b. Pulsa «Acceso de trabajadores» -> P-04
```

```escenario
ESC-04 · Entra con su DNI en minúsculas
  caso: CU-02
  tipo: feliz
  prueba: CC-01, RN-08
  partida: Ana Pérez, DNI 12345678Z, tiene 2 intentos fallidos seguidos
  pasos:
    1. Ana pulsa «Entrar» -> P-03
    2. Escribe «12345678z» y su contraseña y pulsa «Entrar» [Cliente.Entrar] -> P-05
  espera:
    - Ve su listado de cuentas y sus intentos fallidos vuelven a 0
```

```escenario
ESC-05 · Contraseña incorrecta
  caso: CU-02
  tipo: error
  prueba: VAL-04, CC-02
  partida: Ana no tiene intentos fallidos
  pasos:
    1. Ana escribe «12345678Z» y una contraseña incorrecta y pulsa «Entrar» [Cliente.Entrar] -> P-03
  espera:
    - Ve «DNI o CIF o contraseña incorrectos» y sigue en «Entrar»
    - Tiene 1 intento fallido
```

```escenario
ESC-06 · Al cuarto fallo se bloquea
  caso: CU-02
  tipo: error
  prueba: RN-09, CC-03
  partida: Ana tiene 3 intentos fallidos seguidos
  pasos:
    1. Ana escribe su DNI y una contraseña incorrecta y pulsa «Entrar» [Cliente.Entrar] -> P-03
  espera:
    - Ve «Tu acceso está bloqueado. Pide al banco que lo desbloquee»
    - Su acceso queda bloqueado con la fecha de hoy y sale en el listado de accesos bloqueados del panel
```

```escenario
ESC-07 · Bloqueado, aunque la contraseña sea la buena
  caso: CU-02
  tipo: error
  prueba: VAL-03
  partida: El acceso de Ana está bloqueado, con 4 intentos fallidos
  pasos:
    1. Ana escribe su DNI y su contraseña correcta y pulsa «Entrar» [Cliente.Entrar] -> P-03
  espera:
    - Ve «Tu acceso está bloqueado. Pide al banco que lo desbloquee» y no entra
    - Sus intentos fallidos siguen en 4
```

```caso-uso
CU-03 · Ver mis datos y cambiar la contraseña
  actor: Cliente
  requisitos: R-03
  pantallas: P-23, P-24
  pasos:
    1. En el menú pulsa «Mis datos» y ve su nombre, su tipo y su DNI o CIF [Cliente.Leer] -> P-23
    2. Pulsa «Cambiar la contraseña» -> P-24
    3. Escribe la contraseña actual y la nueva y pulsa «Cambiar la contraseña» [Cliente.Cambiar contraseña] -> P-23
  alternativas:
    3b. Pulsa «Cancelar» -> P-23
```

```escenario
ESC-08 · Cambia la contraseña
  caso: CU-03
  tipo: feliz
  prueba: RN-10
  partida: Ana está dentro de la banca online
  pasos:
    1. Ana entra en «Mis datos» -> P-23
    2. Pulsa «Cambiar la contraseña» -> P-24
    3. Escribe la actual y «nueva2026» y pulsa «Cambiar la contraseña» [Cliente.Cambiar contraseña] -> P-23
  espera:
    - Vuelve a «Mis datos» y la próxima vez entra con «nueva2026»
```

```escenario
ESC-09 · Contraseña actual incorrecta o nueva vacía
  caso: CU-03
  tipo: error
  prueba: VAL-05, VAL-06
  partida: Ana está en «Cambiar la contraseña»
  pasos:
    1. Escribe una contraseña actual incorrecta y «nueva2026» y pulsa «Cambiar la contraseña» [Cliente.Cambiar contraseña] -> P-24
    2. Escribe la actual correcta, deja vacía la nueva y pulsa «Cambiar la contraseña» [Cliente.Cambiar contraseña]
  espera:
    - En el primer intento ve «La contraseña actual no es correcta»
    - En el segundo ve «Escribe la contraseña nueva»
    - La contraseña no cambia
```

```caso-uso
CU-04 · Consultar mis cuentas
  actor: Cliente
  requisitos: R-05
  pantallas: P-05, P-06, P-07, P-13
  pasos:
    1. En el menú pulsa «Cuentas» y ve sus cuentas con IBAN, estado, saldo y disponible [Cuenta.Leer] -> P-05
    2. Pulsa una cuenta -> P-06
    3. Ve sus retenciones pendientes, sus movimientos, las transferencias ordenadas desde ella y sus tarjetas [Retencion.Leer]
    4. Pulsa una retención y ve su detalle -> P-07
  alternativas:
    4b. Pulsa una transferencia -> P-13
    4c. Pulsa una tarjeta -> P-16
```

```escenario
ESC-10 · Saldo y disponible
  caso: CU-04
  tipo: feliz
  prueba: CC-09, RES-17
  partida: ES65 1234 … 0001 de Ana tiene saldo 1.200 € y una retención pendiente de 300 € en «Muebles Pérez»
  pasos:
    1. Ana entra en «Cuentas» -> P-05
    2. Pulsa ES65 1234 … 0001 -> P-06
  espera:
    - En el listado la cuenta sale con saldo 1.200,00 € y disponible 900,00 €
    - En el detalle, la retención sale en «Retenciones pendientes de cargo» con 300,00 € en positivo, y no está entre los movimientos
```

```escenario
ESC-11 · Una cuenta cerrada se sigue viendo, sin botones
  caso: CU-04
  tipo: pantalla
  prueba: RES-13, RUI-05
  partida: Ana tiene abierta ES65 … 0001 y cerrada ES92 … 0002
  pasos:
    1. Ana entra en «Cuentas» -> P-05
    2. Pulsa ES92 … 0002 -> P-06
  espera:
    - En el listado salen las dos, ES92 … 0002 como cerrada y con saldo 0,00 €
    - El detalle de ES92 … 0002 enseña sus movimientos y solo el botón «Descargar PDF»
```

```caso-uso
CU-05 · Abrir una cuenta
  actor: Cliente
  requisitos: R-04
  pantallas: P-05
  pasos:
    1. En «Mis cuentas» pulsa «Abrir cuenta» [Cuenta.Crear] -> P-05
    2. Ve la cuenta nueva en el listado, abierta, con su IBAN y 1.000,00 €
```

```escenario
ESC-12 · Abre su primera cuenta
  caso: CU-05
  tipo: feliz
  prueba: RN-19, RN-20, CC-07, CC-08
  partida: Ana acaba de registrarse, no tiene cuentas y el banco no tiene ninguna
  pasos:
    1. Ana pulsa «Abrir cuenta» [Cuenta.Crear] -> P-05
    2. Pulsa la cuenta nueva -> P-06
  espera:
    - Sale ES65 1234 0001 7500 0000 0001, abierta, con saldo y disponible 1.000,00 €
    - Tiene un solo movimiento, «Saldo inicial», de +1.000,00 €, que deja 1.000,00 €
```

```caso-uso
CU-06 · Consultar movimientos y descargarlos en PDF
  actor: Cliente
  requisitos: R-06
  pantallas: P-06, P-08, P-09, P-13
  pasos:
    1. En el detalle de la cuenta escribe «desde» y «hasta» [Movimiento.Leer] -> P-06
    2. Ve los movimientos de esas fechas, del más reciente al más antiguo
    3. Pulsa un movimiento y ve su detalle según su clase -> P-08
    4. Vuelve y pulsa «Descargar PDF» -> P-09
  alternativas:
    3b. Si es una transferencia enviada, pulsa «Ver la transferencia» -> P-13
```

```escenario
ESC-13 · Movimientos entre dos fechas y PDF
  caso: CU-06
  tipo: feliz
  prueba: CC-11, CC-12
  partida: ES65 … 0001 tiene el saldo inicial del 15/10/2026 y una transferencia enviada «Transferencia a Juan Pérez · Cena de cumpleaños» de −150 € del 03/12/2026, que dejó 850 €
  pasos:
    1. Ana abre ES65 … 0001 y escribe desde 01/12/2026 y hasta 31/12/2026 [Movimiento.Leer] -> P-06
    2. Pulsa la transferencia -> P-08
    3. Vuelve y pulsa «Descargar PDF» -> P-09
  espera:
    - Solo sale la transferencia, no el saldo inicial
    - Su detalle enseña fecha 03/12/2026, importe −150,00 €, saldo 850,00 €, destinatario Juan Pérez, su IBAN y el botón «Ver la transferencia»
    - El PDF lleva el banco, la fecha de emisión, el IBAN, la titular Ana Pérez, el periodo 01/12/2026 – 31/12/2026 y ese movimiento
```

```escenario
ESC-14 · «Desde» posterior a «hasta»
  caso: CU-06
  tipo: error
  prueba: VAL-21
  partida: Ana está en el detalle de ES65 … 0001
  pasos:
    1. Escribe desde 31/12/2026 y hasta 01/12/2026 [Movimiento.Leer] -> P-06
  espera:
    - Ve «La fecha desde no puede ser posterior a la fecha hasta» y el listado no cambia
```

```escenario
ESC-15 · Detalle de un cargo
  caso: CU-06
  tipo: pantalla
  prueba: CC-10, CC-13
  partida: ES65 … 0001 tiene un cargo de −351 € con la tarjeta 4111…7892 en «Muebles Pérez», operación PAG-8891, referencia MP-PED-2026-0012, cuya retención fue el 30/11/2026 a las 23:50
  pasos:
    1. Ana pulsa el cargo en el detalle de la cuenta -> P-08
  espera:
    - Ve el concepto «Tarjeta 4111…7892 · Muebles Pérez · MP-PED-2026-0012», fecha 30/11/2026 23:50, operación PAG-8891, la tarjeta, el comercio y la referencia
    - No hay ningún botón para cambiarlo ni borrarlo
```

```caso-uso
CU-07 · Consultar retenciones
  actor: Cliente
  requisitos: R-05
  pantallas: P-06, P-07, P-16
  pasos:
    1. En el detalle de la cuenta ve las retenciones pendientes de cargo [Retencion.Leer] -> P-06
    2. Pulsa una y ve su operación de VISA, fecha, importe, tarjeta, comercio y referencia -> P-07
  alternativas:
    1b. En el detalle de la tarjeta ve sus retenciones y sus cargos [Retencion.Ver en la tarjeta] -> P-16
```

```escenario
ESC-16 · Solo salen las retenciones pendientes
  caso: CU-07
  tipo: feliz
  prueba: RN-50
  partida: La tarjeta 4111…7892 de Ana tiene una retención pendiente de 300 € en «Muebles Pérez» y un cargo de 20 € en «Imprenta Ruzafa»
  pasos:
    1. Ana abre la tarjeta 4111…7892 [Retencion.Ver en la tarjeta] -> P-16
  espera:
    - En «Retenciones» sale solo la de 300,00 €
    - En «Cargos» sale el de 20,00 €, que lleva a su movimiento
```

```caso-uso
CU-08 · Cerrar una cuenta
  actor: Cliente
  requisitos: R-07
  pantallas: P-06, P-10, P-05
  pasos:
    1. En el detalle de una cuenta abierta pulsa «Cerrar la cuenta» -> P-10
    2. Ve el IBAN, el saldo y el aviso de que se cancelan sus tarjetas, y pulsa «Cerrar la cuenta» [Cuenta.Cerrar] -> P-05
  alternativas:
    2b. Pulsa «Volver» -> P-06
```

```escenario
ESC-17 · Cierra una cuenta a 0 €
  caso: CU-08
  tipo: feliz
  prueba: RN-21, RN-22
  partida: ES92 … 0002 de Ana tiene saldo 0 €, ninguna retención y una tarjeta activa con un límite pedido de 8.000 €
  pasos:
    1. Ana abre ES92 … 0002 y pulsa «Cerrar la cuenta» -> P-10
    2. Pulsa «Cerrar la cuenta» [Cuenta.Cerrar] -> P-05
  espera:
    - En «Mis cuentas» ES92 … 0002 sale cerrada
    - Su tarjeta está cancelada y ya no tiene límite pedido ni sale en el listado de límites por autorizar
```

```escenario
ESC-18 · No se puede cerrar: salen todos los motivos
  caso: CU-08
  tipo: error
  prueba: VAL-18, VAL-19, VAL-20, RUI-09
  partida: ES73 … 0003 de Muebles Pérez tiene saldo 15,30 €, una retención pendiente y el comercio «Muebles Pérez», de alta, cobra en ella
  pasos:
    1. La empresa abre ES73 … 0003 y pulsa «Cerrar la cuenta» -> P-10
  espera:
    - Ve «Su saldo no es 0 €», «Tiene retenciones pendientes de cargo» y «El comercio Muebles Pérez cobra en ella»
    - Solo tiene el botón «Volver» y la cuenta sigue abierta
```

```escenario
ESC-19 · Un comercio de baja no impide cerrar
  caso: CU-08
  tipo: alternativa
  prueba: VAL-20, RN-58
  partida: ES27 … 0004 de Muebles Pérez tiene saldo 0 €, ninguna retención y solo cobra en ella un comercio de baja
  pasos:
    1. La empresa abre ES27 … 0004 y pulsa «Cerrar la cuenta» -> P-10
    2. Pulsa «Cerrar la cuenta» [Cuenta.Cerrar] -> P-05
  espera:
    - La cuenta queda cerrada
```

```caso-uso
CU-09 · Hacer una transferencia
  actor: Cliente
  requisitos: R-09, R-11, R-08
  pantallas: P-11, P-06, P-12, P-13
  pasos:
    1. En el listado de transferencias pulsa «Nueva transferencia» -> P-12
    2. Elige la cuenta de origen, escribe el nombre del destinatario, el IBAN de destino, el concepto y el importe, y ve el banco de destino
    3. Pulsa «Enviar transferencia» [Transferencia.Crear] -> P-13
    4. Ve el detalle de la transferencia hecha
  alternativas:
    1b. En el detalle de una cuenta abierta pulsa «Transferir» y la cuenta de origen ya viene elegida -> P-12
    3b. Pulsa «Cancelar» -> P-11
```

```escenario
ESC-20 · Transferencia a otra cuenta del banco
  caso: CU-09
  tipo: feliz
  prueba: RN-36, RN-37, CC-15, RN-28
  partida: ES65 … 0001 de Ana tiene saldo 1.200 € y ninguna retención; ES73 … 0003 es de Muebles Pérez; la última transferencia del año fue la 1234-2026-000870
  pasos:
    1. Ana abre ES65 … 0001 y pulsa «Transferir» -> P-12
    2. Escribe «Muebles Pérez S.L.», ES73 1234 0001 7400 0000 0003, concepto «MP-PED-2026-0012» e importe 351
    3. Pulsa «Enviar transferencia» [Transferencia.Crear] -> P-13
  espera:
    - Ve la transferencia 1234-2026-000871 con banco de destino «Banco Mislata (1234)»
    - El saldo de ES65 … 0001 baja a 849,00 €, con un movimiento de −351,00 €
    - En ES73 … 0003 entra un movimiento de +351,00 € «Transferencia de Ana Pérez · MP-PED-2026-0012»
    - La aplicación de Muebles Pérez recibe el aviso de la transferencia recibida
```

```escenario
ESC-21 · Transferencia a otro banco de la lista
  caso: CU-09
  tipo: feliz
  prueba: RN-38, CC-17
  partida: ES65 … 0001 tiene saldo 1.200 €; Banco Turia (5678) está en la lista de bancos
  pasos:
    1. Ana pulsa «Nueva transferencia» -> P-12
    2. Elige ES65 … 0001, escribe «Luis Gil», ES13 5678 0001 9900 0000 0101, «Cena» e importe 100
    3. Pulsa «Enviar transferencia» [Transferencia.Crear] -> P-13
  espera:
    - Mientras escribe el IBAN ve el banco de destino «Banco Turia (5678)»
    - El saldo baja a 1.100,00 € y a Banco Turia se le manda la transferencia
```

```escenario
ESC-22 · Transferencia a un banco que no está en la lista
  caso: CU-09
  tipo: alternativa
  prueba: RN-39, RUI-13
  partida: ES65 … 0001 tiene saldo 1.200 €; el código 9999 no está en la lista de bancos
  pasos:
    1. Ana escribe ES07 9999 0001 4200 0000 0007, «Marta Gil», «Regalo» e importe 100 -> P-12
    2. Pulsa «Enviar transferencia» [Transferencia.Crear] -> P-13
  espera:
    - Ve «Banco desconocido (9999)» y se le deja enviar
    - El saldo baja a 1.100,00 € y no se manda nada a ningún banco
```

```escenario
ESC-23 · Falta el nombre o el concepto
  caso: CU-09
  tipo: error
  prueba: VAL-32
  partida: ES65 … 0001 tiene saldo 1.200 €
  pasos:
    1. Ana escribe ES13 5678 … 0101 e importe 100 y deja vacío el concepto -> P-12
    2. Pulsa «Enviar transferencia» [Transferencia.Crear]
  espera:
    - Ve «Rellena todos los campos» y no se hace nada
```

```escenario
ESC-24 · IBAN de destino no válido
  caso: CU-09
  tipo: error
  prueba: VAL-33
  partida: ES65 … 0001 tiene saldo 1.200 €
  pasos:
    1. Ana escribe «Luis Gil», ES14 5678 0001 9900 0000 0101, «Cena» e importe 100 -> P-12
    2. Pulsa «Enviar transferencia» [Transferencia.Crear]
  espera:
    - Ve «El IBAN de destino no es válido» y no se hace nada
```

```escenario
ESC-25 · Destino igual que origen
  caso: CU-09
  tipo: error
  prueba: VAL-34
  partida: Ana tiene ES65 … 0001 elegida como cuenta de origen
  pasos:
    1. Escribe «Ana Pérez», ES65 1234 0001 7500 0000 0001, «Ahorro» e importe 10 -> P-12
    2. Pulsa «Enviar transferencia» [Transferencia.Crear]
  espera:
    - Ve «La cuenta de destino no puede ser la de origen» y no se hace nada
```

```escenario
ESC-26 · Cuenta de destino del banco que no existe o está cerrada
  caso: CU-09
  tipo: error
  prueba: VAL-35
  partida: ES11 1234 0001 7700 0000 0099 no es de ninguna cuenta; ES92 … 0002 está cerrada
  pasos:
    1. Ana escribe «Pedro», ES11 1234 0001 7700 0000 0099, «Pago» e importe 10 y pulsa «Enviar transferencia» [Transferencia.Crear] -> P-12
    2. Cambia el IBAN a ES92 1234 0001 7100 0000 0002 y pulsa «Enviar transferencia» [Transferencia.Crear]
  espera:
    - Las dos veces ve «La cuenta de destino no existe o está cerrada» y no se hace nada
```

```escenario
ESC-27 · Importe cero
  caso: CU-09
  tipo: error
  prueba: VAL-36
  partida: ES65 … 0001 tiene saldo 1.200 €
  pasos:
    1. Ana escribe «Luis Gil», ES13 5678 … 0101, «Cena» e importe 0 -> P-12
    2. Pulsa «Enviar transferencia» [Transferencia.Crear]
  espera:
    - Ve «El importe tiene que ser mayor que 0» y no se hace nada
```

```escenario
ESC-28 · Más que el disponible, aunque menos que el saldo
  caso: CU-09
  tipo: error
  prueba: VAL-37, RES-12
  partida: ES65 … 0001 tiene saldo 1.200 € y 300 € retenidos (disponible 900 €)
  pasos:
    1. Ana escribe «Luis Gil», ES13 5678 … 0101, «Coche» e importe 1.000 -> P-12
    2. Pulsa «Enviar transferencia» [Transferencia.Crear]
  espera:
    - Ve «No tienes disponible suficiente en la cuenta de origen» y el saldo sigue en 1.200,00 €
```

```escenario
ESC-29 · Solo se puede elegir una cuenta abierta
  caso: CU-09
  tipo: pantalla
  prueba: VAL-30, VAL-31, RUI-12
  partida: Ana tiene abierta ES65 … 0001 y cerrada ES92 … 0002
  pasos:
    1. Ana pulsa «Nueva transferencia» -> P-12
  espera:
    - En «Cuenta de origen» solo sale ES65 … 0001, con su disponible
    - Si no elige ninguna y envía, ve «Elige una cuenta de origen abierta»
```

```caso-uso
CU-10 · Consultar las transferencias ordenadas
  actor: Cliente
  requisitos: R-10
  pantallas: P-11, P-13
  pasos:
    1. En el menú pulsa «Transferencias» y ve las ordenadas desde todas sus cuentas [Transferencia.Leer] -> P-11
    2. Elige una cuenta para ver solo las suyas
    3. Pulsa una y ve su detalle -> P-13
```

```escenario
ESC-30 · El banco de destino sale de la lista actual
  caso: CU-10
  tipo: pantalla
  prueba: CC-17, RN-05
  partida: Ana hizo una transferencia a ES13 5678 … 0101 cuando Banco Turia estaba en la lista; después un trabajador lo borró
  pasos:
    1. Ana entra en «Transferencias» [Transferencia.Leer] -> P-11
    2. Pulsa esa transferencia -> P-13
  espera:
    - El banco de destino sale como «Banco desconocido (5678)»
    - No hay ningún botón para cambiarla ni borrarla
```

```caso-uso
CU-11 · Pedir una tarjeta
  actor: Cliente
  requisitos: R-14
  pantallas: P-14, P-15, P-16
  pasos:
    1. En el menú pulsa «Tarjetas» [Tarjeta.Leer] -> P-14
    2. Pulsa «Pedir tarjeta» -> P-15
    3. Elige una de sus cuentas abiertas y pulsa «Pedir tarjeta» [Tarjeta.Crear] -> P-16
```

```escenario
ESC-31 · Pide una tarjeta
  caso: CU-11
  tipo: feliz
  prueba: RN-41, CC-18, CC-19, CC-20, CC-21
  partida: Ana tiene abierta ES65 … 0001; es noviembre de 2026
  pasos:
    1. Ana pulsa «Pedir tarjeta» -> P-15
    2. Elige ES65 … 0001 y pulsa «Pedir tarjeta» [Tarjeta.Crear] -> P-16
  espera:
    - Ve una tarjeta activa que empieza por 411111, de 16 dígitos con el control de Luhn correcto, caducidad 11/31, un CVV de 3 dígitos y límite diario 3.000,00 €
```

```escenario
ESC-32 · Sin cuentas abiertas
  caso: CU-11
  tipo: error
  prueba: VAL-38, RUI-17
  partida: Ana solo tiene la cuenta ES92 … 0002, cerrada
  pasos:
    1. Ana pulsa «Pedir tarjeta» -> P-15
    2. Pulsa «Pedir tarjeta» sin elegir cuenta [Tarjeta.Crear]
  espera:
    - Ve «No tienes cuentas abiertas» y luego «Elige una cuenta abierta», y no se crea ninguna tarjeta
```

```caso-uso
CU-12 · Cambiar el límite diario
  actor: Cliente
  requisitos: R-16
  pantallas: P-14, P-16
  pasos:
    1. En el listado de sus tarjetas pulsa una -> P-16
    2. Escribe el límite diario nuevo y pulsa «Guardar» [Tarjeta.Modificar]
    3. Ve el límite nuevo o, si pasa de 5.000 €, el límite pedido pendiente de autorizar
```

```escenario
ESC-33 · Sube el límite hasta 5.000 €
  caso: CU-12
  tipo: feliz
  prueba: RN-43
  partida: La tarjeta 4111…7892 tiene límite 3.000 € y ninguno pedido
  pasos:
    1. Ana abre la tarjeta -> P-16
    2. Escribe 4.500 y pulsa «Guardar» [Tarjeta.Modificar]
  espera:
    - El límite diario pasa a 4.500,00 € al momento
```

```escenario
ESC-34 · Pide más de 5.000 €
  caso: CU-12
  tipo: alternativa
  prueba: RN-44
  partida: La tarjeta 4111…7892 tiene límite 3.000 €
  pasos:
    1. Ana abre la tarjeta -> P-16
    2. Escribe 8.000 y pulsa «Guardar» [Tarjeta.Modificar]
  espera:
    - El límite diario sigue en 3.000,00 € y sale «Límite pedido: 8.000,00 €, pendiente de autorizar»
    - La tarjeta sale en el listado de límites por autorizar con la fecha de ahora
```

```escenario
ESC-35 · Vuelve a poner el mismo límite
  caso: CU-12
  tipo: alternativa
  prueba: RN-42
  partida: La tarjeta tiene límite 3.000 € y un límite pedido de 8.000 €
  pasos:
    1. Ana abre la tarjeta, escribe 3.000 y pulsa «Guardar» [Tarjeta.Modificar] -> P-16
  espera:
    - El límite sigue en 3.000,00 € y ya no hay límite pedido
```

```escenario
ESC-36 · Límite negativo
  caso: CU-12
  tipo: error
  prueba: VAL-39
  partida: La tarjeta tiene límite 3.000 €
  pasos:
    1. Ana escribe −100 y pulsa «Guardar» [Tarjeta.Modificar] -> P-16
  espera:
    - Ve «El límite diario no puede ser negativo» y no cambia nada
```

```caso-uso
CU-13 · Bloquear y desbloquear una tarjeta
  actor: Cliente
  requisitos: R-15
  pantallas: P-16
  pasos:
    1. En el detalle de una tarjeta activa pulsa «Bloquear» [Tarjeta.Bloquear] -> P-16
    2. Cuando aparece, pulsa «Desbloquear» [Tarjeta.Desbloquear]
```

```escenario
ESC-37 · Bloquea la tarjeta que no encuentra
  caso: CU-13
  tipo: feliz
  prueba: RN-51, RN-52
  partida: La tarjeta 4111…7892 está activa
  pasos:
    1. Ana abre la tarjeta y pulsa «Bloquear» [Tarjeta.Bloquear] -> P-16
    2. Pulsa «Desbloquear» [Tarjeta.Desbloquear]
  espera:
    - Tras el paso 1 sale bloqueada y el botón pasa a ser «Desbloquear»; VISA no puede retener con ella
    - Tras el paso 2 vuelve a estar activa
```

```caso-uso
CU-14 · Cancelar una tarjeta
  actor: Cliente
  requisitos: R-15
  pantallas: P-16, P-17
  pasos:
    1. En el detalle de la tarjeta pulsa «Cancelar la tarjeta» -> P-17
    2. Ve el aviso y pulsa «Cancelar la tarjeta» [Tarjeta.Cancelar] -> P-16
  alternativas:
    2b. Pulsa «Volver» -> P-16
```

```escenario
ESC-38 · Cancela una tarjeta con un límite pedido
  caso: CU-14
  tipo: feliz
  prueba: RN-53, RUI-20
  partida: La tarjeta 4111…7892 está activa, con un límite pedido de 8.000 € y una retención pendiente de 50 €
  pasos:
    1. Ana pulsa «Cancelar la tarjeta» -> P-17
    2. Pulsa «Cancelar la tarjeta» [Tarjeta.Cancelar] -> P-16
  espera:
    - La tarjeta sale cancelada, sin campos ni botones y sin límite pedido
    - La retención de 50 € sigue pendiente y se cargará cuando llegue su cargo
```

```caso-uso
CU-15 · Dar de alta un comercio
  actor: Cliente empresa
  requisitos: R-18
  pantallas: P-18, P-19, P-20
  pasos:
    1. En el menú pulsa «Comercios» [Comercio.Leer] -> P-18
    2. Pulsa «Nuevo comercio» -> P-19
    3. Escribe el nombre, elige una cuenta abierta y pulsa «Dar de alta el comercio» [Comercio.Crear] -> P-20
    4. Pulsa «Añadir terminal» las veces que quiera [Terminal.Crear]
```

```escenario
ESC-39 · Da de alta un comercio con dos terminales
  caso: CU-15
  tipo: feliz
  prueba: RN-56, CC-22, RN-48, CC-23
  partida: Muebles Pérez tiene abierta ES73 … 0003; el banco ya tiene 16 comercios
  pasos:
    1. La empresa pulsa «Nuevo comercio» -> P-19
    2. Escribe «Muebles Pérez», elige ES73 … 0003 y pulsa «Dar de alta el comercio» [Comercio.Crear] -> P-20
    3. Pulsa «Añadir terminal» dos veces [Terminal.Crear]
  espera:
    - El comercio tiene el FUC 123400017, está de alta y al principio sale «Todavía no tiene terminales»
    - Después tiene las terminales 001 y 002
```

```escenario
ESC-40 · Sin nombre o sin cuenta abierta
  caso: CU-15
  tipo: error
  prueba: VAL-42, VAL-43
  partida: Muebles Pérez está en «Nuevo comercio»
  pasos:
    1. Deja vacío el nombre, elige ES73 … 0003 y pulsa «Dar de alta el comercio» [Comercio.Crear] -> P-19
    2. Escribe «Muebles Pérez», no elige cuenta y pulsa «Dar de alta el comercio» [Comercio.Crear]
  espera:
    - En el primer intento ve «Escribe el nombre del comercio»
    - En el segundo ve «Elige una cuenta abierta»
    - No se crea ningún comercio
```

```caso-uso
CU-16 · Cambiar un comercio
  actor: Cliente empresa
  requisitos: R-18
  pantallas: P-18, P-20
  pasos:
    1. En el listado de sus comercios pulsa uno de alta -> P-20
    2. Cambia el nombre o la cuenta en la que cobra y pulsa «Guardar» [Comercio.Modificar]
```

```escenario
ESC-41 · Cambia la cuenta en la que cobra
  caso: CU-16
  tipo: feliz
  prueba: RN-57
  partida: El comercio 123400017 cobra en ES73 … 0003; Muebles Pérez también tiene abierta ES27 … 0004
  pasos:
    1. La empresa abre el comercio -> P-20
    2. Elige ES27 … 0004 y pulsa «Guardar» [Comercio.Modificar]
  espera:
    - El comercio cobra en ES27 … 0004 y el próximo abono entra en ella
```

```escenario
ESC-42 · Nombre vacío o cuenta no abierta al cambiar
  caso: CU-16
  tipo: error
  prueba: VAL-44, VAL-45
  partida: El comercio 123400017 está de alta
  pasos:
    1. La empresa borra el nombre y pulsa «Guardar» [Comercio.Modificar] -> P-20
    2. Escribe el nombre, deja sin elegir la cuenta y pulsa «Guardar» [Comercio.Modificar]
  espera:
    - Primero ve «Escribe el nombre del comercio» y después «Elige una cuenta abierta»; no cambia nada
```

```caso-uso
CU-17 · Dar de baja un comercio
  actor: Cliente empresa
  requisitos: R-18
  pantallas: P-20, P-21, P-18
  pasos:
    1. En el detalle de un comercio de alta pulsa «Dar de baja el comercio» -> P-21
    2. Ve el aviso y pulsa «Dar de baja el comercio» [Comercio.Dar de baja] -> P-18
  alternativas:
    2b. Pulsa «Volver» -> P-20
```

```escenario
ESC-43 · Da de baja un comercio
  caso: CU-17
  tipo: feliz
  prueba: RN-58, RES-23, RUI-23
  partida: El comercio 123400017 está de alta, con dos terminales y abonos
  pasos:
    1. La empresa pulsa «Dar de baja el comercio» -> P-21
    2. Pulsa «Dar de baja el comercio» [Comercio.Dar de baja] -> P-18
    3. Pulsa el comercio en el listado -> P-20
  espera:
    - Sigue en el listado, de baja
    - Su detalle es solo de consulta: no tiene «Guardar», «Añadir terminal» ni «Dar de baja el comercio»
    - VISA ya no lo encuentra al comprobarlo
```

```caso-uso
CU-18 · Consultar los abonos de una terminal
  actor: Cliente empresa
  requisitos: R-18
  pantallas: P-20, P-22, P-08
  pasos:
    1. En el detalle del comercio pulsa una terminal [Terminal.Leer] -> P-22
    2. Ve sus abonos con fecha, referencia e importe
    3. Pulsa un abono y ve el detalle del movimiento -> P-08
```

```escenario
ESC-44 · Abonos de la terminal 001
  caso: CU-18
  tipo: feliz
  prueba: RN-49
  partida: La terminal 001 del comercio 123400017 recibió un abono de 351 € con referencia MP-PED-2026-0012 cuando el comercio cobraba en ES73 … 0003
  pasos:
    1. La empresa abre la terminal 001 [Terminal.Leer] -> P-22
    2. Pulsa el abono -> P-08
  espera:
    - Sale el abono de 351,00 € con su fecha y su referencia
    - Su detalle es un movimiento de ES73 … 0003 con la operación de VISA, la terminal 001 y la referencia
```

```caso-uso
CU-19 · Entrar en el panel
  actor: Trabajador
  requisitos: R-26
  pantallas: P-01, P-04, P-25
  pasos:
    1. En la portada pulsa «Acceso de trabajadores» -> P-04
    2. Escribe su email y su contraseña y pulsa «Entrar» [Trabajador.Entrar] -> P-25
```

```escenario
ESC-45 · Entra el primer trabajador
  caso: CU-19
  tipo: feliz
  prueba: RES-06, RN-15
  partida: La aplicación se acaba de instalar
  pasos:
    1. Pulsa «Acceso de trabajadores» -> P-04
    2. Escribe admin@bancomislata.es y admin y pulsa «Entrar» [Trabajador.Entrar] -> P-25
  espera:
    - Ve el listado de clientes, con el menú del panel
```

```escenario
ESC-46 · Email o contraseña incorrectos
  caso: CU-19
  tipo: error
  prueba: VAL-11, RES-07
  partida: Existe admin@bancomislata.es
  pasos:
    1. Escribe admin@bancomislata.es y una contraseña incorrecta cinco veces, pulsando «Entrar» cada vez [Trabajador.Entrar] -> P-04
    2. Escribe la buena y pulsa «Entrar» [Trabajador.Entrar] -> P-25
  espera:
    - Las cinco primeras veces ve «Email o contraseña incorrectos»
    - La sexta entra: al trabajador no se le bloquea el acceso
```

```caso-uso
CU-20 · Atender a un cliente
  actor: Trabajador
  requisitos: R-22
  pantallas: P-25, P-26, P-29, P-30, P-31, P-32, P-33, P-34, P-35, P-09
  pasos:
    1. En el listado de clientes filtra por tipo o busca por nombre, DNI o CIF [Cliente.Leer] -> P-25
    2. Pulsa un cliente y ve sus datos, su acceso, sus cuentas, tarjetas y comercios y, si es una empresa, su API key -> P-26
    3. Pulsa una cuenta y ve su detalle, solo de consulta [Cuenta.Leer] -> P-29
    4. Filtra los movimientos por fechas y pulsa uno [Movimiento.Leer] -> P-30
  alternativas:
    3b. Pulsa una tarjeta [Tarjeta.Leer] -> P-33
    3c. Pulsa un comercio [Comercio.Leer] -> P-34
    4b. Pulsa «Descargar PDF» -> P-09
    4c. Pulsa una retención -> P-31
    4d. Pulsa una transferencia -> P-32
```

```escenario
ESC-47 · Busca una empresa y mira su cuenta
  caso: CU-20
  tipo: feliz
  prueba: RUI-26, RUI-29
  partida: Existen Ana Pérez (particular) y Muebles Pérez S.L. (empresa, 2 cuentas, 1 tarjeta)
  pasos:
    1. El trabajador elige el tipo «Empresas» y busca «b46» [Cliente.Leer] -> P-25
    2. Pulsa Muebles Pérez S.L. -> P-26
    3. Pulsa ES73 … 0003 [Cuenta.Leer] -> P-29
  espera:
    - En el listado solo sale Muebles Pérez S.L., con 2 cuentas y 1 tarjeta
    - En la cuenta ve lo mismo que la empresa, sin «Transferir» ni «Cerrar la cuenta»; solo el filtro de fechas y «Descargar PDF»
```

```caso-uso
CU-21 · Desbloquear el acceso de un cliente
  actor: Trabajador
  requisitos: R-23
  pantallas: P-27, P-26
  pasos:
    1. En el menú pulsa «Bloqueados» y ve los clientes con el acceso bloqueado -> P-27
    2. Pulsa «Desbloquear» en la fila de un cliente [Cliente.Desbloquear]
  alternativas:
    2b. Pulsa la fila para ver antes el detalle del cliente -> P-26
```

```escenario
ESC-48 · Desbloquea a Ana
  caso: CU-21
  tipo: feliz
  prueba: RN-11
  partida: El acceso de Ana está bloqueado desde el 05/12/2026, con 4 intentos fallidos
  pasos:
    1. El trabajador entra en «Bloqueados» -> P-27
    2. Pulsa «Desbloquear» en la fila de Ana [Cliente.Desbloquear]
  espera:
    - Ana sale del listado y su detalle dice «no bloqueado»
    - Ana entra con su contraseña, y si vuelve a fallar empieza a contar desde 0
```

```caso-uso
CU-22 · Crear la API key de una empresa
  actor: Trabajador
  requisitos: R-24
  pantallas: P-26
  pasos:
    1. En el detalle de una empresa pulsa «Crear API key» [Cliente.Crear API key] -> P-26
    2. Ve la clave nueva y su fecha, y se la da a la empresa
```

```escenario
ESC-49 · Crea otra vez la API key
  caso: CU-22
  tipo: feliz
  prueba: RN-12, CC-04, CC-05
  partida: Muebles Pérez tiene una API key creada el 01/11/2026
  pasos:
    1. El trabajador abre Muebles Pérez y pulsa «Crear API key» [Cliente.Crear API key] -> P-26
  espera:
    - Sale una clave nueva con la fecha de hoy
    - Con la clave anterior la aplicación de Muebles Pérez ya no puede ordenar transferencias ni consultar movimientos
```

```caso-uso
CU-23 · Autorizar o rechazar un límite pedido
  actor: Trabajador
  requisitos: R-17
  pantallas: P-28, P-33
  pasos:
    1. En el menú pulsa «Límites» y ve los límites pedidos -> P-28
    2. Pulsa «Autorizar» en una fila [Tarjeta.Autorizar límite]
  alternativas:
    2b. Pulsa «Rechazar» [Tarjeta.Rechazar límite]
    2c. Pulsa la fila para mirar antes la tarjeta -> P-33
```

```escenario
ESC-50 · Autoriza un límite de 8.000 €
  caso: CU-23
  tipo: feliz
  prueba: RN-54
  partida: La tarjeta 4111…7892 de Ana tiene límite 3.000 € y un límite pedido de 8.000 €
  pasos:
    1. El trabajador entra en «Límites» -> P-28
    2. Pulsa «Autorizar» en la fila de la tarjeta [Tarjeta.Autorizar límite]
  espera:
    - La fila desaparece y la tarjeta tiene límite diario 8.000,00 €, sin límite pedido
```

```escenario
ESC-51 · Rechaza un límite
  caso: CU-23
  tipo: alternativa
  prueba: RN-55
  partida: La tarjeta 4111…7892 tiene límite 3.000 € y un límite pedido de 8.000 €
  pasos:
    1. El trabajador pulsa «Rechazar» en la fila [Tarjeta.Rechazar límite] -> P-28
  espera:
    - La fila desaparece y la tarjeta sigue con límite 3.000,00 €, sin límite pedido
```

```escenario
ESC-52 · El cliente ya lo había cambiado
  caso: CU-23
  tipo: error
  prueba: VAL-40, VAL-41
  partida: El trabajador tiene abierto el listado con la tarjeta de Ana pidiendo 8.000 €; mientras tanto Ana pone 3.000 €, el que ya tenía
  pasos:
    1. El trabajador pulsa «Autorizar» en esa fila [Tarjeta.Autorizar límite] -> P-28
  espera:
    - Ve «La tarjeta ya no tiene límite pedido», no cambia nada y la fila desaparece
```

```caso-uso
CU-24 · Llevar la lista de bancos
  actor: Trabajador
  requisitos: R-25
  pantallas: P-36, P-37, P-38, P-39
  pasos:
    1. En el menú pulsa «Bancos» [Banco.Leer] -> P-36
    2. Pulsa «Nuevo banco» -> P-37
    3. Escribe el código y el nombre y pulsa «Dar de alta el banco» [Banco.Crear] -> P-38
    4. Cambia el nombre y pulsa «Guardar» [Banco.Modificar]
    5. Pulsa «Borrar el banco» [Banco.Borrar] -> P-36
  alternativas:
    2b. Pulsa el banco propio, cambia su nombre y pulsa «Guardar» [Banco.Modificar] -> P-39
```

```escenario
ESC-53 · Da de alta Banco Turia
  caso: CU-24
  tipo: feliz
  prueba: RN-01
  partida: En la lista solo está Banco Mislata (1234), propio
  pasos:
    1. El trabajador pulsa «Nuevo banco» -> P-37
    2. Escribe 5678 y «Banco Turia» y pulsa «Dar de alta el banco» [Banco.Crear] -> P-38
  espera:
    - En el listado salen Banco Mislata, marcado «Propio», y Banco Turia
```

```escenario
ESC-54 · Código mal o repetido, nombre vacío
  caso: CU-24
  tipo: error
  prueba: VAL-14, VAL-15, VAL-16, RES-09
  partida: En la lista están Banco Mislata (1234) y Banco Turia (5678)
  pasos:
    1. Escribe 567 y «Banco Huerta» y pulsa «Dar de alta el banco» [Banco.Crear] -> P-37
    2. Escribe 5678 y «Banco Huerta» y pulsa «Dar de alta el banco» [Banco.Crear]
    3. Escribe 4321, deja vacío el nombre y pulsa «Dar de alta el banco» [Banco.Crear]
  espera:
    - Ve, por orden, «El código tiene que tener 4 dígitos», «Ya hay un banco con ese código» y «Escribe el nombre del banco»
    - No se añade ningún banco
```

```escenario
ESC-55 · Cambia el nombre y borra un banco
  caso: CU-24
  tipo: alternativa
  prueba: RN-02, RN-03, RN-04, VAL-17, RES-10
  partida: Banco Turia (5678) está en la lista
  pasos:
    1. El trabajador abre Banco Turia -> P-38
    2. Deja vacío el nombre y pulsa «Guardar» [Banco.Modificar]
    3. Escribe «Banco del Turia» y pulsa «Guardar» [Banco.Modificar]
    4. Pulsa «Borrar el banco» [Banco.Borrar] -> P-36
  espera:
    - En el paso 2 ve «Escribe el nombre del banco»
    - En el paso 3 el código 5678 no se puede cambiar y el nombre nuevo se ve en las transferencias a ese banco
    - En el paso 4 vuelve al listado, sin confirmar, y Banco del Turia ya no está
```

```escenario
ESC-56 · El banco propio no se borra
  caso: CU-24
  tipo: pantalla
  prueba: RES-08, RES-11, RUI-38
  partida: Banco Mislata (1234) es el propio, con BIN 411111
  pasos:
    1. El trabajador abre Banco Mislata [Banco.Leer] -> P-39
  espera:
    - Ve el código 1234 y el BIN 411111 de solo lectura y el campo del nombre
    - No hay «Borrar el banco» y no se ve la API key de VISA
```

```caso-uso
CU-25 · Gestionar los trabajadores
  actor: Trabajador
  requisitos: R-26
  pantallas: P-40, P-41, P-42, P-43
  pasos:
    1. En el menú pulsa «Trabajadores» [Trabajador.Leer] -> P-40
    2. Pulsa «Nuevo trabajador» -> P-41
    3. Escribe nombre, email y contraseña y pulsa «Dar de alta al trabajador» [Trabajador.Crear] -> P-42
    4. Pulsa «Dar de baja al trabajador» [Trabajador.Dar de baja] -> P-40
  alternativas:
    2b. Pulsa su propia fila -> P-43
```

```escenario
ESC-57 · Da de alta y de baja a un trabajador
  caso: CU-25
  tipo: feliz
  prueba: RN-13, CC-06, RN-17, RN-18
  partida: Solo existe admin@bancomislata.es
  pasos:
    1. El trabajador pulsa «Nuevo trabajador» -> P-41
    2. Escribe «Laura Gil», laura@bancomislata.es y una contraseña y pulsa «Dar de alta al trabajador» [Trabajador.Crear] -> P-42
    3. Pulsa «Dar de baja al trabajador» [Trabajador.Dar de baja] -> P-40
  espera:
    - Tras el paso 2 ve a Laura Gil con la fecha de alta de hoy
    - Tras el paso 3 vuelve al listado, sin confirmar, y Laura ya no sale; ya no puede entrar
```

```escenario
ESC-58 · Campos vacíos o email repetido
  caso: CU-25
  tipo: error
  prueba: VAL-07, VAL-08, RES-05
  partida: Laura Gil, laura@bancomislata.es, está dada de baja
  pasos:
    1. Escribe «Pedro Ruiz», deja vacío el email y pulsa «Dar de alta al trabajador» [Trabajador.Crear] -> P-41
    2. Escribe laura@bancomislata.es y una contraseña y pulsa «Dar de alta al trabajador» [Trabajador.Crear]
  espera:
    - Primero ve «Rellena todos los campos» y después «Ya hay un trabajador con ese email»
```

```escenario
ESC-59 · Nadie se da de baja a sí mismo
  caso: CU-25
  tipo: pantalla
  prueba: RES-27, RUI-40
  partida: admin@bancomislata.es está dentro del panel
  pasos:
    1. Entra en «Trabajadores» y pulsa su propia fila -> P-43
  espera:
    - Llega a «Mis datos», que no tiene «Dar de baja al trabajador»
```

```caso-uso
CU-26 · Mis datos del trabajador
  actor: Trabajador
  requisitos: R-26
  pantallas: P-43, P-44
  pasos:
    1. En el menú pulsa «Mis datos» -> P-43
    2. Cambia el nombre o el email y pulsa «Guardar» [Trabajador.Modificar]
    3. Pulsa «Cambiar la contraseña» -> P-44
    4. Escribe la actual y la nueva y pulsa «Cambiar la contraseña» [Trabajador.Cambiar contraseña] -> P-43
```

```escenario
ESC-60 · Cambia su email
  caso: CU-26
  tipo: feliz
  prueba: RN-14
  partida: El trabajador admin@bancomislata.es está dentro
  pasos:
    1. Entra en «Mis datos» -> P-43
    2. Escribe director@bancomislata.es y pulsa «Guardar» [Trabajador.Modificar]
  espera:
    - La próxima vez entra con director@bancomislata.es
```

```escenario
ESC-61 · Errores en sus datos y en su contraseña
  caso: CU-26
  tipo: error
  prueba: VAL-09, VAL-10, VAL-12, VAL-13
  partida: Existe también laura@bancomislata.es, de baja
  pasos:
    1. Deja vacío el nombre y pulsa «Guardar» [Trabajador.Modificar] -> P-43
    2. Escribe el nombre y laura@bancomislata.es y pulsa «Guardar» [Trabajador.Modificar]
    3. En «Cambiar la contraseña» escribe una actual incorrecta y pulsa «Cambiar la contraseña» [Trabajador.Cambiar contraseña] -> P-44
    4. Escribe la actual correcta y deja vacía la nueva [Trabajador.Cambiar contraseña]
  espera:
    - Ve, por orden, «Rellena todos los campos», «Ya hay un trabajador con ese email», «La contraseña actual no es correcta» y «Escribe la contraseña nueva»
    - No cambia nada
```

```caso-uso
CU-27 · Comprobar un comercio
  actor: VISA
  requisitos: R-19
  pantallas: P-45
  pasos:
    1. VISA pregunta por un FUC [Comercio.Comprobar] -> P-45
    2. El banco responde con su nombre y sus terminales, o que no lo tiene
```

```escenario
ESC-62 · VISA comprueba el comercio
  caso: CU-27
  tipo: feliz
  prueba: RN-59
  partida: El comercio 123400017 «Muebles Pérez» está de alta con las terminales 001 y 002
  pasos:
    1. VISA pregunta por 123400017 [Comercio.Comprobar] -> P-45
  espera:
    - Recibe «Muebles Pérez» y las terminales 001 y 002
```

```escenario
ESC-63 · Comercio que no existe o de baja
  caso: CU-27
  tipo: error
  prueba: VAL-46
  partida: El comercio 123400018 no existe y el 123400017 está de baja
  pasos:
    1. VISA pregunta por 123400018 [Comercio.Comprobar] -> P-45
    2. VISA pregunta por 123400017 [Comercio.Comprobar]
  espera:
    - Las dos veces recibe que el banco no tiene ese comercio
```

```caso-uso
CU-28 · Retener un cobro con tarjeta
  actor: VISA
  requisitos: R-20, R-08
  pantallas: P-45
  pasos:
    1. VISA pide retener el importe de un cobro con una tarjeta del banco [Retencion.Crear] -> P-45
    2. El banco responde «autorizado» o «denegado» con el motivo
```

```escenario
ESC-64 · Retención autorizada
  caso: CU-28
  tipo: feliz
  prueba: RN-30, CC-14
  partida: ES65 … 0001 tiene saldo 1.200 € y ninguna retención; la tarjeta 4111 1112 3456 7892 (11/31, CVV 123) está activa con límite 3.000 € y nada gastado hoy
  pasos:
    1. VISA pide retener 351 € con esa tarjeta, operación PAG-8891, comercio «Muebles Pérez», referencia MP-PED-2026-0012 [Retencion.Crear] -> P-45
  espera:
    - VISA recibe «autorizado»
    - Ana ve la retención de 351,00 € en la cuenta y en la tarjeta; el saldo sigue en 1.200,00 € y el disponible baja a 849,00 €
```

```escenario
ESC-65 · Importe, tarjeta, caducidad, bloqueo y CVV
  caso: CU-28
  tipo: error
  prueba: VAL-23, VAL-24, VAL-25, VAL-26, VAL-27, RN-29
  partida: La tarjeta 4111 1112 3456 7892 caduca el 11/31, su CVV es 123 y está activa; la 4111 1198 7654 3212 está bloqueada
  pasos:
    1. VISA pide retener −10 € con la primera [Retencion.Crear] -> P-45
    2. Pide retener 10 € con 4111 1100 0000 0000, que no existe [Retencion.Crear]
    3. Pide retener 10 € con la primera y caducidad 12/31 [Retencion.Crear]
    4. Pide retener 10 € con la bloqueada [Retencion.Crear]
    5. Pide retener 10 € con la primera y CVV 999 [Retencion.Crear]
  espera:
    - Recibe, por orden, IMPORTE_INCORRECTO, TARJETA_INEXISTENTE, TARJETA_CADUCADA, TARJETA_BLOQUEADA y CVV_INCORRECTO
    - No se retiene nada y el disponible no cambia
```

```escenario
ESC-66 · Sin disponible o sin límite
  caso: CU-28
  tipo: error
  prueba: VAL-28, VAL-29, RES-31
  partida: ES65 … 0001 tiene saldo 1.200 € y 300 € retenidos; la tarjeta tiene límite 3.000 € y hoy ya lleva 300 € retenidos
  pasos:
    1. VISA pide retener 1.000 € [Retencion.Crear] -> P-45
    2. Ana sube el saldo a 5.000 € y VISA pide retener 2.800 € [Retencion.Crear]
  espera:
    - En el paso 1 recibe SALDO_INSUFICIENTE, aunque el saldo llegue
    - En el paso 2 recibe LIMITE_SUPERADO: 300 € de hoy más 2.800 € pasan de 3.000 €
```

```escenario
ESC-67 · VISA repite una retención
  caso: CU-28
  tipo: alternativa
  prueba: RN-31
  partida: La operación PAG-8891 de 351 € ya se autorizó y ya es cargo; la PAG-8892 se denegó con SALDO_INSUFICIENTE
  pasos:
    1. VISA repite PAG-8891 [Retencion.Crear] -> P-45
    2. Ana recibe dinero y VISA repite PAG-8892 [Retencion.Crear]
  espera:
    - PAG-8891 recibe otra vez «autorizado» y no se retiene nada más
    - PAG-8892 recibe otra vez SALDO_INSUFICIENTE, aunque ahora habría disponible
```

```caso-uso
CU-29 · Cargar una retención
  actor: VISA
  requisitos: R-20
  pantallas: P-45
  pasos:
    1. VISA manda cargar la retención de una operación [Retencion.Cargar] -> P-45
    2. El banco la convierte en el movimiento del cargo, sin responder
```

```escenario
ESC-68 · Cargo de una retención
  caso: CU-29
  tipo: feliz
  prueba: RN-32, CC-10, RN-34
  partida: ES65 … 0001 tiene saldo 1.200 € y la retención PAG-8891 de 351 € del 30/11/2026 23:50; la tarjeta ya está bloqueada
  pasos:
    1. El 01/12/2026 VISA manda cargar PAG-8891 [Retencion.Cargar] -> P-45
  espera:
    - Entra un cargo de −351,00 € con fecha 30/11/2026 23:50 y saldo 849,00 €
    - La retención ya no sale entre las pendientes
```

```escenario
ESC-69 · Cargo sin retención o repetido
  caso: CU-29
  tipo: error
  prueba: RN-33
  partida: No hay retención PAG-0000; PAG-8891 ya se cargó
  pasos:
    1. VISA manda cargar PAG-0000 [Retencion.Cargar] -> P-45
    2. VISA manda cargar PAG-8891 otra vez [Retencion.Cargar]
  espera:
    - No cambia ningún saldo ni se crea ningún movimiento
```

```caso-uso
CU-30 · Abonar un cobro con tarjeta
  actor: VISA
  requisitos: R-20
  pantallas: P-45
  pasos:
    1. VISA manda abonar un cobro a un comercio del banco [Comercio.Abonar] -> P-45
    2. El banco lo ingresa en la cuenta en la que cobra el comercio, sin responder
```

```escenario
ESC-70 · Abono en la cuenta del comercio
  caso: CU-30
  tipo: feliz
  prueba: RN-45
  partida: El comercio 123400017 cobra en ES73 … 0003, que tiene saldo 9.449 €
  pasos:
    1. VISA manda abonar 351 € al 123400017, terminal 001, operación PAG-8891, referencia MP-PED-2026-0012 [Comercio.Abonar] -> P-45
  espera:
    - Entra en ES73 … 0003 un abono de +351,00 € «Cobro con tarjeta · VISA PAG-8891 · terminal 001», con la fecha de llegada, que deja 9.800,00 €
    - Sale entre los abonos de la terminal 001
```

```escenario
ESC-71 · Abonos que se ignoran
  caso: CU-30
  tipo: error
  prueba: RN-46, RN-47
  partida: PAG-8891 ya se abonó; el comercio 123400017 no tiene terminal 009; el comercio 123400020 está de baja y su cuenta está cerrada
  pasos:
    1. VISA repite el abono de PAG-8891 [Comercio.Abonar] -> P-45
    2. VISA manda abonar 50 € al 123400017, terminal 009 [Comercio.Abonar]
    3. VISA manda abonar 50 € al 123400020, terminal 001 [Comercio.Abonar]
    4. VISA manda abonar 50 € al 999900001, que el banco no tiene [Comercio.Abonar]
  espera:
    - No entra dinero en ninguna cuenta
```

```caso-uso
CU-31 · Recibir una transferencia de otro banco
  actor: Otro banco
  requisitos: R-12, R-13
  pantallas: P-46
  pasos:
    1. Otro banco manda una transferencia a una cuenta de este banco [Movimiento.Recibir transferencia] -> P-46
    2. El banco la abona, la devuelve o la ignora
```

```escenario
ESC-72 · Llega una transferencia de Banco Turia
  caso: CU-31
  tipo: feliz
  prueba: RN-25, RN-28
  partida: ES73 … 0003 de Muebles Pérez está abierta con saldo 9.479,60 €
  pasos:
    1. Banco Turia manda 5678-2026-000012 de «Imprenta Ruzafa S.L.», ES13 5678 … 0101, a ES73 … 0003, por 320,40 €, concepto «MP-PED-2026-0047» [Movimiento.Recibir transferencia] -> P-46
  espera:
    - Entra un movimiento de +320,40 € «Transferencia de Imprenta Ruzafa S.L. · MP-PED-2026-0047» con la fecha de llegada, que deja 9.800,00 €
    - La aplicación de Muebles Pérez recibe el aviso con el concepto MP-PED-2026-0047
```

```escenario
ESC-73 · Cuenta cerrada: se devuelve
  caso: CU-31
  tipo: alternativa
  prueba: RN-26, RN-40
  partida: ES92 … 0002 está cerrada; la última transferencia o devolución del año fue la 1234-2026-000872
  pasos:
    1. Banco Turia manda 5678-2026-000013 de ES13 5678 … 0101 a ES92 … 0002 por 50 € [Movimiento.Recibir transferencia] -> P-46
  espera:
    - No se abona nada
    - Se manda a Banco Turia la devolución 1234-2026-000873 a ES13 5678 … 0101, por 50 €, con concepto «DEVOLUCION 5678-2026-000013», como ordenante ES92 … 0002 y «Banco Mislata»
```

```escenario
ESC-74 · Repetida, mal formada o devolución imposible
  caso: CU-31
  tipo: error
  prueba: RN-23, RN-24, RN-27
  partida: 5678-2026-000012 ya se abonó; ES11 1234 … 0099 no existe
  pasos:
    1. Banco Turia manda otra vez 5678-2026-000012 [Movimiento.Recibir transferencia] -> P-46
    2. Manda 5678-2026-000014 a ES65 … 0001 con importe 0 € [Movimiento.Recibir transferencia]
    3. Manda 5678-2026-000015 a ES11 1234 … 0099 con concepto «DEVOLUCION 1234-2026-000800» [Movimiento.Recibir transferencia]
  espera:
    - No se abona nada, no se devuelve nada y no se avisa a nadie
```

```caso-uso
CU-32 · Ordenar una transferencia desde la aplicación
  actor: Aplicación de la empresa
  requisitos: R-21, R-09
  pantallas: P-47
  pasos:
    1. La aplicación pide una transferencia desde una cuenta de la empresa con su API key [Transferencia.Crear] -> P-47
    2. El banco responde con el id de la transferencia hecha o con el motivo del rechazo
```

```escenario
ESC-75 · La empresa paga un pedido
  caso: CU-32
  tipo: feliz
  prueba: RN-36, RN-38
  partida: ES73 … 0003 de Muebles Pérez tiene 9.800 € disponibles; Banco Turia está en la lista
  pasos:
    1. La aplicación de Muebles Pérez pide 1.250 € de ES73 … 0003 a ES13 5678 … 0101, «Imprenta Ruzafa S.L.», concepto «IR-PED-2026-0042» [Transferencia.Crear] -> P-47
  espera:
    - Recibe el id 1234-2026-000874
    - El saldo baja a 8.550,00 € y a Banco Turia se le manda la transferencia
```

```escenario
ESC-76 · La empresa ordena desde una cuenta ajena o sin saldo
  caso: CU-32
  tipo: error
  prueba: VAL-30, VAL-37, RN-35
  partida: ES65 … 0001 es de Ana; ES73 … 0003 de Muebles Pérez tiene 100 € disponibles
  pasos:
    1. La aplicación de Muebles Pérez pide 10 € desde ES65 … 0001 [Transferencia.Crear] -> P-47
    2. Pide 500 € desde ES73 … 0003 [Transferencia.Crear]
  espera:
    - Recibe CUENTA_AJENA y después SALDO_INSUFICIENTE; no se hace nada
```

```caso-uso
CU-33 · Consultar movimientos desde la aplicación
  actor: Aplicación de la empresa
  requisitos: R-21
  pantallas: P-47
  pasos:
    1. La aplicación pide los movimientos de una cuenta de la empresa desde una fecha [Movimiento.Consultar desde la aplicación] -> P-47
    2. El banco responde con los movimientos, del más antiguo al más reciente
```

```escenario
ESC-77 · Movimientos desde una fecha
  caso: CU-33
  tipo: feliz
  prueba: CC-13
  partida: ES73 … 0003 tiene un abono de 351 € del 11/11/2026 con referencia MP-PED-2026-0012 y una transferencia enviada de 320,40 € del 12/11/2026 con concepto HG-PED-2026-0047
  pasos:
    1. La aplicación pide los movimientos de ES73 … 0003 desde el 11/11/2026 [Movimiento.Consultar desde la aplicación] -> P-47
  espera:
    - Recibe los dos, primero el abono (+351,00 €, referencia MP-PED-2026-0012) y después la transferencia (−320,40 €, referencia HG-PED-2026-0047), cada uno con el saldo que deja
```

```escenario
ESC-78 · Cuenta de otro cliente
  caso: CU-33
  tipo: error
  prueba: VAL-22, RES-26
  partida: ES65 … 0001 es de Ana
  pasos:
    1. La aplicación de Muebles Pérez pide los movimientos de ES65 … 0001 [Movimiento.Consultar desde la aplicación] -> P-47
  espera:
    - Recibe CUENTA_AJENA y ningún movimiento
```

## Breadboards

```breadboard
P-01 Portada
  - [Hazte cliente] -> P-02 Registrarse
  - [Entrar] -> P-03 Entrar
  - [Acceso de trabajadores] -> P-04 Entrar al panel

P-02 Registrarse
  - [Tipo] campo
  - [Nombre] campo
  - [DNI o CIF] campo
  - [Contraseña] campo
  - [Registrarse] -> P-05 Listado de mis cuentas
  - [Acceso de trabajadores] -> P-04 Entrar al panel

P-03 Entrar
  - [DNI o CIF] campo
  - [Contraseña] campo
  - [Entrar] -> P-05 Listado de mis cuentas
  - [Acceso de trabajadores] -> P-04 Entrar al panel

P-04 Entrar al panel
  - [Email] campo
  - [Contraseña] campo
  - [Entrar] -> P-25 Listado de clientes

P-05 Listado de mis cuentas
  - [Abrir cuenta] la añade al listado
  - [Fila] -> P-06 Detalle de la cuenta
  - [Menú Transferencias] -> P-11 Listado de transferencias ordenadas
  - [Menú Tarjetas] -> P-14 Listado de mis tarjetas
  - [Menú Comercios] -> P-18 Listado de mis comercios
  - [Menú Mis datos] -> P-23 Mis datos del cliente
  - [Salir] -> P-01 Portada

P-06 Detalle de la cuenta
  - [Desde] campo
  - [Hasta] campo
  - [Transferir] -> P-12 Detalle de la transferencia (creación)
  - [Cerrar la cuenta] -> P-10 Cerrar la cuenta
  - [Descargar PDF] -> P-09 PDF de movimientos
  - [Fila de retención] -> P-07 Detalle de la retención
  - [Fila de movimiento] -> P-08 Detalle del movimiento
  - [Fila de transferencia] -> P-13 Detalle de la transferencia
  - [Fila de tarjeta] -> P-16 Detalle de la tarjeta (edición)

P-07 Detalle de la retención
  - [Volver] -> P-06 Detalle de la cuenta

P-08 Detalle del movimiento
  - [Ver la transferencia] -> P-13 Detalle de la transferencia
  - [Volver] -> P-06 Detalle de la cuenta

P-09 PDF de movimientos
  - [Documento] texto libre

P-10 Cerrar la cuenta
  - [Cerrar la cuenta] -> P-05 Listado de mis cuentas
  - [Volver] -> P-06 Detalle de la cuenta

P-11 Listado de transferencias ordenadas
  - [Cuenta] campo
  - [Nueva transferencia] -> P-12 Detalle de la transferencia (creación)
  - [Fila] -> P-13 Detalle de la transferencia

P-12 Detalle de la transferencia (creación)
  - [Cuenta de origen] campo
  - [Nombre del destinatario] campo
  - [IBAN de destino] campo
  - [Concepto] campo
  - [Importe] campo
  - [Enviar transferencia] -> P-13 Detalle de la transferencia
  - [Cancelar] -> P-11 Listado de transferencias ordenadas

P-13 Detalle de la transferencia
  - [Volver] -> P-11 Listado de transferencias ordenadas

P-14 Listado de mis tarjetas
  - [Pedir tarjeta] -> P-15 Detalle de la tarjeta (creación)
  - [Fila] -> P-16 Detalle de la tarjeta (edición)

P-15 Detalle de la tarjeta (creación)
  - [Cuenta] campo
  - [Pedir tarjeta] -> P-16 Detalle de la tarjeta (edición)
  - [Cancelar] -> P-14 Listado de mis tarjetas

P-16 Detalle de la tarjeta (edición)
  - [Límite diario] campo
  - [Guardar] guarda el límite
  - [Bloquear o Desbloquear] cambia el estado ahí mismo
  - [Cancelar la tarjeta] -> P-17 Cancelar la tarjeta
  - [Fila de retención] -> P-07 Detalle de la retención
  - [Fila de cargo] -> P-08 Detalle del movimiento
  - [Volver] -> P-14 Listado de mis tarjetas

P-17 Cancelar la tarjeta
  - [Cancelar la tarjeta] -> P-16 Detalle de la tarjeta (edición)
  - [Volver] -> P-16 Detalle de la tarjeta (edición)

P-18 Listado de mis comercios
  - [Nuevo comercio] -> P-19 Detalle del comercio (creación)
  - [Fila] -> P-20 Detalle del comercio (edición)

P-19 Detalle del comercio (creación)
  - [Nombre] campo
  - [Cuenta en la que cobra] campo
  - [Dar de alta el comercio] -> P-20 Detalle del comercio (edición)
  - [Cancelar] -> P-18 Listado de mis comercios

P-20 Detalle del comercio (edición)
  - [Nombre] campo
  - [Cuenta en la que cobra] campo
  - [Guardar] guarda los cambios
  - [Añadir terminal] añade una terminal al listado
  - [Dar de baja el comercio] -> P-21 Dar de baja el comercio
  - [Fila de terminal] -> P-22 Detalle de la terminal
  - [Volver] -> P-18 Listado de mis comercios

P-21 Dar de baja el comercio
  - [Dar de baja el comercio] -> P-18 Listado de mis comercios
  - [Volver] -> P-20 Detalle del comercio (edición)

P-22 Detalle de la terminal
  - [Fila de abono] -> P-08 Detalle del movimiento
  - [Volver] -> P-20 Detalle del comercio (edición)

P-23 Mis datos del cliente
  - [Cambiar la contraseña] -> P-24 Cambiar la contraseña del cliente

P-24 Cambiar la contraseña del cliente
  - [Contraseña actual] campo
  - [Contraseña nueva] campo
  - [Cambiar la contraseña] -> P-23 Mis datos del cliente
  - [Cancelar] -> P-23 Mis datos del cliente

P-25 Listado de clientes
  - [Tipo] campo
  - [Buscar] campo
  - [Fila] -> P-26 Detalle del cliente (panel)
  - [Menú Bloqueados] -> P-27 Listado de accesos bloqueados
  - [Menú Límites] -> P-28 Listado de límites por autorizar
  - [Menú Bancos] -> P-36 Listado de bancos
  - [Menú Trabajadores] -> P-40 Listado de trabajadores
  - [Menú Mis datos] -> P-43 Mis datos del trabajador
  - [Salir] -> P-01 Portada

P-26 Detalle del cliente (panel)
  - [Crear API key] la enseña ahí mismo
  - [Fila de cuenta] -> P-29 Detalle de la cuenta (panel)
  - [Fila de tarjeta] -> P-33 Detalle de la tarjeta (panel)
  - [Fila de comercio] -> P-34 Detalle del comercio (panel)
  - [Volver] -> P-25 Listado de clientes

P-27 Listado de accesos bloqueados
  - [Desbloquear] quita la fila
  - [Fila] -> P-26 Detalle del cliente (panel)

P-28 Listado de límites por autorizar
  - [Autorizar] quita la fila
  - [Rechazar] quita la fila
  - [Fila] -> P-33 Detalle de la tarjeta (panel)

P-29 Detalle de la cuenta (panel)
  - [Desde] campo
  - [Hasta] campo
  - [Descargar PDF] -> P-09 PDF de movimientos
  - [Fila de retención] -> P-31 Detalle de la retención (panel)
  - [Fila de movimiento] -> P-30 Detalle del movimiento (panel)
  - [Fila de transferencia] -> P-32 Detalle de la transferencia (panel)
  - [Fila de tarjeta] -> P-33 Detalle de la tarjeta (panel)
  - [Volver] -> P-26 Detalle del cliente (panel)

P-30 Detalle del movimiento (panel)
  - [Ver la transferencia] -> P-32 Detalle de la transferencia (panel)
  - [Volver] -> P-29 Detalle de la cuenta (panel)

P-31 Detalle de la retención (panel)
  - [Volver] -> P-29 Detalle de la cuenta (panel)

P-32 Detalle de la transferencia (panel)
  - [Volver] -> P-29 Detalle de la cuenta (panel)

P-33 Detalle de la tarjeta (panel)
  - [Fila de retención] -> P-31 Detalle de la retención (panel)
  - [Fila de cargo] -> P-30 Detalle del movimiento (panel)
  - [Volver] -> P-26 Detalle del cliente (panel)

P-34 Detalle del comercio (panel)
  - [Fila de terminal] -> P-35 Detalle de la terminal (panel)
  - [Volver] -> P-26 Detalle del cliente (panel)

P-35 Detalle de la terminal (panel)
  - [Fila de abono] -> P-30 Detalle del movimiento (panel)
  - [Volver] -> P-34 Detalle del comercio (panel)

P-36 Listado de bancos
  - [Nuevo banco] -> P-37 Detalle del banco (creación)
  - [Fila] -> P-38 Detalle del banco (edición)
  - [Fila del propio] -> P-39 Detalle del banco propio

P-37 Detalle del banco (creación)
  - [Código] campo
  - [Nombre] campo
  - [Dar de alta el banco] -> P-38 Detalle del banco (edición)
  - [Cancelar] -> P-36 Listado de bancos

P-38 Detalle del banco (edición)
  - [Nombre] campo
  - [Guardar] guarda el nombre
  - [Borrar el banco] -> P-36 Listado de bancos
  - [Volver] -> P-36 Listado de bancos

P-39 Detalle del banco propio
  - [Nombre] campo
  - [Guardar] guarda el nombre
  - [Volver] -> P-36 Listado de bancos

P-40 Listado de trabajadores
  - [Nuevo trabajador] -> P-41 Detalle del trabajador (creación)
  - [Fila] -> P-42 Detalle del trabajador
  - [Fila propia] -> P-43 Mis datos del trabajador

P-41 Detalle del trabajador (creación)
  - [Nombre] campo
  - [Email] campo
  - [Contraseña] campo
  - [Dar de alta al trabajador] -> P-42 Detalle del trabajador
  - [Cancelar] -> P-40 Listado de trabajadores

P-42 Detalle del trabajador
  - [Dar de baja al trabajador] -> P-40 Listado de trabajadores
  - [Volver] -> P-40 Listado de trabajadores

P-43 Mis datos del trabajador
  - [Nombre] campo
  - [Email] campo
  - [Guardar] guarda los datos
  - [Cambiar la contraseña] -> P-44 Cambiar la contraseña del trabajador

P-44 Cambiar la contraseña del trabajador
  - [Contraseña actual] campo
  - [Contraseña nueva] campo
  - [Cambiar la contraseña] -> P-43 Mis datos del trabajador
  - [Cancelar] -> P-43 Mis datos del trabajador

P-45 Peticiones de VISA
  - [Comprobar un comercio] texto libre
  - [Retener] texto libre
  - [Cargar] texto libre
  - [Abonar] texto libre

P-46 Transferencias de otros bancos
  - [Transferencia o devolución] texto libre

P-47 Peticiones de la aplicación de la empresa
  - [Ordenar una transferencia] texto libre
  - [Consultar movimientos] texto libre
```

Diagramas de pantallas: la navegación se reparte en varios diagramas (además del completo).

```diagrama
Acceso
  P-01 Portada, P-02 Registrarse, P-03 Entrar, P-04 Entrar al panel, P-23 Mis datos del cliente, P-24 Cambiar la contraseña del cliente
```

```diagrama
Cuentas y transferencias
  P-05 Listado de mis cuentas, P-06 Detalle de la cuenta, P-07 Detalle de la retención, P-08 Detalle del movimiento, P-09 PDF de movimientos, P-10 Cerrar la cuenta, P-11 Listado de transferencias ordenadas, P-12 Detalle de la transferencia (creación), P-13 Detalle de la transferencia
```

```diagrama
Tarjetas y comercios
  P-14 Listado de mis tarjetas, P-15 Detalle de la tarjeta (creación), P-16 Detalle de la tarjeta (edición), P-17 Cancelar la tarjeta, P-18 Listado de mis comercios, P-19 Detalle del comercio (creación), P-20 Detalle del comercio (edición), P-21 Dar de baja el comercio, P-22 Detalle de la terminal
```

```diagrama
Panel: clientes
  P-25 Listado de clientes, P-26 Detalle del cliente (panel), P-27 Listado de accesos bloqueados, P-28 Listado de límites por autorizar, P-29 Detalle de la cuenta (panel), P-30 Detalle del movimiento (panel), P-31 Detalle de la retención (panel), P-32 Detalle de la transferencia (panel), P-33 Detalle de la tarjeta (panel), P-34 Detalle del comercio (panel), P-35 Detalle de la terminal (panel)
```

```diagrama
Panel: bancos y trabajadores
  P-36 Listado de bancos, P-37 Detalle del banco (creación), P-38 Detalle del banco (edición), P-39 Detalle del banco propio, P-40 Listado de trabajadores, P-41 Detalle del trabajador (creación), P-42 Detalle del trabajador, P-43 Mis datos del trabajador, P-44 Cambiar la contraseña del trabajador
```

```diagrama
Sistemas externos
  P-45 Peticiones de VISA, P-46 Transferencias de otros bancos, P-47 Peticiones de la aplicación de la empresa
```

## Pantallas

Convenciones de todas las pantallas:

- La banca online tiene arriba el menú Cuentas, Transferencias, Tarjetas, Comercios (solo empresas), Mis datos y
  Salir, con «Banco Mislata» y el nombre del cliente. El panel tiene la cabecera «Banco Mislata · Panel» con el
  nombre del trabajador y un menú lateral: Clientes, Bloqueados, Límites, Bancos, Trabajadores, Mis datos y Salir.
  «Salir» vuelve a la portada.
- Se baja siempre igual: listado → fila → detalle → listado de sus hijos → detalle.
- Las acciones sin vuelta atrás del cliente (cerrar una cuenta, cancelar una tarjeta, dar de baja un comercio)
  se confirman en una pantalla aparte. En el panel, «Borrar el banco» y «Dar de baja al trabajador» se hacen al
  momento, sin confirmar.
- Lo cerrado, cancelado o dado de baja se sigue viendo, con su estado, pero sin campos ni botones.
- El mensaje de una validación sale junto al campo o encima del botón, y no se cambia nada.

```wireframe
P-01 Portada
fila: [titulo "Banco Mislata"] [boton "Acceso de trabajadores" -> P-04]
fila: [texto "Cuentas sin comisiones, tarjetas y transferencias a otros bancos"]
fila: [boton "Hazte cliente" -> P-02] [boton "Entrar" -> P-03]
ui: RUI-01 · La portada, el registro y la entrada del cliente llevan en la cabecera «Banco Mislata» y, a la derecha, «Acceso de trabajadores»
```

```wireframe
P-02 Registrarse
datos: Cliente
fila: [titulo "Banco Mislata"] [boton "Acceso de trabajadores" -> P-04]
fila: [titulo "Hazte cliente"]
fila: [selector "Tipo" "Particular" "Empresa"]
fila: [campo "Nombre"] | [campo "DNI o CIF"]
fila: [campo "Contraseña"]
fila: [boton "Registrarse" -> P-05]
ui: RUI-02 · El DNI o CIF se pasa a mayúsculas y se le quitan los espacios antes de comprobar nada; no se valida su formato
```

```wireframe
P-03 Entrar
datos: Cliente
fila: [titulo "Banco Mislata"] [boton "Acceso de trabajadores" -> P-04]
fila: [titulo "Entrar"]
fila: [campo "DNI o CIF"]
fila: [campo "Contraseña"]
fila: [boton "Entrar" -> P-05]
ui: RUI-03 · Si el acceso está bloqueado, el mensaje sale encima del botón y no se dice nada de la contraseña
```

```wireframe
P-04 Entrar al panel
datos: Trabajador
fila: [titulo "Banco Mislata · Panel"]
fila: [campo "Email"]
fila: [campo "Contraseña"]
fila: [boton "Entrar" -> P-25]
ui: RUI-04 · Esta pantalla no lleva «Acceso de trabajadores» en la cabecera, porque ya es su destino
```

```wireframe
P-05 Listado de mis cuentas
datos: Cuenta
fila: [menu "Cuentas" "Transferencias" "Tarjetas" "Comercios" "Mis datos" "Salir"]
fila: [titulo "Mis cuentas"] [boton "Abrir cuenta"]
fila: [tabla "IBAN" "Estado" "Saldo" "Disponible" alto=4 -> P-06]
ui: RUI-05 · Una cuenta cerrada sigue en el listado, con su estado; su detalle solo tiene «Descargar PDF»
ui: RUI-06 · Recién registrado el cliente, el listado sale vacío; «Abrir cuenta» añade la cuenta al listado al momento
ui: RUI-07 · «Comercios» solo sale en el menú de las empresas
```

```wireframe
P-06 Detalle de la cuenta
datos: Cuenta, Retencion, Movimiento, Transferencia, Tarjeta
fila: [menu "Cuentas" "Transferencias" "Tarjetas" "Comercios" "Mis datos" "Salir"]
fila: [titulo "ES65 1234 0001 7500 0000 0001"] [dato "Estado" "Abierta"]
fila: [dato "Saldo" "1.200,00 €"] [dato "Disponible" "900,00 €"]
fila: [boton "Transferir" -> P-12] [boton "Cerrar la cuenta" -> P-10] [boton "Descargar PDF" -> P-09]
fila: [texto "Retenciones pendientes de cargo"]
fila: [tabla "Fecha" "Tarjeta" "Comercio" "Referencia" "Importe" alto=2 -> P-07]
fila: [texto "Movimientos"] [campo "Desde"] [campo "Hasta"]
fila: [tabla "Fecha" "Concepto" "Importe" "Saldo" alto=4 -> P-08]
fila: [texto "Transferencias ordenadas"]
fila: [tabla "Fecha" "Destinatario" "Concepto" "Importe" alto=2 -> P-13]
fila: [texto "Tarjetas"]
fila: [tabla "Número" "Estado" "Límite diario" alto=2 -> P-16]
ui: RUI-08 · «Transferir» y «Cerrar la cuenta» solo salen si la cuenta está abierta; «Descargar PDF» sale siempre
ui: RUI-10 · Las retenciones salen con el importe en positivo, porque no son movimientos; los movimientos, del más reciente al más antiguo
```

```wireframe
P-07 Detalle de la retención
datos: Retencion
fila: [titulo "Retención"]
fila: [dato "Operación de VISA" "PAG-8891"] [dato "Fecha" "30/11/2026 23:50"]
fila: [dato "Importe" "351,00 €"] [dato "Tarjeta" "4111…7892"]
fila: [dato "Comercio" "Muebles Pérez"] [dato "Referencia" "MP-PED-2026-0012"]
```

```wireframe
P-08 Detalle del movimiento
datos: Movimiento
fila: [titulo "Movimiento"]
fila: [dato "Fecha" "03/12/2026 10:14"] [dato "Concepto" "Transferencia a Juan Pérez · Cena de cumpleaños"]
fila: [dato "Importe" "−150,00 €"] [dato "Saldo que deja" "850,00 €"]
fila: [dato "Destinatario" "Juan Pérez"] [dato "IBAN de destino" "ES13 5678 0001 9900 0000 0101"]
fila: [boton "Ver la transferencia" -> P-13]
ui: RUI-11 · Según su clase enseña, además: saldo inicial, nada; cargo, operación de VISA, tarjeta, comercio y referencia; abono, operación de VISA, terminal y referencia; transferencia enviada, destinatario, IBAN de destino y «Ver la transferencia»; transferencia recibida (también una devolución), ordenante y su IBAN
```

```wireframe
P-09 PDF de movimientos
datos: Cuenta, Movimiento
fila: [titulo "Banco Mislata · Movimientos"] [dato "Emitido" "07/12/2026"]
fila: [dato "IBAN" "ES65 1234 0001 7500 0000 0001"] [dato "Titular" "Ana Pérez"]
fila: [dato "Periodo" "01/12/2026 – 31/12/2026"]
fila: [tabla "Fecha" "Concepto" "Importe" "Saldo" alto=5]
ui: RUI-14 · El PDF lleva los movimientos de las fechas elegidas en el detalle de la cuenta, del más antiguo al más reciente; el del panel es el mismo documento
```

```wireframe
P-10 Cerrar la cuenta
datos: Cuenta, Tarjeta, Comercio
fila: [titulo "Cerrar la cuenta"]
fila: [dato "IBAN" "ES73 1234 0001 7400 0000 0003"] [dato "Saldo" "15,30 €"]
fila: [nota "Al cerrarla se cancelan sus tarjetas. Una cuenta cerrada no se puede volver a abrir"]
fila: [lista "Su saldo no es 0 €" "Tiene retenciones pendientes de cargo" "El comercio Muebles Pérez cobra en ella"]
fila: [boton "Volver" -> P-06] [boton "Cerrar la cuenta" -> P-05]
ui: RUI-09 · Si falla alguna condición se enseñan todos los motivos que fallan y solo está «Volver»; si se puede cerrar, no hay motivos y está «Cerrar la cuenta»
```

```wireframe
P-11 Listado de transferencias ordenadas
datos: Transferencia, Cuenta
fila: [menu "Cuentas" "Transferencias" "Tarjetas" "Comercios" "Mis datos" "Salir"]
fila: [titulo "Transferencias"] [boton "Nueva transferencia" -> P-12]
fila: [selector "Cuenta" "Todas" "ES65 … 0001" "ES92 … 0002 (cerrada)"]
fila: [tabla "Fecha" "Cuenta de origen" "Destinatario" "Concepto" "Importe" alto=4 -> P-13]
ui: RUI-15 · En el filtro de cuenta salen todas las del cliente, también las cerradas
```

```wireframe
P-12 Detalle de la transferencia (creación)
datos: Transferencia, Cuenta, Banco
fila: [menu "Cuentas" "Transferencias" "Tarjetas" "Comercios" "Mis datos" "Salir"]
fila: [titulo "Nueva transferencia"]
fila: [selector "Cuenta de origen" "ES65 … 0001 · disponible 900,00 €"]
fila: [campo "Nombre del destinatario"] | [campo "IBAN de destino"]
fila: [dato "Banco de destino" "Banco Turia (5678)"]
fila: [campo "Concepto"] | [campo "Importe"]
fila: [boton "Cancelar" -> P-11] [boton "Enviar transferencia" -> P-13]
ui: RUI-12 · En «Cuenta de origen» solo salen las cuentas abiertas del cliente, con su disponible; si se llega desde el detalle de una cuenta, ya viene elegida
ui: RUI-13 · El banco de destino sale del IBAN de destino según la lista de bancos; si su código no está en ella, «Banco desconocido (9999)», y se deja enviar igual
ui: RUI-16 · Las validaciones se comprueban al pulsar «Enviar transferencia», en orden, y solo se enseña la primera que falla
```

```wireframe
P-13 Detalle de la transferencia
datos: Transferencia
fila: [titulo "Transferencia 1234-2026-000871"]
fila: [dato "Fecha" "07/12/2026 10:32"] [dato "Cuenta de origen" "ES65 1234 0001 7500 0000 0001"]
fila: [dato "Destinatario" "Luis Gil"] [dato "IBAN de destino" "ES13 5678 0001 9900 0000 0101"]
fila: [dato "Banco de destino" "Banco Turia (5678)"]
fila: [dato "Concepto" "Cena"] [dato "Importe" "100,00 €"]
```

```wireframe
P-14 Listado de mis tarjetas
datos: Tarjeta
fila: [menu "Cuentas" "Transferencias" "Tarjetas" "Comercios" "Mis datos" "Salir"]
fila: [titulo "Tarjetas"] [boton "Pedir tarjeta" -> P-15]
fila: [tabla "Número" "Estado" "Caducidad" "Cuenta" "Límite diario" alto=3 -> P-16]
```

```wireframe
P-15 Detalle de la tarjeta (creación)
datos: Tarjeta, Cuenta
fila: [titulo "Pedir tarjeta"]
fila: [selector "Cuenta" "ES65 … 0001"]
fila: [boton "Cancelar" -> P-14] [boton "Pedir tarjeta" -> P-16]
ui: RUI-17 · En «Cuenta» solo salen las cuentas abiertas del cliente; si no tiene ninguna, sale «No tienes cuentas abiertas»
```

```wireframe
P-16 Detalle de la tarjeta (edición)
datos: Tarjeta, Retencion, Movimiento
fila: [menu "Cuentas" "Transferencias" "Tarjetas" "Comercios" "Mis datos" "Salir"]
fila: [titulo "4111 1112 3456 7892"] [dato "Estado" "Activa"]
fila: [dato "Caducidad" "11/31"] [dato "CVV" "123"] [dato "Cuenta" "ES65 … 0001"]
fila: [dato "Límite pedido" "8.000,00 € pendiente de autorizar"]
fila: [campo "Límite diario"] [nota "De 0 € a 5.000 € el límite cambia al momento; por encima, queda pendiente de autorizar"]
fila: [boton "Guardar"] [boton "Bloquear"] [boton "Cancelar la tarjeta" -> P-17]
fila: [texto "Retenciones"]
fila: [tabla "Fecha" "Comercio" "Referencia" "Importe" alto=2 -> P-07]
fila: [texto "Cargos"]
fila: [tabla "Fecha" "Comercio" "Referencia" "Importe" alto=3 -> P-08]
ui: RUI-18 · «Bloquear» o «Desbloquear» según el estado, y cambia ahí mismo
ui: RUI-19 · El límite pedido solo sale si lo hay
ui: RUI-20 · Una tarjeta cancelada no tiene campos ni botones, ni límite pedido
```

```wireframe
P-17 Cancelar la tarjeta
datos: Tarjeta
fila: [titulo "Cancelar la tarjeta"]
fila: [dato "Tarjeta" "4111 1112 3456 7892"]
fila: [nota "Una tarjeta cancelada no se puede volver a usar"]
fila: [boton "Volver" -> P-16] [boton "Cancelar la tarjeta" -> P-16]
```

```wireframe
P-18 Listado de mis comercios
datos: Comercio, Terminal
fila: [menu "Cuentas" "Transferencias" "Tarjetas" "Comercios" "Mis datos" "Salir"]
fila: [titulo "Comercios"] [boton "Nuevo comercio" -> P-19]
fila: [tabla "Nombre" "FUC" "Estado" "Cuenta en la que cobra" "Terminales" alto=3 -> P-20]
ui: RUI-21 · Solo lo ven las empresas; los comercios de baja siguen en el listado con su estado; si no tiene terminales, la columna sale vacía
```

```wireframe
P-19 Detalle del comercio (creación)
datos: Comercio, Cuenta
fila: [titulo "Nuevo comercio"]
fila: [campo "Nombre"]
fila: [selector "Cuenta en la que cobra" "ES73 … 0003"]
fila: [boton "Cancelar" -> P-18] [boton "Dar de alta el comercio" -> P-20]
ui: RUI-22 · En «Cuenta en la que cobra» solo salen las cuentas abiertas de la empresa; si no tiene ninguna, sale «No tienes cuentas abiertas»
```

```wireframe
P-20 Detalle del comercio (edición)
datos: Comercio, Terminal, Cuenta
fila: [titulo "Muebles Pérez"] [dato "FUC" "123400017"] [dato "Estado" "De alta"]
fila: [campo "Nombre"] | [selector "Cuenta en la que cobra" "ES73 … 0003"]
fila: [boton "Guardar"] [boton "Dar de baja el comercio" -> P-21]
fila: [texto "Terminales"] [boton "Añadir terminal"]
fila: [tabla "Número" alto=2 -> P-22]
ui: RUI-23 · Si el comercio está de baja es solo de consulta: no tiene «Guardar», «Añadir terminal» ni «Dar de baja el comercio»
ui: RUI-24 · Sin terminales sale «Todavía no tiene terminales»
```

```wireframe
P-21 Dar de baja el comercio
datos: Comercio
fila: [titulo "Dar de baja el comercio"]
fila: [dato "Nombre" "Muebles Pérez"] [dato "FUC" "123400017"]
fila: [nota "Un comercio dado de baja ya no cobra y no se puede volver a dar de alta"]
fila: [boton "Volver" -> P-20] [boton "Dar de baja el comercio" -> P-18]
```

```wireframe
P-22 Detalle de la terminal
datos: Terminal, Movimiento
fila: [titulo "Terminal 001"] [dato "Comercio" "Muebles Pérez · 123400017"]
fila: [tabla "Fecha" "Referencia" "Importe" alto=4 -> P-08]
```

```wireframe
P-23 Mis datos del cliente
datos: Cliente
fila: [menu "Cuentas" "Transferencias" "Tarjetas" "Comercios" "Mis datos" "Salir"]
fila: [titulo "Mis datos"]
fila: [dato "Nombre" "Ana Pérez"] [dato "Tipo" "Particular"] [dato "DNI o CIF" "12345678Z"]
fila: [boton "Cambiar la contraseña" -> P-24]
```

```wireframe
P-24 Cambiar la contraseña del cliente
datos: Cliente
fila: [titulo "Cambiar la contraseña"]
fila: [campo "Contraseña actual"]
fila: [campo "Contraseña nueva"]
fila: [boton "Cancelar" -> P-23] [boton "Cambiar la contraseña" -> P-23]
```

```wireframe
P-25 Listado de clientes
datos: Cliente
fila: [titulo "Banco Mislata · Panel"]
fila: [menu "Clientes" "Bloqueados" "Límites" "Bancos" "Trabajadores" "Mis datos" "Salir"] | [selector "Tipo" "Todos" "Particulares" "Empresas"] [campo "Buscar por nombre, DNI o CIF"]
fila: [menu "Clientes" "Bloqueados" "Límites" "Bancos" "Trabajadores" "Mis datos" "Salir"] | [tabla "Nombre" "Tipo" "DNI o CIF" "Cuentas" "Tarjetas" alto=5 -> P-26]
ui: RUI-25 · Es la pantalla a la que llega el trabajador al entrar
ui: RUI-26 · El filtro de tipo y la búsqueda se combinan; la búsqueda encuentra por parte del nombre, del DNI o del CIF
```

```wireframe
P-26 Detalle del cliente (panel)
datos: Cliente, Cuenta, Tarjeta, Comercio
fila: [menu "Clientes" "Bloqueados" "Límites" "Bancos" "Trabajadores" "Mis datos" "Salir"] | [titulo "Muebles Pérez S.L."]
fila: [dato "Tipo" "Empresa"] [dato "CIF" "B46123456"] [dato "Acceso" "No bloqueado"]
fila: [dato "API key" "7c1e…9a20"] [dato "Creada" "01/11/2026"] [boton "Crear API key"]
fila: [texto "Cuentas"]
fila: [tabla "IBAN" "Estado" "Saldo" "Disponible" alto=2 -> P-29]
fila: [texto "Tarjetas"]
fila: [tabla "Número" "Estado" "Cuenta" "Límite diario" alto=2 -> P-33]
fila: [texto "Comercios"]
fila: [tabla "Nombre" "FUC" "Estado" "Cuenta en la que cobra" "Terminales" alto=2 -> P-34]
ui: RUI-27 · El acceso sale como «No bloqueado» o «Bloqueado» con la fecha del bloqueo; aquí no se desbloquea
ui: RUI-28 · La API key y su fecha solo salen en las empresas, siempre a la vista; «Crear API key» la enseña ahí y sustituye a la anterior
```

```wireframe
P-27 Listado de accesos bloqueados
datos: Cliente
fila: [menu "Clientes" "Bloqueados" "Límites" "Bancos" "Trabajadores" "Mis datos" "Salir"] | [titulo "Accesos bloqueados"]
fila: [tabla "Fecha del bloqueo" "Nombre" "Tipo" "DNI o CIF" "Desbloquear" alto=4 -> P-26]
ui: RUI-30 · «Desbloquear», en cada fila, quita la fila del listado al momento
```

```wireframe
P-28 Listado de límites por autorizar
datos: Tarjeta, Cliente
fila: [menu "Clientes" "Bloqueados" "Límites" "Bancos" "Trabajadores" "Mis datos" "Salir"] | [titulo "Límites por autorizar"]
fila: [tabla "Fecha en que se pidió" "Cliente" "Tarjeta" "Límite diario" "Límite pedido" "Autorizar / Rechazar" alto=4 -> P-33]
ui: RUI-31 · «Autorizar» y «Rechazar», en cada fila, quitan la fila al momento, también si ya no había límite pedido (con el aviso de VAL-40 o VAL-41)
```

```wireframe
P-29 Detalle de la cuenta (panel)
datos: Cuenta, Retencion, Movimiento, Transferencia, Tarjeta
fila: [menu "Clientes" "Bloqueados" "Límites" "Bancos" "Trabajadores" "Mis datos" "Salir"] | [titulo "ES73 1234 0001 7400 0000 0003"]
fila: [dato "Estado" "Abierta"] [dato "Saldo" "9.800,00 €"] [dato "Disponible" "9.800,00 €"] [boton "Descargar PDF" -> P-09]
fila: [tabla "Retenciones: Fecha" "Tarjeta" "Comercio" "Referencia" "Importe" alto=2 -> P-31]
fila: [campo "Desde"] [campo "Hasta"]
fila: [tabla "Movimientos: Fecha" "Concepto" "Importe" "Saldo" alto=4 -> P-30]
fila: [tabla "Transferencias: Fecha" "Destinatario" "Concepto" "Importe" alto=2 -> P-32]
fila: [tabla "Tarjetas: Número" "Estado" "Límite diario" alto=2 -> P-33]
ui: RUI-29 · Es la misma pantalla que ve el cliente, con el menú del panel y solo de consulta: no tiene «Transferir» ni «Cerrar la cuenta»; sí el filtro de fechas y «Descargar PDF»
```

```wireframe
P-30 Detalle del movimiento (panel)
datos: Movimiento
fila: [menu "Clientes" "Bloqueados" "Límites" "Bancos" "Trabajadores" "Mis datos" "Salir"] | [titulo "Movimiento"]
fila: [dato "Fecha" "12/11/2026 09:05"] [dato "Concepto" "Transferencia a Fábrica Hermanos García S.L. · HG-PED-2026-0047"]
fila: [dato "Importe" "−320,40 €"] [dato "Saldo que deja" "9.479,60 €"]
fila: [boton "Ver la transferencia" -> P-32]
ui: RUI-32 · Igual que el del cliente (RUI-11), solo de consulta; «Ver la transferencia» solo en una transferencia enviada
```

```wireframe
P-31 Detalle de la retención (panel)
datos: Retencion
fila: [menu "Clientes" "Bloqueados" "Límites" "Bancos" "Trabajadores" "Mis datos" "Salir"] | [titulo "Retención"]
fila: [dato "Operación de VISA" "PAG-8891"] [dato "Fecha" "30/11/2026 23:50"] [dato "Importe" "351,00 €"]
fila: [dato "Tarjeta" "4111…7892"] [dato "Comercio" "Muebles Pérez"] [dato "Referencia" "MP-PED-2026-0012"]
```

```wireframe
P-32 Detalle de la transferencia (panel)
datos: Transferencia
fila: [menu "Clientes" "Bloqueados" "Límites" "Bancos" "Trabajadores" "Mis datos" "Salir"] | [titulo "Transferencia 1234-2026-000874"]
fila: [dato "Fecha" "07/12/2026"] [dato "Cuenta de origen" "ES73 … 0003"] [dato "Destinatario" "Imprenta Ruzafa S.L."]
fila: [dato "IBAN de destino" "ES13 5678 … 0101"] [dato "Banco de destino" "Banco Turia (5678)"]
fila: [dato "Concepto" "IR-PED-2026-0042"] [dato "Importe" "1.250,00 €"]
```

```wireframe
P-33 Detalle de la tarjeta (panel)
datos: Tarjeta, Retencion, Movimiento
fila: [menu "Clientes" "Bloqueados" "Límites" "Bancos" "Trabajadores" "Mis datos" "Salir"] | [titulo "4111 1112 3456 7892"]
fila: [dato "Estado" "Activa"] [dato "Caducidad" "11/31"] [dato "CVV" "123"] [dato "Cuenta" "ES65 … 0001"]
fila: [dato "Límite diario" "3.000,00 €"] [dato "Límite pedido" "8.000,00 €"]
fila: [tabla "Retenciones: Fecha" "Comercio" "Referencia" "Importe" alto=2 -> P-31]
fila: [tabla "Cargos: Fecha" "Comercio" "Referencia" "Importe" alto=2 -> P-30]
ui: RUI-33 · Es solo de consulta, por si se quiere mirar antes de autorizar: el límite pedido se autoriza o rechaza solo en el listado de límites
```

```wireframe
P-34 Detalle del comercio (panel)
datos: Comercio, Terminal
fila: [menu "Clientes" "Bloqueados" "Límites" "Bancos" "Trabajadores" "Mis datos" "Salir"] | [titulo "Muebles Pérez"]
fila: [dato "FUC" "123400017"] [dato "Estado" "De alta"] [dato "Cuenta en la que cobra" "ES73 … 0003"]
fila: [tabla "Terminales: Número" alto=2 -> P-35]
ui: RUI-34 · Solo de consulta: sin campos ni botones
```

```wireframe
P-35 Detalle de la terminal (panel)
datos: Terminal, Movimiento
fila: [menu "Clientes" "Bloqueados" "Límites" "Bancos" "Trabajadores" "Mis datos" "Salir"] | [titulo "Terminal 001"]
fila: [tabla "Fecha" "Referencia" "Importe" alto=3 -> P-30]
```

```wireframe
P-36 Listado de bancos
datos: Banco
fila: [menu "Clientes" "Bloqueados" "Límites" "Bancos" "Trabajadores" "Mis datos" "Salir"] | [titulo "Bancos"] [boton "Nuevo banco" -> P-37]
fila: [tabla "Código" "Nombre" "Propio" alto=4 -> P-38]
ui: RUI-35 · Salen todos, también el propio, marcado «Propio»; su fila lleva a P-39
```

```wireframe
P-37 Detalle del banco (creación)
datos: Banco
fila: [titulo "Nuevo banco"]
fila: [campo "Código"] | [campo "Nombre"]
fila: [boton "Cancelar" -> P-36] [boton "Dar de alta el banco" -> P-38]
```

```wireframe
P-38 Detalle del banco (edición)
datos: Banco
fila: [titulo "Banco Turia"]
fila: [dato "Código" "5678"] | [campo "Nombre"]
fila: [boton "Guardar"] [boton "Borrar el banco" -> P-36]
ui: RUI-36 · El código no se cambia
ui: RUI-37 · «Borrar el banco» lo borra al momento, sin confirmar, y vuelve al listado
```

```wireframe
P-39 Detalle del banco propio
datos: Banco
fila: [titulo "Banco Mislata"] [dato "Propio" "Sí"]
fila: [dato "Código" "1234"] [dato "BIN de sus tarjetas" "411111"]
fila: [campo "Nombre"]
fila: [boton "Guardar"]
ui: RUI-38 · El código y el BIN son de solo lectura; no tiene «Borrar el banco» y no enseña la API key de VISA
```

```wireframe
P-40 Listado de trabajadores
datos: Trabajador
fila: [menu "Clientes" "Bloqueados" "Límites" "Bancos" "Trabajadores" "Mis datos" "Salir"] | [titulo "Trabajadores"] [boton "Nuevo trabajador" -> P-41]
fila: [tabla "Nombre" "Email" "Fecha de alta" alto=4 -> P-42]
ui: RUI-39 · Solo salen los que no están de baja
ui: RUI-40 · La fila del propio trabajador lleva a «Mis datos» (P-43), que no tiene «Dar de baja al trabajador»
```

```wireframe
P-41 Detalle del trabajador (creación)
datos: Trabajador
fila: [titulo "Nuevo trabajador"]
fila: [campo "Nombre"] | [campo "Email"]
fila: [campo "Contraseña"]
fila: [boton "Cancelar" -> P-40] [boton "Dar de alta al trabajador" -> P-42]
```

```wireframe
P-42 Detalle del trabajador
datos: Trabajador
fila: [titulo "Laura Gil"]
fila: [dato "Email" "laura@bancomislata.es"] [dato "Fecha de alta" "07/12/2026"]
fila: [boton "Dar de baja al trabajador" -> P-40]
ui: RUI-41 · Es solo de consulta; «Dar de baja al trabajador» lo hace al momento, sin confirmar, y vuelve al listado
```

```wireframe
P-43 Mis datos del trabajador
datos: Trabajador
fila: [menu "Clientes" "Bloqueados" "Límites" "Bancos" "Trabajadores" "Mis datos" "Salir"] | [titulo "Mis datos"]
fila: [dato "Fecha de alta" "01/09/2026"]
fila: [campo "Nombre"] | [campo "Email"]
fila: [boton "Guardar"] [boton "Cambiar la contraseña" -> P-44]
```

```wireframe
P-44 Cambiar la contraseña del trabajador
datos: Trabajador
fila: [titulo "Cambiar la contraseña"]
fila: [campo "Contraseña actual"]
fila: [campo "Contraseña nueva"]
fila: [boton "Cancelar" -> P-43] [boton "Cambiar la contraseña" -> P-43]
```

```wireframe
P-45 Peticiones de VISA
sistema: VISA
datos: Comercio, Retencion, Movimiento
fila: [cola "Comprobar comercio 123400017" "Retener 351,00 € · PAG-8891 · 4111…7892" "Cargar PAG-8891" "Abonar 351,00 € · 123400017 · terminal 001"]
ui: RUI-42 · Solo se atiende lo que llega con la API key de VISA; comprobar y retener se responden, cargar y abonar no
```

```wireframe
P-46 Transferencias de otros bancos
sistema: Otro banco
datos: Movimiento
fila: [cola "Banco Turia 5678-2026-000012 · 320,40 € → ES73 … 0003" "Banco Turia 5678-2026-000013 · 50,00 € → ES92 … 0002 (cerrada)"]
ui: RUI-43 · No se responde nada; lo que hay que devolver se manda como otra transferencia al banco de origen
```

```wireframe
P-47 Peticiones de la aplicación de la empresa
sistema: Aplicación de la empresa
datos: Transferencia, Movimiento
fila: [cola "Muebles Pérez: transferir 1.250,00 € a ES13 5678 … 0101" "Muebles Pérez: movimientos de ES73 … 0003 desde 11/11/2026"]
ui: RUI-44 · Solo se atiende lo que llega con la API key vigente de una empresa; con otra clave, o con la de VISA, no se hace nada
```

## Supuestos

- S-01 · Los textos de los botones «Volver» y «Cancelar» que no salen en la wiki (detalles, confirmaciones y
  creaciones) se han añadido siguiendo la convención de la wiki de que «Cancelar» y «Volver» llevan a la
  pantalla anterior.
- S-02 · La retención se modela con un estado (Pendiente, Denegada, Cargada) para recoger que el banco recuerda
  las denegadas con su motivo y las que ya son cargo; para el cliente solo existen las pendientes.
- S-03 · El acceso del cliente se modela con un estado (Desbloqueado, Bloqueado) y el trabajador con otro
  (Activo, Baja), aunque la wiki no los llame estados.
- S-04 · La comprobación del comercio por VISA se escribe como una validación con el mensaje «El banco no tiene
  ese comercio»; la wiki solo dice que el banco «dice que no lo tiene».
- S-05 · Los motivos con los que se responde a VISA y a la aplicación de la empresa (SALDO_INSUFICIENTE,
  CUENTA_AJENA…) se dejan como mensajes de las validaciones, porque son lo que ve quien llama.
- S-06 · La búsqueda de clientes del panel encuentra por parte del nombre, del DNI o del CIF y se combina con el
  filtro de tipo (RUI-26); la wiki solo dice «busca por nombre, DNI o CIF, o los filtra por tipo».
- S-07 · Las API key y los textos de ejemplo de las pantallas (fechas, nombres) son inventados; solo ilustran.

## Preguntas abiertas

- Q-01 · ¿Admite VISA el motivo IMPORTE_INCORRECTO en la retención (VAL-23)? Está pendiente de acordarlo con los
  profesores; si no lo admite, hay que cambiar ADR-01.

## Decisiones

- La especificación es solo funcional: no lleva tecnologías, rutas, mensajes JSON ni nombres de colas.
- VISA, los otros bancos y la aplicación de las empresas son actores externos, cada uno con su cola (P-45,
  P-46 y P-47), sus casos de uso y sus reglas.
- Las desviaciones de la wiki respecto a logongas.es (ADR-01 a ADR-05 de `agents_wiki/banco/comun/ADR.md`) se
  escriben como reglas normales y se citan en el Contexto.
- Todos los requisitos son imprescindibles; las comisiones, las facturas y el IVA van como fuera de alcance
  (R-27 y R-28).
- Nivel de detalle completo: un wireframe por cada pantalla de la wiki, también las del panel, y un escenario
  para cada validación.
- El cliente se separa en dos actores, particular y empresa; la aplicación de la empresa es un actor externo
  aparte.
- Ninguna de estas decisiones es candidata a ADR: solo valen para esta especificación.

## Documentación

Nada. La especificación sale de la wiki y no añade nada nuevo. Si al revisarla en human-markdown se cambia
algo, habrá que llevarlo a las páginas de `agents_wiki/banco/dominio/` cuando se aplique la cadena.

## Dudas pendientes

Nada, salvo la pregunta abierta Q-01, que depende de VISA.

## Descartado

- Seguir la especificación de logongas.es donde la wiki se aparta de ella: la wiki ya decidió esas desviaciones
  con sus ADR.
- Dejar las desviaciones como preguntas abiertas: ya están decididas.
- Dejar fuera lo que llega de VISA, de otros bancos y de las empresas: son reglas de negocio del banco
  (retenciones, cargos, abonos, devoluciones, avisos).
- Resumir en un solo wireframe las pantallas de consulta del panel: se pidió el detalle completo.
- Un único actor «Cliente»: con dos queda claro que los comercios son solo de las empresas.

## Fuera de alcance

- Todo lo no funcional: tecnologías, arquitectura, rutas HTTP, formato de los mensajes, nombres de colas,
  seguridad técnica, despliegue y tests.
- Comisiones, facturas e IVA (R-27 y R-28).
- Actualizar la wiki.
