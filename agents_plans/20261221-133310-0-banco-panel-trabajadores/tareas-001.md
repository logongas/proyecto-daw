---
description: Fase 1 - esqueleto del back (Spring Boot con shared y tests de arquitectura), del front (Angular con Material, util, api y los componentes mlt-* de shared/ui), MariaDB en Docker y justfile.
---

# Fase 1 · Esqueleto

Deja un back Spring Boot y un front Angular que compilan, pasan sus tests y arrancan con `just start` contra
una MariaDB en Docker, con todo lo común que necesitará el CRUD (envoltorio de la API, excepciones, componentes
`mlt-*`), pero todavía sin ninguna funcionalidad: el navegador enseña una portada vacía.

Antes de cada tarea, leer la [Intención y las Decisiones de tareas.md](tareas.md) y las páginas de la wiki que
cita (con el skill `k-wiki`). Si algo de la wiki no funciona tal cual o falta, se resuelve con sentido común y
**se apunta en [tareas/registro.md](tareas/registro.md)** con el formato de tareas.md.

- [✅] **Crear el back en `banco/back` con el módulo `shared`.** Proyecto Maven (`com.fpmislata:banco`,
      paquete raíz `com.fpmislata.banco`, clase `BancoApplication`), última Spring Boot 4.x estable, Java 21.
      Leer antes `agents_wiki/comun/back/arquitectura.md`, `comun/back/ADR.md`, `comun/api.md` y
      `comun/ADR.md`, y el skill `java-spring-framework`.
  - Dependencias: `spring-boot-starter-web` (o `webmvc`, la que corresponda en Boot 4),
    `spring-boot-starter-validation`, `spring-boot-starter-jdbc`, `flyway-core` y `flyway-mysql` (el que pida
    Flyway para MariaDB), driver `mariadb-java-client`, `spring-security-crypto`, `jjwt` (api, impl, jackson),
    `springdoc-openapi-starter-webmvc-ui` compatible con Boot 4, Spring Modulith (`spring-modulith-starter-core`
    y `spring-modulith-starter-test` para test), ArchUnit (`archunit-junit5`), `spring-boot-starter-test`.
    Si una versión no casa con Boot 4, se elige la que compile y se apunta en el registro.
  - `shared` con su `package-info.java` (`@ApplicationModule(type = Type.OPEN)`) y, como dice la arquitectura
    común: `shared.util` (`ApiResponse<T>(T data, List<ResultMessage> messages)` que escribe siempre `data`
    aunque sea `null`; `ResultMessage` con `@JsonInclude(NON_NULL)`; `Severity`; `Resultado<T>`), y
    `shared.exception` (`InvalidRequestException`, `NotFoundException`, `BusinessRuleException`, todas
    `RuntimeException` con una lista de `ResultMessage`, y `GlobalExceptionHandler` que extiende
    `ResponseEntityExceptionHandler` y responde los estados y `code` de `comun/api.md#errores`; en los fallos de
    Bean Validation el `message` es **el de la anotación**, para que el back devuelva los textos de la spec).
  - Copiar [spec/DniUtil.java](spec/DniUtil.java) a `shared.util.DniUtil` cambiando solo el paquete, con un
    test (`34567890V` y `12345678Z` válidos; `34567890A` y `3456789V` no).
  - `application.properties`: datasource MariaDB `jdbc:mariadb://localhost:${DB_PORT:3306}/banco`, usuario y
    contraseña `banco`/`banco` (sobrescribibles con `SPRING_DATASOURCE_*`), `server.port=${BACK_PORT:8080}`,
    Flyway activado, `banco.jwt.clave` con un valor de desarrollo de al menos 32 caracteres
    (`${BANCO_JWT_CLAVE:...}`). Una migración inicial `V1__inicial.sql` no hace falta todavía: Flyway arranca
    sin migraciones.
  - Tests de arquitectura en `src/test`: `ApplicationModules.of(BancoApplication.class).verify()` y ArchUnit
    con la tabla «Quién importa de quién» de la arquitectura común (que pasen aunque aún no haya módulos de
    negocio). Un test del `GlobalExceptionHandler` (un controller de prueba en el test que lanza cada
    excepción y comprueba estado y envoltorio).
  - `.gitignore` de la raíz: añadir `target/`, `node_modules/`, `.run/`, `.env` y lo que genere Angular
    (`.angular/`, `dist/`).
  - **Hecho cuando**: `cd banco/back && mvn -q package` termina bien con todos los tests (la base de datos no
    hace falta para los tests: los que arrancan contexto completo no se escriben todavía o se excluyen del
    datasource).

- [✅] **Crear el front en `banco/front` con `util/`, `api/api.ts` y la estructura de la wiki.** Leer antes
      `agents_wiki/comun/front/arquitectura.md`, el tema `comun/front/crud/TEMA.md` y su ejemplo
      (`examples/producto/`, sobre todo los `import` de cada fichero, que fijan las rutas de los componentes),
      y los skills `angular-developer` y `angular-material-developer`.
  - `ng new` con Angular 22 (standalone, SCSS, sin SSR, prefijo `mlt`, Vitest como test runner), y
    `ng add @angular/material`. Componente raíz `mlt-app` con solo `<router-outlet />`; `app.config.ts` con
    router, `provideHttpClient(withInterceptors([...]))` (el interceptor se añadirá en la fase 3), locale
    `es-ES` registrado y moneda `EUR`.
  - `proxy.conf.mjs` que manda `/api` a `http://localhost:${process.env.BACK_PORT ?? 8080}`, usado por
    `ng serve` (en `angular.json` o por línea de órdenes desde el `justfile`).
  - `src/styles/` con la estructura de capas de la wiki (`s01_utilities` … `s06_global`) pero mínima: el tema de
    Material y poco más. Clases `l-flex` en `s05_layouts`.
  - `util/`: `result-message.ts` (`ResultMessage`), `api-response.ts` (`ApiResponse<T>`) y `formulario.ts`
    (copiado del ejemplo del tema CRUD). `api/api.ts` con `API_BASE_URL`, `apiUrl()` y `mensajesError()` como
    dice la arquitectura (si `error.error` no trae el envoltorio —por ejemplo el back está parado—,
    `mensajesError()` devuelve un `ResultMessage` global de error genérico).
  - Rutas: por ahora solo `''` → una página de portada provisional y `'**'` → `''`.
  - Tests: `api.spec.ts` (`apiUrl` y `mensajesError` con y sin envoltorio) y `formulario.spec.ts`.
  - **Hecho cuando**: `cd banco/front && npx ng build` y `npx ng test --watch=false` terminan bien.

- [✅] **Crear los componentes comunes de `shared/ui` que usan el ejemplo y las plantillas del CRUD.** Con los
      nombres de clase, selectores, rutas de fichero, entradas y salidas que usan los ficheros de
      `agents_wiki/comun/front/crud/examples/producto/` (es lo que el CRUD importará) y el comportamiento que
      describe `comun/front/arquitectura.md#shared` y `#mlt-mensajes`. Todos `standalone`, `OnPush` y con
      señales (`input()`, `output()`):
  - `shared/ui/componentes/mensajes/` (`Mensajes`, `mlt-mensajes`): exactamente lo de la sección
    `mlt-mensajes` (secciones por `severity`, `label` en negrita, traza plegable, cerrar, `role`).
  - `shared/ui/layout/pagina/` (`Pagina`, `mlt-pagina`), `shared/ui/componentes/titulo/` (`Titulo`,
    `mlt-titulo`, con `titulo`, `icono`, `descripcion` y el atributo `tamanyo-xl`), `texto/`
    (`mlt-texto`).
  - `shared/ui/componentes/tabla/` (`Tabla` `mlt-tabla` y `Columna` `mlt-columna`): `mat-card` + `mat-table`;
    recibe las filas (decidir cómo: entrada `datos` o la `data` que le pasa `mlt-recurso`; que el uso del
    ejemplo `<mlt-recurso [recurso]><mlt-tabla pulsable (filaPulsada)>` funcione), atributo `pulsable` (fila
    con cursor, accesible con teclado) y salida `filaPulsada` con la fila. `mlt-columna` con `campo`,
    `titulo`, `destacada`, `numerico` y **`fecha`** (formatea `yyyy-MM-dd` como `dd/MM/yyyy`), que la spec
    necesita para la fecha de alta.
  - `shared/ui/componentes/cargando/` (`mlt-cargando`) y `recurso/` (`Recurso`, `mlt-recurso`): recibe un
    `httpResource` de `ApiResponse`, enseña la barra mientras carga, los `messages` (y los errores con
    `mensajesError`) en un `mlt-mensajes`, y el contenido al terminar.
  - `shared/ui/componentes/campo-edicion/` (`CampoEdicion`, `mlt-campo-edicion`): `mat-form-field` +
    `matInput`, implementa `FormValueControl<string>` de Signal Forms (se enlaza con `[formField]`), con
    `etiqueta`, `tipo` (`text`, `email`, `password`; con `password`, botón para ver la contraseña) y sin
    enseñar errores junto al campo. Un `<input>` con su `<mat-label>`, para que tenga nombre accesible.
  - `shared/ui/componentes/campo-lectura/` (`CampoLectura`, `mlt-campo-lectura`, `etiqueta` y `valor`;
    si el valor es una fecha `yyyy-MM-dd`, la enseña `dd/MM/yyyy`).
  - `shared/ui/componentes/dialogo/` (`Dialogo`, `mlt-dialogo`, con `titulo` y la × de cerrar con
    `mat-dialog-close`; exporta la interfaz `ConfiguracionDialogo { titulo; width?; maxWidth? }`).
  - La directiva `boton` (`button[boton]`) con su CSS BEM mínimo (no usa `matButton`), en
    `shared/ui/componentes/boton/`.
  - `shared/ui/dialogos/confirmacion/` copiado del ejemplo del tema CRUD (componente, `.html`, `.spec.ts` y
    `confirmacion-service.ts`).
  - Tests: `mensajes.spec.ts` (orden de secciones, `label`, un `string` suelto, lista vacía, cerrar),
    `tabla.spec.ts` (pinta columnas, fecha `dd/MM/yyyy`, `filaPulsada`), `campo-edicion.spec.ts` (enlace con
    `[formField]`) y el de confirmación del ejemplo.
  - Si el ejemplo del tema CRUD usa algo de estos componentes que no se puede hacer como está, se cambia el
    componente o se apunta la diferencia en el registro (no se toca la wiki ahora).
  - **Hecho cuando**: `npx ng build` y `npx ng test --watch=false` en `banco/front` terminan bien.

- [✅] **Crear el `justfile` y la base de datos.** Seguir el skill `k-just` («Crear el `justfile`»), copiando
      la plantilla de `~/.claude/skills/k-just/plantilla/` a la raíz del repositorio.
  - `scripts/lib/comun.sh`: `back_url` `http://localhost:${back_port}`, `front_url`
    `http://localhost:${front_port}`, `db_url` `jdbc:mariadb://localhost:${db_port}/banco`, usuario y
    contraseña `banco`. En el `justfile`, el puerto por defecto de la base de datos pasa a `3306`.
  - Crear `.env` en la raíz (no se commitea) con `BACK_PORT=8180`, `FRONT_PORT=4280` y `DB_PORT=3307`: los
    puertos por defecto están ocupados en esta máquina.
  - `build`: `mvn -q -DskipTests package` en `banco/back` y `npm ci` (si falta `node_modules`) + `npx ng build`
    en `banco/front`.
  - `start`: la base de datos en un contenedor Docker `proyecto-daw-banco-db` (`mariadb:11`, puerto
    `${db_port}:3306`, base `banco`, usuario `banco`/`banco`; si el contenedor existe se arranca con
    `docker start`, si no se crea con `docker run`, para que los datos se conserven entre arranques) y se espera
    a que acepte conexiones; el back con `mvn spring-boot:run` (o el jar de `build`) en segundo plano con
    `BACK_PORT` y `DB_PORT` en el entorno, log en `.run/back.log` y pid en `.run/`; el front con
    `npx ng serve --port ${front_port} --proxy-config proxy.conf.mjs` en segundo plano con `BACK_PORT` en el
    entorno, log en `.run/front.log`. Vuelve cuando los tres responden (con un tiempo máximo y error si no).
    Si ya están arrancados, no hace nada.
  - `stop`: para el front y el back por su pid (y sus hijos) y `docker stop` del contenedor (sin borrarlo).
  - `info`: el JSON del contrato con `running` de cada servicio.
  - `test-offline-fast`: `mvn -q test` en `banco/back` y `npx ng test --watch=false` en `banco/front`; falla si
    falla cualquiera.
  - El resto de recetas de test se quedan `sin_implementar` (`test-online-fast` se hace en la fase 2).
  - **Hecho cuando**: `just build`, `just start`, `just info` (los tres `running: true`), `curl` a
    `http://localhost:4280/` devuelve el HTML de Angular, `just test-offline-fast` y `just stop` (y `just info`
    con los tres `false`) funcionan.

- [✅] **Comprobar la fase.** Desde la raíz: `just build`, `just test-offline-fast`, `just start`,
      `just info` (todo `running`), abrir `http://localhost:4280/` con `playwright-cli` y comprobar que sale la
      portada provisional sin errores en la consola, `curl http://localhost:8180/v3/api-docs` responde (OpenAPI),
      y `just stop`. Si algo falla, arreglarlo (en el código, nunca cambiando el contrato del `justfile`) y
      apuntarlo en el registro.

- [✅] **Actualizar la wiki de la fase**, con el skill `k-wiki` y a partir del código real:
      `banco/comun/compilar-y-arrancar.md` (carpetas `banco/back` y `banco/front`, recetas de `just`, puertos y
      `.env`, MariaDB en Docker, propiedades `banco.jwt.clave` y datasource; quitar «todavía no hay código»),
      `banco/back/arquitectura.md` y `banco/front/arquitectura.md` (lo propio del banco: paquete raíz,
      versiones, `JdbcClient`, componentes de `shared/ui` que existen), `banco/comun/ADR.md` (ADR nuevo: cada
      aplicación en su carpeta y el `justfile` en la raíz) y, si el registro lo pide, las correcciones a
      `comun/back/arquitectura.md` y `comun/front/arquitectura.md` (lo que se descubrió que estaba mal o
      faltaba en ellas). Actualizar `banco/index.md` si cambia alguna `description`. No tocar todavía el tema
      `comun/front/crud/`.
