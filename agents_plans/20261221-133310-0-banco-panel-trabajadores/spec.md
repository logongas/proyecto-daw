---
description: Portada, entrada al panel con email y contraseña, panel con el menú lateral y CRUD de trabajadores de Banco Mislata.
proyecto: Banco Mislata
modulo: Panel de trabajadores · gestión de trabajadores
version: 0.1
estado: borrador
---

# Banco Mislata · Panel y trabajadores

Especificación de un primer trozo del banco: la portada, la entrada al panel de los trabajadores, la pantalla
principal del panel con su menú lateral y la gestión completa (CRUD) de los trabajadores.

## Intención

La aplicación del banco de `clase:daw:daw-proyecto:aplicaciones:banco` es demasiado grande para hacerla de una
vez. Se empieza por un recorrido mínimo que se pueda construir y probar entero: llegar desde la portada al panel
y gestionar los trabajadores, que es la única opción del panel que no depende de ninguna otra entidad.

El resto del menú se ve, para que la pantalla principal del panel quede ya con su forma final, pero desactivado:
se irá activando en especificaciones posteriores. La entrada al panel comprueba el email y la contraseña: así se
sabe qué trabajador está conectado y se impide que se dé de baja a sí mismo.

## Contexto

- Fuente: la página https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:banco (usuarios,
  entidad Trabajador, procesos y reglas del trabajador, breadboards 1, 2 y 8) y sus wireframes «Portada»,
  «Entrar al panel», «Listado de trabajadores», «Detalle del trabajador (creación)», «Detalle del trabajador» y
  «Detalle del trabajador (edición)», guardados en
  `wiki/clase/daw/daw-proyecto/_material/wireframes-banco/`.
- En la wiki el trabajador tiene nombre, email, contraseña, fecha de alta y el banco al que pertenece (siempre
  el propio). Aquí no hay entidad Banco: el trabajador no lleva banco, y lleva además apellidos y DNI, que la
  wiki no tiene.
- En la wiki un trabajador no cambia los datos de otro (solo los suyos, en «Mis datos»). Esta especificación se
  aparta a propósito: el CRUD es completo y cualquier trabajador modifica a cualquiera (ver Decisiones).
- En la wiki el trabajador inicial es `admin` / `admin`; aquí es `admin@bancomislata.es` / `admin1234`, para
  que cumpla las validaciones.
- El menú lateral del panel, según la wiki: Clientes · Bloqueados · Límites · Bancos · Trabajadores ·
  Mis datos · Salir.

## Resumen

La portada del banco lleva al panel de los trabajadores con «Acceso de trabajadores». La pantalla de entrada
pide email y contraseña y los comprueba; el trabajador queda conectado hasta que sale. El panel tiene un menú lateral con todas sus
opciones; solo funcionan «Trabajadores» y «Salir». En «Trabajadores» se ve el listado, se da de alta un
trabajador, se modifican sus datos (nombre, apellidos, DNI, email y contraseña) en su detalle y se le da de baja, que lo borra.

## Problema

Hace falta una primera versión del panel del banco que se pueda construir y probar de principio a fin sin
esperar a las demás entidades del banco, y que deje ya la estructura del panel (menú
lateral) sobre la que se añadirán las demás opciones.

## Actores

```actor
Trabajador
  icono: persona
  identifica: email
  puede: CU-01, CU-02, CU-03, CU-04, CU-05, CU-06
  nota: empleado de Banco Mislata; entra en el panel con su email y su contraseña
```

## Requisitos

| id   | requisito                                                                                              | prioridad        |
|------|--------------------------------------------------------------------------------------------------------|------------------|
| R-01 | La portada lleva al panel con «Acceso de trabajadores»; «Hazte cliente» y «Entrar» se ven desactivados. | imprescindible   |
| R-02 | La pantalla «Entrar al panel» pide email y contraseña y solo deja entrar si son los de un trabajador.  | imprescindible   |
| R-03 | La pantalla principal del panel enseña una bienvenida y el menú lateral con todas sus opciones; por ahora, hasta que se hagan las demás funcionalidades, solo «Trabajadores» y «Salir» están activas. | imprescindible   |
| R-04 | El trabajador ve el listado de trabajadores con su nombre, sus apellidos, su DNI, su email y su fecha de alta. | imprescindible   |
| R-05 | El trabajador da de alta un trabajador con su nombre, sus apellidos, su DNI, su email y su contraseña. | imprescindible   |
| R-06 | El trabajador modifica el nombre, los apellidos, el DNI, el email y la contraseña de cualquier trabajador. | imprescindible   |
| R-07 | El trabajador da de baja a un trabajador, después de confirmarlo; nadie se da de baja a sí mismo, así el panel nunca se queda sin trabajadores. | imprescindible   |
| R-08 | «Salir» vuelve a la portada.                                                                           | imprescindible   |
| R-09 | Todas las pantallas, salvo los diálogos de confirmación (R-15), enseñan sus mensajes en un solo panel, `mlt-mensajes`, preferiblemente abajo, junto a sus botones: las validaciones que fallan, tanto las que comprueba Angular antes de llamar a la API como las que devuelve la API, en el mismo formato, y cualquier otro aviso. Si una validación falla, lo escrito se conserva. | imprescindible   |
| R-11 | El detalle de una entidad es siempre un diálogo encima de su listado, que sigue detrás, tanto al crear uno nuevo como al pulsar uno del listado. Tiene dos modos: «new», para dar de alta, y «edit», para ver y cambiar uno que existe. Tras dar de baja también se cierra y se ve el listado al día. | imprescindible   |
| R-12 | En modo new el título del diálogo es «Nuevo <entidad>», los campos salen vacíos y los botones son «Cancelar» y «Guardar»; en modo edit, «Editar <entidad>», con «Cancelar», «Guardar» y «Dar de baja». | imprescindible   |
| R-13 | «Cancelar» cierra el diálogo y vuelve al listado sin guardar lo escrito, en los dos modos. | imprescindible   |
| R-14 | Hay un solo botón «Guardar», que hace lo mismo en los dos modos: guarda (da de alta en modo new y guarda los cambios en modo edit) y, si va bien, cierra el diálogo y se ve el listado al día, sin ningún mensaje. | imprescindible   |
| R-15 | Antes de dar de baja, o de cualquier otra acción que necesite que el usuario la confirme, sale un diálogo de confirmación encima de la pantalla desde la que se pide. Es solo una pregunta, siempre con los mismos botones, «Cancelar» y «Aceptar», sea cual sea la acción: se cierra siempre al pulsar cualquiera de los dos y no lleva `mlt-mensajes`. Si la acción falla, el mensaje sale en el `mlt-mensajes` de la pantalla desde la que se pidió, que sigue abierta. | imprescindible   |
| R-10 | Las opciones Clientes, Bloqueados, Límites, Bancos y Mis datos del panel.                             | fuera de alcance |

## Entidades

```entidad
Trabajador
  descripcion: Un empleado de Banco Mislata que usa el panel.
  id: entero, calculado
  nombre: texto(100), requerido
  apellidos: texto(100), requerido
  dni: texto(9), requerido, cumple /^\d{8}[A-Z]$/ — 8 dígitos y una letra mayúscula
  email: texto(100), requerido, email
  contrasena: texto(100), requerido, mínimo 8 caracteres
  fechaAlta: fecha, calculado, hoy o anterior
  restricciones:
    RES-01 · El email es único: no hay dos trabajadores con el mismo email
      mensaje: "Ya hay un trabajador con ese email"
      ejemplo: ya existe luis@bancomislata.es → no se puede dar de alta otro con ese email
    RES-02 · Siempre hay al menos un trabajador: lo garantiza VAL-12, porque quien da de baja está conectado y no puede darse de baja a sí mismo
    RES-03 · El DNI es único: no hay dos trabajadores con el mismo DNI
      mensaje: "Ya hay un trabajador con ese DNI"
      ejemplo: ya existe 23456789D → no se puede dar de alta otro con ese DNI
    RES-04 · La letra del DNI es la que le corresponde: se comprueba con DniUtil.isValid de secretaria-virtual, copiado tal cual en spec/DniUtil.java; no se programa el algoritmo desde cero
      mensaje: "El DNI no es válido"
      ejemplo: 34567890V → válido
      ejemplo: 34567890A → rechazado
    RES-08 · La contraseña nunca se enseña: la API no la devuelve, ni en el listado ni en el detalle
  calculados:
    CC-01 · id
      cuando: al crearse
      calculo: número consecutivo
    CC-02 · fechaAlta
      cuando: al darse de alta
      calculo: el día en que se da de alta
      ejemplo: se da de alta el 21/12/2026 → fecha de alta 21/12/2026
```

```accion
Trabajador · Crear
  actor: Trabajador
  requisitos: R-05
  valida:
    VAL-01 · El nombre está escrito
      campo: nombre
      mensaje: "Escribe el nombre"
    VAL-13 · Los apellidos están escritos
      campo: apellidos
      mensaje: "Escribe los apellidos"
    VAL-14 · El DNI está escrito
      campo: dni
      mensaje: "Escribe el DNI"
    VAL-15 · El DNI son 8 dígitos y la letra que le corresponde (RES-04)
      campo: dni
      mensaje: "El DNI no es válido"
      ejemplo: 34567890V → válido
      ejemplo: 34567890A → rechazado
      ejemplo: 3456789V → rechazado
    VAL-16 · No hay otro trabajador con ese DNI (RES-03)
      campo: dni
      mensaje: "Ya hay un trabajador con ese DNI"
      ejemplo: existe 23456789D, alta con 23456789D → rechazada
    VAL-02 · El email está escrito
      campo: email
      mensaje: "Escribe el email"
    VAL-03 · El email tiene formato de email
      campo: email
      mensaje: "El email no es válido"
      ejemplo: carmen@bancomislata.es → válido
      ejemplo: carmen.bancomislata.es → rechazado
    VAL-04 · No hay otro trabajador con ese email (RES-01)
      campo: email
      mensaje: "Ya hay un trabajador con ese email"
      ejemplo: existe luis@bancomislata.es, alta con luis@bancomislata.es → rechazada
    VAL-05 · La contraseña está escrita
      campo: contrasena
      mensaje: "Escribe la contraseña"
    VAL-06 · La contraseña tiene al menos 8 caracteres
      campo: contrasena
      mensaje: "La contraseña debe tener al menos 8 caracteres"
      ejemplo: carmen2026 → válida
      ejemplo: carmen → rechazada
  hace:
    RN-01 · Crea el trabajador al momento, con la fecha de alta de hoy (CC-02)
```

```accion
Trabajador · Leer
  actor: Trabajador
  requisitos: R-04
  alcance: todos los trabajadores
```

```accion
Trabajador · Modificar
  actor: Trabajador
  requisitos: R-06
  alcance: cualquier trabajador, también el inicial
  valida:
    VAL-07 · El nombre está escrito
      campo: nombre
      mensaje: "Escribe el nombre"
    VAL-17 · Los apellidos están escritos
      campo: apellidos
      mensaje: "Escribe los apellidos"
    VAL-18 · El DNI está escrito
      campo: dni
      mensaje: "Escribe el DNI"
    VAL-19 · El DNI son 8 dígitos y la letra que le corresponde (RES-04)
      campo: dni
      mensaje: "El DNI no es válido"
    VAL-20 · Ningún otro trabajador tiene ese DNI (RES-03)
      campo: dni
      mensaje: "Ya hay un trabajador con ese DNI"
      ejemplo: Carmen se cambia el DNI a 23456789D, el de Luis → rechazado
      ejemplo: Carmen guarda sin cambiar su DNI → se permite
    VAL-08 · El email está escrito
      campo: email
      mensaje: "Escribe el email"
    VAL-09 · El email tiene formato de email
      campo: email
      mensaje: "El email no es válido"
    VAL-10 · Ningún otro trabajador tiene ese email (RES-01)
      campo: email
      mensaje: "Ya hay un trabajador con ese email"
      ejemplo: Carmen se cambia el email a luis@bancomislata.es → rechazado
      ejemplo: Carmen guarda sin cambiar su email carmen@bancomislata.es → se permite
    VAL-11 · Si se escribe una contraseña, tiene al menos 8 caracteres
      campo: contrasena
      mensaje: "La contraseña debe tener al menos 8 caracteres"
      ejemplo: contraseña vacía → se permite y no cambia
      ejemplo: carmen → rechazada
  hace:
    RN-02 · Si la contraseña se deja vacía, el trabajador conserva la que tenía; si se escribe, la sustituye
    RN-03 · La fecha de alta no cambia
```

```accion
Trabajador · Borrar
  actor: Trabajador
  requisitos: R-07
  valida:
    VAL-12 · No es el trabajador conectado (el idUsuario de la sesión): nadie se da de baja a sí mismo
      mensaje: "No puedes darte de baja a ti mismo"
      ejemplo: Luis, conectado, da de baja a Carmen → se borra
      ejemplo: Luis, conectado, se da de baja a sí mismo → no se borra
  hace:
    RN-04 · Borra el trabajador: su email y su DNI se pueden volver a usar
```

```entidad
Sesion
  descripcion: Quién está conectado. No se guarda en la base de datos: al entrar, el servidor pone una cookie con un token JWT firmado con una clave que solo tiene él, y en el token van el id y el tipo del usuario conectado.
  tipoUsuario: enum(TRABAJADOR, CLIENTE), requerido — en esta especificación solo se crean de tipo TRABAJADOR; CLIENTE es para la banca online, que se hará en otra especificación, y una sesión de ese tipo no entra en el panel (RN-09)
  idUsuario: entero, requerido, > 0 — el id del trabajador (o del cliente) conectado
  relaciones:
    es de 0..1 Trabajador
  restricciones:
    RES-05 · El token de la cookie lleva la firma del servidor: uno sin firma, con otra firma o modificado no es una sesión
      ejemplo: token firmado por el servidor con idUsuario 1 y tipoUsuario TRABAJADOR → sesión del trabajador 1
      ejemplo: el mismo token con idUsuario cambiado a 2 → no hay sesión
    RES-07 · El token no lleva fecha de caducidad (exp), al menos por ahora: vale mientras no se borre la cookie
      ejemplo: token creado el 01/09/2026 y sin salir desde entonces → el 21/12/2026 sigue siendo una sesión
    RES-06 · Si tipoUsuario es TRABAJADOR, idUsuario es el de un trabajador que existe
      ejemplo: sesión del trabajador 3 y el trabajador 3 se ha dado de baja → no hay sesión
```

```accion
Sesion · Crear
  actor: Trabajador
  requisitos: R-02
  valida:
    VAL-21 · El email está escrito
      campo: email
      mensaje: "Escribe el email"
    VAL-22 · La contraseña está escrita
      campo: contrasena
      mensaje: "Escribe la contraseña"
    VAL-23 · Hay un trabajador con ese email
      campo: email
      mensaje: "No hay ningún trabajador con ese email"
      ejemplo: nadie@bancomislata.es → rechazado
    VAL-24 · La contraseña es la de ese trabajador
      campo: contrasena
      mensaje: "La contraseña no es correcta"
      ejemplo: admin@bancomislata.es con admin1234 → entra
      ejemplo: admin@bancomislata.es con otraclave → rechazado
  hace:
    RN-05 · Crea la sesión con el id del trabajador y el tipo TRABAJADOR, y la guarda en la cookie como un token JWT firmado con la clave del servidor (RES-05)
    RN-07 · La sesión no caduca: el trabajador queda conectado hasta que pulsa «Salir», que borra la cookie y el token
```

```accion
Sesion · Leer
  actor: Trabajador
  requisitos: R-03
  alcance: solo la sesión de la propia cookie
  hace:
    RN-08 · Al cargar cualquier pantalla del panel, lee la cookie, comprueba la firma del token (RES-05) y saca de él el id y el tipo del usuario conectado
    RN-09 · Si no hay cookie, la firma no vale, el tipo no es TRABAJADOR o el trabajador ya no existe (RES-06), no hay sesión y la pantalla lleva a «Entrar al panel» (RUI-08)
```

```accion
Sesion · Modificar
  no: la sesión no se cambia; para entrar con otro usuario se sale y se vuelve a entrar
```

```accion
Sesion · Borrar
  actor: Trabajador
  requisitos: R-08
  hace:
    RN-06 · Borra la cookie: el trabajador deja de estar conectado
```

## Estados

El trabajador no tiene estados: existe o se ha borrado.

## Casos de uso

```caso-uso
CU-01 · Entrar en el panel
  actor: Trabajador
  requisitos: R-01, R-02, R-03
  pantallas: P-01, P-02, P-03
  pasos:
    1. En la portada pulsa «Acceso de trabajadores» -> P-02
    2. Escribe su email y su contraseña y pulsa «Entrar» [Sesion.Crear] -> P-03
    3. Ve la bienvenida y el menú lateral, con solo «Trabajadores» y «Salir» activas
  alternativas:
    2b. Pulsa «Cancelar» -> P-01
```

```escenario
ESC-01 · Entra en el panel
  caso: CU-01
  tipo: feliz
  partida: Existe el trabajador Administrador, admin@bancomislata.es
  pasos:
    1. Pulsa «Acceso de trabajadores» -> P-02
    2. Escribe «admin@bancomislata.es» y «admin1234» y pulsa «Entrar» [Sesion.Crear] -> P-03
  espera:
    - Ve el título «Panel de Banco Mislata», la frase de bienvenida y, arriba, «Administrador»
    - Ve el menú lateral con Clientes, Bloqueados, Límites, Bancos, Trabajadores, Mis datos y Salir
```

```escenario
ESC-02 · Email que no es de ningún trabajador
  caso: CU-01
  tipo: error
  prueba: VAL-23, RUI-02
  partida: Existe el trabajador Administrador, admin@bancomislata.es
  pasos:
    1. Pulsa «Acceso de trabajadores» -> P-02
    2. Escribe «nadie@bancomislata.es» y «admin1234» y pulsa «Entrar» [Sesion.Crear]
  espera:
    - Sigue en «Entrar al panel» y ve «No hay ningún trabajador con ese email» en los mensajes
```

```escenario
ESC-26 · Contraseña equivocada
  caso: CU-01
  tipo: error
  prueba: VAL-24, RUI-02
  partida: Existe el trabajador Administrador, admin@bancomislata.es, con la contraseña admin1234
  pasos:
    1. Pulsa «Acceso de trabajadores» -> P-02
    2. Escribe «admin@bancomislata.es» y «otraclave» y pulsa «Entrar» [Sesion.Crear]
  espera:
    - Sigue en «Entrar al panel» con el email escrito, y ve «La contraseña no es correcta» en los mensajes
```

```escenario
ESC-27 · Entrar sin escribir nada
  caso: CU-01
  tipo: error
  prueba: VAL-21, VAL-22, RUI-02
  partida: Está en la portada
  pasos:
    1. Pulsa «Acceso de trabajadores» -> P-02
    2. Pulsa «Entrar» [Sesion.Crear]
  espera:
    - Ve «Escribe el email» y «Escribe la contraseña» en los mensajes y no entra
```

```escenario
ESC-03 · Las opciones de clientes de la portada están desactivadas
  caso: CU-01
  tipo: pantalla
  prueba: RUI-01
  partida: Está en la portada
  pasos:
    1. Pulsa «Hazte cliente»
  espera:
    - «Hazte cliente» y «Entrar» se ven desactivados y pulsarlos no hace nada
    - Sigue en la portada
```

```escenario
ESC-04 · Las opciones del menú que no se han hecho están desactivadas
  caso: CU-01
  tipo: pantalla
  prueba: RUI-03
  partida: Existe el trabajador Administrador
  pasos:
    1. Pulsa «Acceso de trabajadores» -> P-02
    2. Escribe «admin@bancomislata.es» y «admin1234» y pulsa «Entrar» [Sesion.Crear] -> P-03
    3. Pulsa «Clientes» en el menú
  espera:
    - Clientes, Bloqueados, Límites, Bancos y Mis datos se ven desactivadas y pulsarlas no hace nada
    - Sigue en la pantalla principal del panel
```

```escenario
ESC-05 · Se arrepiente y vuelve a la portada
  caso: CU-01
  tipo: alternativa
  partida: Está en la portada
  pasos:
    1. Pulsa «Acceso de trabajadores» -> P-02
    2. Pulsa «Cancelar» -> P-01
  espera:
    - Vuelve a la portada
```

```caso-uso
CU-02 · Consultar los trabajadores
  actor: Trabajador
  requisitos: R-04
  pantallas: P-03, P-04
  pasos:
    1. En el menú lateral pulsa «Trabajadores» -> P-04
    2. Ve el listado con el nombre, los apellidos, el DNI, el email y la fecha de alta de cada trabajador [Trabajador.Leer]
```

```escenario
ESC-06 · Ve el listado de trabajadores
  caso: CU-02
  tipo: feliz
  prueba: CC-02, RUI-05, RES-08
  partida: Existen Administrador Banco Mislata (12345678Z, admin@bancomislata.es, alta el 01/09/2026), Luis Martínez (23456789D, luis@bancomislata.es, alta el 20/09/2026) y Carmen Soler (34567890V, carmen@bancomislata.es, alta el 15/09/2026)
  pasos:
    1. Pulsa «Trabajadores» en el menú -> P-04
    2. Ve el listado [Trabajador.Leer]
  espera:
    - Salen los tres, ordenados por apellidos: Administrador Banco Mislata, Luis Martínez y Carmen Soler, cada uno con sus apellidos, su DNI, su email y su fecha de alta
    - No sale la contraseña de ninguno
```

```caso-uso
CU-03 · Dar de alta un trabajador
  actor: Trabajador
  requisitos: R-05, R-11, R-12, R-13, R-14
  pantallas: P-04, P-05
  pasos:
    1. En el listado pulsa «Nuevo trabajador» -> P-05
    2. Rellena el nombre, los apellidos, el DNI, el email y la contraseña y pulsa «Guardar» [Trabajador.Crear] -> P-04
    3. Se cierra el diálogo y ve el listado con el trabajador nuevo, con la fecha de alta de hoy
  alternativas:
    2b. Pulsa «Cancelar» -> P-04
```

```escenario
ESC-07 · Da de alta a Carmen
  caso: CU-03
  tipo: feliz
  prueba: RN-01, CC-01, CC-02
  partida: Solo existe el Administrador; hoy es el 21/12/2026
  pasos:
    1. Pulsa «Nuevo trabajador» -> P-05
    2. Escribe «Carmen», «Soler», «34567890V», «carmen@bancomislata.es» y «carmen2026» y pulsa «Guardar» [Trabajador.Crear] -> P-04
  espera:
    - Se cierra el diálogo y en el listado salen el Administrador y Carmen Soler
    - Carmen Soler sale con su DNI 34567890V, su email carmen@bancomislata.es y la fecha de alta 21/12/2026
```

```escenario
ESC-08 · Alta con un email que ya existe
  caso: CU-03
  tipo: error
  prueba: VAL-04, RES-01
  partida: Existen el Administrador y Luis Martínez (luis@bancomislata.es)
  pasos:
    1. Pulsa «Nuevo trabajador» -> P-05
    2. Escribe «Luis», «Gómez», «45678901G», «luis@bancomislata.es» y «luisgomez1» y pulsa «Guardar» [Trabajador.Crear]
  espera:
    - Sigue en el alta con lo escrito, y ve «Ya hay un trabajador con ese email» en los mensajes
    - En el listado sigue habiendo dos trabajadores
```

```escenario
ESC-09 · Alta con un email mal escrito
  caso: CU-03
  tipo: error
  prueba: VAL-03
  partida: Solo existe el Administrador
  pasos:
    1. Pulsa «Nuevo trabajador» -> P-05
    2. Escribe «Carmen», «Soler», «34567890V», «carmen.bancomislata.es» y «carmen2026» y pulsa «Guardar» [Trabajador.Crear]
  espera:
    - Ve «El email no es válido» en los mensajes y no se da de alta
```

```escenario
ESC-10 · Alta con una contraseña corta
  caso: CU-03
  tipo: error
  prueba: VAL-06
  partida: Solo existe el Administrador
  pasos:
    1. Pulsa «Nuevo trabajador» -> P-05
    2. Escribe «Carmen», «Soler», «34567890V», «carmen@bancomislata.es» y «carmen» y pulsa «Guardar» [Trabajador.Crear]
  espera:
    - Ve «La contraseña debe tener al menos 8 caracteres» en los mensajes y no se da de alta
```

```escenario
ESC-11 · Alta con todo vacío
  caso: CU-03
  tipo: error
  prueba: VAL-01, VAL-13, VAL-14, VAL-02, VAL-05
  partida: Solo existe el Administrador
  pasos:
    1. Pulsa «Nuevo trabajador» -> P-05
    2. Pulsa «Guardar» sin escribir nada [Trabajador.Crear]
  espera:
    - Ve «Escribe el nombre», «Escribe los apellidos», «Escribe el DNI», «Escribe el email» y «Escribe la contraseña» en los mensajes
    - No se da de alta nadie
```

```escenario
ESC-22 · Alta con un DNI de letra equivocada
  caso: CU-03
  tipo: error
  prueba: VAL-15, RES-04
  partida: Solo existe el Administrador
  pasos:
    1. Pulsa «Nuevo trabajador» -> P-05
    2. Escribe «Carmen», «Soler», «34567890A», «carmen@bancomislata.es» y «carmen2026» y pulsa «Guardar» [Trabajador.Crear]
  espera:
    - Ve «El DNI no es válido» en los mensajes y no se da de alta
```

```escenario
ESC-23 · Alta con un DNI que ya existe
  caso: CU-03
  tipo: error
  prueba: VAL-16, RES-03
  partida: Existen el Administrador y Luis Martínez (23456789D)
  pasos:
    1. Pulsa «Nuevo trabajador» -> P-05
    2. Escribe «Carmen», «Soler», «23456789D», «carmen@bancomislata.es» y «carmen2026» y pulsa «Guardar» [Trabajador.Crear]
  espera:
    - Ve «Ya hay un trabajador con ese DNI» en los mensajes y no se da de alta
```

```escenario
ESC-12 · Cancela el alta
  caso: CU-03
  tipo: alternativa
  partida: Solo existe el Administrador
  pasos:
    1. Pulsa «Nuevo trabajador» -> P-05
    2. Escribe «Carmen» y pulsa «Cancelar» -> P-04
  espera:
    - Vuelve al listado, en el que solo está el Administrador
```

```caso-uso
CU-04 · Modificar un trabajador
  actor: Trabajador
  requisitos: R-06, R-11, R-12, R-13, R-14
  pantallas: P-04, P-05
  pasos:
    1. En el listado pulsa un trabajador -> P-05
    2. Cambia el nombre, los apellidos, el DNI, el email o la contraseña y pulsa «Guardar» [Trabajador.Modificar] -> P-04
    3. Se cierra el diálogo y ve el listado con los datos nuevos
  alternativas:
    2b. Pulsa «Cancelar» -> P-04
```

```escenario
ESC-13 · Cambia el nombre sin tocar la contraseña
  caso: CU-04
  tipo: feliz
  prueba: RN-02, RN-03, VAL-10, VAL-20
  partida: Existe Carmen Soler (34567890V, carmen@bancomislata.es, contraseña carmen2026, alta el 15/09/2026)
  pasos:
    1. Pulsa «Carmen Soler» -> P-05
    2. Cambia los apellidos a «Soler Ruiz», deja la contraseña vacía y pulsa «Guardar» [Trabajador.Modificar] -> P-04
  espera:
    - Se cierra el diálogo y en el listado Carmen sale con los apellidos Soler Ruiz; la fecha de alta sigue siendo 15/09/2026
    - Su contraseña sigue siendo carmen2026
```

```escenario
ESC-14 · Cambia la contraseña
  caso: CU-04
  tipo: feliz
  prueba: RN-02
  partida: Existe Carmen Soler, con la contraseña carmen2026
  pasos:
    1. Pulsa «Carmen Soler» -> P-05
    2. Escribe la contraseña «nuevaclave26» y pulsa «Guardar» [Trabajador.Modificar] -> P-04
  espera:
    - Se cierra el diálogo y vuelve al listado
    - Su contraseña pasa a ser nuevaclave26
```

```escenario
ESC-15 · Pone el email de otro trabajador
  caso: CU-04
  tipo: error
  prueba: VAL-10, RES-01
  partida: Existen Luis Martínez (luis@bancomislata.es) y Carmen Soler (carmen@bancomislata.es)
  pasos:
    1. Pulsa «Carmen Soler» -> P-05
    2. Cambia el email a «luis@bancomislata.es» y pulsa «Guardar» [Trabajador.Modificar]
  espera:
    - Ve «Ya hay un trabajador con ese email» en los mensajes, con lo escrito conservado
    - Carmen sigue con carmen@bancomislata.es
```

```escenario
ESC-16 · Contraseña nueva demasiado corta
  caso: CU-04
  tipo: error
  prueba: VAL-11
  partida: Existe Carmen Soler, con la contraseña carmen2026
  pasos:
    1. Pulsa «Carmen Soler» -> P-05
    2. Escribe la contraseña «corta» y pulsa «Guardar» [Trabajador.Modificar]
  espera:
    - Ve «La contraseña debe tener al menos 8 caracteres» en los mensajes y no cambia nada
```

```escenario
ESC-17 · Borra el nombre
  caso: CU-04
  tipo: error
  prueba: VAL-07
  partida: Existe Carmen Soler
  pasos:
    1. Pulsa «Carmen Soler» -> P-05
    2. Borra el nombre y pulsa «Guardar» [Trabajador.Modificar]
  espera:
    - Ve «Escribe el nombre» en los mensajes y Carmen sigue llamándose Carmen Soler
```

```escenario
ESC-24 · Pone el DNI de otro trabajador
  caso: CU-04
  tipo: error
  prueba: VAL-20, RES-03
  partida: Existen Luis Martínez (23456789D) y Carmen Soler (34567890V)
  pasos:
    1. Pulsa «Carmen Soler» -> P-05
    2. Cambia el DNI a «23456789D» y pulsa «Guardar» [Trabajador.Modificar]
  espera:
    - Ve «Ya hay un trabajador con ese DNI» en los mensajes y Carmen sigue con 34567890V
```

```escenario
ESC-25 · Pone un DNI mal escrito
  caso: CU-04
  tipo: error
  prueba: VAL-19, RES-04
  partida: Existe Carmen Soler (34567890V)
  pasos:
    1. Pulsa «Carmen Soler» -> P-05
    2. Cambia el DNI a «3456789V» y pulsa «Guardar» [Trabajador.Modificar]
  espera:
    - Ve «El DNI no es válido» en los mensajes y Carmen sigue con 34567890V
```

```caso-uso
CU-05 · Dar de baja a un trabajador
  actor: Trabajador
  requisitos: R-07, R-11, R-15
  pantallas: P-03, P-04, P-05, P-06
  pasos:
    1. En el menú lateral pulsa «Trabajadores» -> P-04
    2. En el listado pulsa el trabajador -> P-05
    3. En el detalle del trabajador pulsa «Dar de baja» -> P-06
    4. Pulsa «Aceptar» en el diálogo de confirmación [Trabajador.Borrar] -> P-04
    5. Ve el listado sin ese trabajador
  alternativas:
    4b. Pulsa «Cancelar» -> P-05
```

```escenario
ESC-18 · Da de baja a Carmen
  caso: CU-05
  tipo: feliz
  prueba: RN-04
  partida: Existen el Administrador y Carmen Soler; el Administrador está conectado en el panel
  pasos:
    1. En el menú lateral pulsa «Trabajadores» -> P-04
    2. En el listado pulsa Carmen Soler -> P-05
    3. Pulsa «Dar de baja» -> P-06
    4. Pulsa «Aceptar» [Trabajador.Borrar] -> P-04
  espera:
    - Vuelve al listado y solo sale el Administrador
    - Se puede dar de alta otro trabajador con carmen@bancomislata.es
```

```escenario
ESC-19 · Se arrepiente de la baja
  caso: CU-05
  tipo: alternativa
  partida: Existen el Administrador y Carmen Soler; el Administrador está conectado en el panel
  pasos:
    1. En el menú lateral pulsa «Trabajadores» -> P-04
    2. En el listado pulsa Carmen Soler -> P-05
    3. Pulsa «Dar de baja» -> P-06
    4. Pulsa «Cancelar» -> P-05
  espera:
    - Vuelve al detalle de Carmen Soler y Carmen sigue en el listado
```

```escenario
ESC-20 · No se puede dar de baja a sí mismo
  caso: CU-05
  tipo: error
  prueba: VAL-12, RES-02
  partida: Existen el Administrador y Luis Martínez; Luis está conectado en el panel
  pasos:
    1. En el menú lateral pulsa «Trabajadores» -> P-04
    2. En el listado pulsa Luis Martínez -> P-05
    3. Pulsa «Dar de baja» -> P-06
    4. Pulsa «Aceptar» [Trabajador.Borrar] -> P-05
  espera:
    - Se cierra el diálogo de confirmación, sigue en su detalle y ve «No puedes darte de baja a ti mismo» en los mensajes
    - Luis sigue en el listado y sigue conectado
```

```caso-uso
CU-06 · Salir del panel
  actor: Trabajador
  requisitos: R-08
  pantallas: P-03, P-01
  pasos:
    1. En el menú lateral pulsa «Salir» [Sesion.Borrar] -> P-01
    2. Ve la portada
```

```escenario
ESC-21 · Sale del panel
  caso: CU-06
  tipo: feliz
  partida: Está en la pantalla principal del panel
  pasos:
    1. Pulsa «Salir» [Sesion.Borrar] -> P-01
  espera:
    - Vuelve a la portada
    - Si vuelve a la dirección del panel, le lleva a «Entrar al panel»
```

## Breadboards

```breadboard
P-01 Portada
  - [Hazte cliente] desactivado
  - [Entrar] desactivado
  - [Acceso de trabajadores] -> P-02 Entrar al panel

P-02 Entrar al panel
  - [Email] campo
  - [Contraseña] campo
  - [Entrar] -> P-03 Panel
  - [Cancelar] -> P-01 Portada

P-03 Panel
  - [Clientes, Bloqueados, Límites, Bancos y Mis datos] desactivadas
  - [Trabajadores] -> P-04 Listado de trabajadores
  - [Salir] -> P-01 Portada

P-04 Listado de trabajadores
  - [Nuevo trabajador] -> P-05 Detalle del trabajador
  - [Pulsar un trabajador] -> P-05 Detalle del trabajador

P-05 Detalle del trabajador
  - [Modo new o edit] texto libre
  - [Fecha de alta] solo lectura, solo en modo edit
  - [Nombre] campo
  - [Apellidos] campo
  - [DNI] campo
  - [Email] campo
  - [Contraseña] campo
  - [Cancelar] -> P-04 Listado de trabajadores, en los dos modos, sin guardar
  - [Guardar] en los dos modos guarda y cierra el diálogo -> P-04 Listado de trabajadores
  - [Dar de baja] -> P-06 Dar de baja al trabajador

P-06 Dar de baja al trabajador
  - [Aceptar] -> P-04 Listado de trabajadores
  - [Cancelar] -> P-05 Detalle del trabajador
```

P-03 es el marco del panel: P-04 se abre en su zona central, con la cabecera y el menú lateral de P-03 siempre a
la vista (RUI-04). P-05 es un diálogo sobre P-04 (R-11), y P-06, el de confirmar la baja, otro sobre P-05 (R-15).

## Pantallas

```wireframe
P-01 Portada
fila: [titulo "Banco Mislata"] [enlace "Acceso de trabajadores" -> P-02]
fila: [texto "Qué ofrece el banco: cuentas sin comisiones, tarjetas y transferencias a otros bancos"]
fila: [boton "Hazte cliente"] [boton "Entrar"]
fila: [nota "mlt-mensajes"]
ui: RUI-01 · Por ahora, hasta que se haga su funcionalidad, «Hazte cliente» y «Entrar» se ven desactivados y no hacen nada
```

```wireframe
P-02 Entrar al panel
datos: Sesion
fila: [titulo "Entrar al panel"]
fila: [campo "Email"]
fila: [campo "Contraseña"]
fila: [boton "Cancelar" -> P-01] [boton "Entrar" lanza=Sesion.Crear -> P-03]
fila: [nota "mlt-mensajes"]
ui: RUI-02 · Si no puede entrar, los mensajes salen en mlt-mensajes (R-09) y el email escrito se conserva
```

```wireframe
P-03 Panel
datos: Sesion
accion: Sesion.Leer · al cargar P-03 o cualquier pantalla de su zona central
fila: [menu "Clientes" "Bloqueados" "Límites" "Bancos" "Trabajadores" "Mis datos" "Salir" alto=7] | [titulo "Panel de Banco Mislata"] [texto "Administrador"]
fila: [texto "Zona central: «Elige una opción del menú para empezar.» o la pantalla de la opción elegida"]
fila: [nota "mlt-mensajes"]
accion: Sesion.Borrar · al pulsar «Salir» del menú
ui: RUI-08 · Arriba a la derecha sale el nombre del trabajador conectado; sin nadie conectado, cualquier pantalla del panel lleva a «Entrar al panel»
ui: RUI-03 · En el menú lateral solo están activas «Trabajadores» y «Salir»; las demás se ven en gris y no hacen nada
ui: RUI-04 · P-03 es el marco del panel: la cabecera y el menú lateral se quedan fijos y la pantalla de la opción elegida (P-04) se abre en la zona central, en lugar de la bienvenida; el menú marca la opción en la que se está
```

```wireframe
P-04 Listado de trabajadores
datos: Trabajador
accion: Trabajador.Leer · al cargar
fila: [titulo "Trabajadores"] [boton "Nuevo trabajador" -> P-05]
fila: [tabla "Nombre" "Apellidos" "DNI" "Email" "Fecha de alta" alto=4 -> P-05]
fila: [nota "mlt-mensajes"]
ui: RUI-05 · El listado se ordena por apellidos y, con los mismos apellidos, por nombre. No tiene buscador ni paginación
```

```wireframe
P-05 Detalle del trabajador
datos: Trabajador
dialogo: Detalle del trabajador
accion: Trabajador.Leer · al cargar en modo edit
accion: Trabajador.Crear · al pulsar «Guardar» en modo new
accion: Trabajador.Modificar · al pulsar «Guardar» en modo edit
fila: [titulo "Nuevo trabajador" "Editar trabajador"]
fila: [dato "Fecha de alta" "15/09/2026"]
fila: [campo "Nombre"] | [campo "Apellidos"]
fila: [campo "DNI"]
fila: [campo "Email"]
fila: [campo "Contraseña"]
fila: [nota "Déjala vacía para no cambiarla"]
fila: [boton "Cancelar" -> P-04] [boton "Guardar"] [boton "Dar de baja" -> P-06]
fila: [nota "mlt-mensajes"]
ui: RUI-11 · La fecha de alta y la nota de la contraseña solo salen en modo edit
ui: RUI-12 · El campo «Contraseña» sale siempre vacío, también en modo edit (RES-08)
```

```wireframe
P-06 Dar de baja al trabajador
datos: Trabajador
dialogo: ¿Dar de baja a Carmen Soler?
fila: [texto "Se borrará el trabajador. Esto no se puede deshacer."]
fila: [boton "Cancelar" -> P-05] [boton "Aceptar" lanza=Trabajador.Borrar -> P-04]
```

```diagrama
Acceso
P-01, P-02, P-03
```

```diagrama
Trabajadores
P-03, P-04, P-05, P-06
```

## Supuestos

Ninguno.

## Preguntas abiertas

Ninguna.

## Decisiones

- Solo entran la portada, la entrada al panel, la pantalla principal del panel con el menú lateral y el CRUD de trabajadores (lo pidió el usuario).
- La entrada al panel comprueba el email y la contraseña, con un mensaje para cada fallo («No hay ningún trabajador con ese email», «La contraseña no es correcta»); sin bloqueo por intentos fallidos. El trabajador conectado sale arriba (cambio pedido desde la revisión, para poder aplicar la regla siguiente).
- Nadie se da de baja a sí mismo: el botón «Dar de baja» está también en su propio detalle y, al confirmar, se cierra la confirmación y sale «No puedes darte de baja a ti mismo» en los mensajes de su detalle.
- En el menú lateral, las opciones que no se hacen se ven desactivadas; la pantalla principal del panel es una bienvenida breve, no el listado de clientes de la wiki.
- «Salir» funciona y vuelve a la portada; «Hazte cliente» y «Entrar» de la portada, desactivados.
- CRUD completo: cualquier trabajador modifica el nombre, los apellidos, el DNI, el email y la contraseña de cualquiera, en un detalle editable (se aparta de la wiki, donde solo se cambian los propios en «Mis datos»).
- La contraseña se escribe en el alta y, al modificar, es opcional: vacía no cambia.
- El trabajador lleva además apellidos y DNI, editables y en el listado (petición desde la revisión).
- El DNI es requerido, único y con la letra que le corresponde; los apellidos, requeridos.
- Validaciones: nombre y email requeridos, email con formato de email y único, contraseña de al menos 8 caracteres.
- La baja pide confirmación y borra el trabajador.
- La aplicación arranca con un solo trabajador, el inicial: nombre «Administrador», apellidos «Banco Mislata», DNI 12345678Z (cumple RES-04), email admin@bancomislata.es, contraseña admin1234 y la fecha de alta del día en que se instala; así cumple las validaciones.
- La especificación se guarda en `agents_plans/` de la raíz del repositorio.
- Todos los mensajes al usuario salen en el componente común `mlt-mensajes` (ver `comun/front/arquitectura.md` de la wiki), uno por pantalla o diálogo, preferiblemente abajo junto a sus botones, y no junto a cada campo. La pantalla guarda en su señal `mensajes` una lista con el formato de `messages` de la API: la rellena la API con su respuesta o Angular con las validaciones que comprueba antes de llamarla (petición desde la revisión).
- El alta y el detalle del trabajador son un solo diálogo (P-05) sobre el listado, con dos modos, «new» y «edit», y un solo botón «Guardar» que en los dos modos guarda, cierra el diálogo y vuelve al listado (petición desde la revisión).
- Entrar y salir no son operaciones del trabajador sino de la entidad Sesion, que no se guarda en la base de datos: se crea al entrar, se lee al cargar cualquier pantalla del panel y se borra al salir. Es una cookie con un token JWT firmado con una clave del servidor, que lleva el id y el tipo (TRABAJADOR o CLIENTE) del usuario conectado (petición desde la revisión).
- La letra del DNI (RES-04) no se programa desde cero: se copia `DniUtil` de secretaria-virtual (`educaflow/secretaria-virtual`, `com.educaflow.base.util.DniUtil`), guardado en `spec/DniUtil.java`, cambiándole solo el paquete, y se usa su `isValid` (petición desde la revisión).

## Documentación

La wiki del banco no tiene páginas de negocio (`dominio/`) ni modelo de datos: se crean al aplicarla, en
`agents_wiki/banco/`, con lo que dice esta especificación, y se enlazan en `index.md`:

- `dominio/glosario.md`: trabajador, panel y dar de baja (borra el trabajador).
- `dominio/usuarios.md`: el trabajador, con nombre, apellidos, DNI, email, contraseña y fecha de alta; cualquier trabajador gestiona a cualquiera; nadie se da de baja a sí mismo; el inicial es admin@bancomislata.es / admin1234.
- `dominio/pantallas/TEMA.md`: portada, entrar al panel (un mensaje por campo), pantalla principal con el menú lateral (solo Trabajadores y Salir activas) y el CRUD de trabajadores (listado, una pantalla de detalle en modo new o edit, y baja con confirmación).
- `back/seguridad.md`: la sesión es una cookie con un token JWT firmado con una clave del servidor, con el id y el tipo (TRABAJADOR o CLIENTE) del usuario; no caduca; no se guarda en la base de datos.
- `back/modelo-de-datos.md`: la tabla Trabajador (id, nombre, apellidos, dni, email, contrasena, fechaAlta), sin baja lógica: la baja borra la fila.

## Dudas pendientes

Ninguna.

## Descartado

- Entrada al panel sin comprobar el email ni la contraseña: no permite saber quién está conectado ni impedir que alguien se dé de baja a sí mismo.
- Mensaje genérico «Email o contraseña incorrectos»: se prefirió un mensaje para cada fallo.
- Quitar «Dar de baja» del propio detalle: se prefirió el botón con el error en su detalle.
- Pantalla principal del panel = listado de trabajadores: se prefirió una bienvenida propia.
- Opciones del menú con un aviso «En construcción»: se prefirió desactivarlas.
- Detalle de solo consulta y una pantalla de edición aparte: una pantalla de más; el detalle es editable.
- Baja lógica (marcar como dado de baja): la wiki no tiene ese campo; se borra.
- Trabajador inicial admin / admin, como la wiki: no cumple el formato de email ni el mínimo de 8 caracteres.
- Datos iniciales con Luis Martínez y Carmen Soler: arranca solo con el Administrador.

## Fuera de alcance

- Las opciones Clientes, Bloqueados, Límites, Bancos y Mis datos del panel (R-10).
- La banca online del cliente: «Hazte cliente» y «Entrar» de la portada.
- La entidad Banco y el banco al que pertenece cada trabajador.
- Integraciones (VISA, otros bancos, RabbitMQ).
