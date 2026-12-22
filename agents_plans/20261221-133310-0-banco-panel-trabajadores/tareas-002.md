---
description: Fase 2 - back del panel - módulo trabajador (tabla, trabajador inicial y CRUD con sus validaciones y reglas), módulo sesion (JWT en cookie y filtro que protege /api), tests y smoke test test-online-fast.
---

# Fase 2 · Back del panel

Deja la API del banco entera: se entra con `admin@bancomislata.es` / `admin1234`, se listan, crean, modifican y
borran trabajadores con todas las validaciones y reglas de la [spec](spec.md), y se sale; todo `/api` salvo
entrar y salir exige sesión. Probado con tests unitarios y con `curl` contra la app arrancada.

Antes de cada tarea, leer la [Intención y las Decisiones de tareas.md](tareas.md), la [spec](spec.md) (entidades
Trabajador y Sesion, con sus acciones, VAL-xx, RN-xx, RES-xx y CC-xx) y `agents_wiki/comun/back/arquitectura.md`
y `comun/api.md` (con el skill `k-wiki`). Lo que la wiki no diga o diga mal se resuelve con sentido común y **se
apunta en [tareas/registro.md](tareas/registro.md)**. Los textos de los mensajes son **exactamente** los de la
spec.

- [✅] **Módulo `trabajador`: base de datos, dominio y persistencia.** En `com.fpmislata.banco.trabajador`, con
      la estructura de paquetes y nombres de la arquitectura común:
  - Migraciones de Flyway: `V1__trabajador.sql` (tabla `trabajador`: `id` autoincremental, `nombre`,
    `apellidos` y `email` `VARCHAR(100) NOT NULL`, `dni` `VARCHAR(9) NOT NULL`, `contrasena` `VARCHAR(100) NOT
    NULL` con el hash BCrypt, `fecha_alta` `DATE NOT NULL`, índices únicos en `email` y en `dni`) y
    `V2__trabajador_inicial.sql` (Administrador, Banco Mislata, `12345678Z`, `admin@bancomislata.es`, el hash
    BCrypt de `admin1234` generado de verdad con `BCryptPasswordEncoder` —por ejemplo con un test temporal o
    `jshell`— y `CURRENT_DATE`).
  - `internal.domain.model.Trabajador` (id, nombre, apellidos, dni, email, contrasena —el hash—, fechaAlta).
  - `internal.domain.repository.TrabajadorRepository` (listar ordenado por apellidos y nombre —RUI-05—, buscar
    por id, por email y por DNI, crear, modificar, borrar) y su implementación en
    `internal.persistence.repository`, que usa `internal.persistence.dao.TrabajadorDao` /
    `dao.impl.TrabajadorDaoImpl` con `JdbcClient` y `TrabajadorEntity` (`record`) con
    `internal.persistence.mapper.TrabajadorEntityMapper`.
  - `internal.domain.service.TrabajadorService` y `impl.TrabajadorServiceImpl` con las reglas de la spec:
    crear (RES-01/VAL-04, RES-03/VAL-16, RES-04/VAL-15 con el patrón `^\d{8}[A-Z]$` **y**
    `DniUtil.isValid`, CC-02 fecha de alta de hoy, contraseña cifrada con BCrypt), leer uno (`NotFoundException`
    si no existe), listar, modificar (VAL-10 y VAL-20 permitiendo el email y el DNI propios, VAL-19, RN-02
    contraseña vacía o nula conserva la anterior, RN-03 la fecha de alta no cambia), borrar (VAL-12: si el id es
    el del trabajador conectado, `BusinessRuleException` «No puedes borrarte a ti mismo»; RN-04) y
    comprobar credenciales (VAL-23 «No hay ningún trabajador con ese email» en `email`, VAL-24 «La contraseña no
    es correcta» en `contrasena`). Errores de negocio con `BusinessRuleException` y un `ResultMessage` con
    `field` y un `code` en mayúsculas (`EMAIL_DUPLICADO`, `DNI_DUPLICADO`, `DNI_INVALIDO`, `BORRADO_PROPIO`,
    `EMAIL_NO_EXISTE`, `CONTRASENA_INCORRECTA`). El cifrado BCrypt, en una clase pequeña de `shared.util`
    (el dominio solo importa `shared.util` y `shared.exception`).
  - Tests unitarios del servicio (con Mockito o un repositorio falso en memoria): cada VAL, RN y RES de la spec
    con los ejemplos de la spec (34567890V válido, 34567890A y 3456789V no; email y DNI duplicados en alta y en
    modificación; guardar sin cambiar el propio email/DNI; contraseña vacía al modificar; borrado propio).
  - **Hecho cuando**: `mvn -q test` en `banco/back` pasa (también los tests de arquitectura) y, con la base de
    datos arrancada (`just start`), el back arranca sin errores de Flyway y la tabla tiene al Administrador
    (`mariadb -h127.0.0.1 -P3307 -ubanco -pbanco banco -e 'select * from trabajador'`).

- [✅] **Módulo `trabajador`: caso de uso, API HTTP y API pública.**
  - `internal.usecase.TrabajadorUseCase` con `@Transactional` en cada método (listar, leer, crear, modificar,
    borrar recibiendo el id del trabajador conectado).
  - API first: `internal.controller.TrabajadorHttpApi` (rutas y anotaciones de OpenAPI) y `TrabajadorController`
    que la implementa, con las operaciones de `comun/api.md#operaciones-de-un-crud`: `GET /api/Trabajador`,
    `GET /api/Trabajador/{id}`, `POST /api/Trabajador`, `PUT /api/Trabajador/{id}`, `DELETE
    /api/Trabajador/{id}`, todas con `ApiResponse`.
  - DTO en `internal.controller.dto`: `TrabajadorResponse` (id, nombre, apellidos, dni, email, fechaAlta;
    **nunca la contraseña**, RES-08), `TrabajadorAltaRequest` (nombre, apellidos, dni, email, contrasena) y
    `TrabajadorModificacionRequest` (lo mismo, contrasena opcional). Bean Validation con los textos de la spec:
    `@NotBlank` «Escribe el nombre», «Escribe los apellidos», «Escribe el DNI», «Escribe el email», «Escribe la
    contraseña» (solo en el alta); `@Email` «El email no es válido»; contraseña de al menos 8 caracteres «La
    contraseña debe tener al menos 8 caracteres» (en la modificación, vacía permitida: por ejemplo
    `@Pattern(regexp = "^(|.{8,})$")`); `@Size(max = 100)` / `max = 9` donde toque. El back ignora `id` y
    `fechaAlta` del cuerpo. Mapper estático en `internal.controller.mapper`.
  - El id del trabajador conectado para `DELETE` lo pone el filtro de sesión (tarea siguiente) en un atributo de
    la petición; aquí el controller lo lee de ese atributo (definir ya en `shared.security` el `record`
    `SesionActual(TipoUsuario tipoUsuario, long idUsuario)`, el `enum TipoUsuario { TRABAJADOR, CLIENTE }` y la
    constante con el nombre del atributo).
  - API pública: `TrabajadorModule` y `dto.TrabajadorResumen` (id, nombre, apellidos, email), con
    `comprobarCredenciales(email, contrasena)` → `TrabajadorResumen` (o `BusinessRuleException` de VAL-23 /
    VAL-24) y `leer(id)` → `Optional<TrabajadorResumen>`; implementada por `internal.application.
    TrabajadorModuleImpl`. Además, `internal.application` implementa la interfaz `shared.security.
    ComprobadorUsuario` (`boolean existe(TipoUsuario tipo, long id)`; para `CLIENTE` devuelve `false`).
  - Tests: `@WebMvcTest` del controller con el caso de uso simulado (rutas, verbos, envoltorio, la contraseña no
    sale, `400` con los mensajes de la spec al mandar todo vacío —ESC-11—, email mal escrito —ESC-09—,
    contraseña corta —ESC-10—, `422` que llega del caso de uso). Los tests de arquitectura siguen pasando.
  - **Hecho cuando**: `mvn -q test` en `banco/back` pasa.

- [✅] **Módulo `sesion` y protección de `/api`.**
  - `shared.security`: `JwtService` (firma HS256 con `banco.jwt.clave`, claims `idUsuario` y `tipoUsuario`,
    **sin `exp`** —RES-07—; comprobar devuelve la `SesionActual` o vacío si la firma no vale o el token está
    modificado —RES-05—), y las clases de la tarea anterior.
  - `shared.filter.SesionFilter` (`OncePerRequestFilter`): en las rutas `/api/**` salvo `POST /api/Sesion`,
    `DELETE /api/Sesion` y la documentación de OpenAPI (`/v3/api-docs/**`, `/swagger-ui/**`), lee la cookie
    `sesion`, comprueba el JWT, que el tipo es `TRABAJADOR` y que el trabajador existe con
    `ComprobadorUsuario` (RN-08, RN-09, RES-06); si no, responde `401` con el envoltorio y el mensaje global
    `NO_AUTENTICADO` «Hay que identificarse» (`Content-Type: application/json`); si sí, pone la
    `SesionActual` en el atributo de la petición.
  - Módulo `com.fpmislata.banco.sesion`: `SesionHttpApi` / `SesionController` y `SesionUseCase` (que llama a
    `TrabajadorModule`): `POST /api/Sesion` con `{ email, contrasena }` (Bean Validation: «Escribe el email»,
    «Escribe la contraseña» —VAL-21, VAL-22—; VAL-23 y VAL-24 como `422` por campo) que pone la cookie `sesion`
    (`HttpOnly`, `SameSite=Strict`, `Path=/`, sin `Max-Age`) y devuelve en `data` `SesionResponse`
    (`tipoUsuario`, `idUsuario`, `nombre`, `apellidos`); `GET /api/Sesion` que devuelve lo mismo del trabajador
    conectado; `DELETE /api/Sesion` que borra la cookie (`Max-Age=0`) y devuelve `data: null` (RN-06).
  - Tests: `JwtService` (firma y comprobación, token modificado rechazado, sin `exp`), el filtro (sin cookie →
    `401` con envoltorio; cookie válida de un trabajador que no existe → `401`; cookie válida → pasa; rutas
    públicas pasan) y el controller de sesión (cookie puesta con sus atributos, cookie borrada al salir, `422`
    por campo).
  - **Hecho cuando**: `mvn -q test` en `banco/back` pasa, incluidos los tests de arquitectura (Spring Modulith:
    `sesion` solo usa `TrabajadorModule` y `trabajador.dto`, y `shared` no importa ningún módulo).

- [✅] **Smoke test `test-online-fast` y prueba de la API con `curl`.** Implementar la receta
      `test-online-fast` del `justfile` (`scripts/test-online-fast.sh`, skill `k-just`: empieza con
      `exigir_app_arrancada`, nunca arranca la app) con `curl` contra el back: entrar con
      `admin@bancomislata.es` / `admin1234` guardando la cookie, `GET /api/Sesion` → `200` con nombre
      «Administrador», `GET /api/Trabajador` → `200` con el Administrador y sin campo `contrasena`, `GET
      /api/Trabajador` sin cookie → `401`, salir. Sale con distinto de 0 si algo no cuadra.
  - Después, con `just start`, probar a mano con `curl` el CRUD completo contra la base de datos real (los
    escenarios ESC-07, ESC-08, ESC-11, ESC-13, ESC-14, ESC-15, ESC-18, ESC-20, ESC-22, ESC-23, ESC-24, ESC-25 y
    ESC-02, ESC-26 a nivel de API: estado y `messages` esperados) y arreglar lo que falle (el SQL de los DAO no
    tiene tests unitarios: aquí es donde se prueba). Dejar la base de datos solo con el Administrador al
    acabar. Apuntar en el registro cada error encontrado y su causa.
  - **Hecho cuando**: con la app arrancada, `just test-online-fast` sale con 0, y todas las pruebas con `curl`
    dan lo que dice la spec.

- [✅] **Comprobar la fase.** Desde la raíz: `just build`, `just test-offline-fast`, `just start`,
      `just test-online-fast`, `curl http://localhost:8180/v3/api-docs` lista `/api/Trabajador` y
      `/api/Sesion`, `just stop`. Todo en verde; si no, arreglarlo y apuntarlo en el registro.

- [✅] **Actualizar la wiki de la fase**, con el skill `k-wiki` y a partir del código real:
      `banco/back/modelo-de-datos.md` (nueva: tabla `trabajador`, sin borrado lógico, índices únicos, trabajador
      inicial por migración), `banco/back/seguridad.md` (cómo es de verdad la sesión: cookie `sesion`, JWT HS256
      sin `exp`, `banco.jwt.clave`, filtro, rutas públicas, BCrypt, `ComprobadorUsuario`),
      `banco/comun/api.md` (rutas de `Trabajador` y `Sesion` con sus cuerpos, respuestas y `code` de error),
      `banco/back/ADR.md` (ADR de la sesión en cookie y `GET /api/Sesion`), `banco/comun/ADR.md` (ADR: errores
      al entrar con un mensaje por campo), `banco/back/glosario.md` si aparecen palabras propias, y las
      correcciones a `comun/back/arquitectura.md` y `comun/api.md` que salgan del registro (por ejemplo, que el
      `message` de Bean Validation es el de la anotación). Enlazar lo nuevo en `banco/index.md`.
