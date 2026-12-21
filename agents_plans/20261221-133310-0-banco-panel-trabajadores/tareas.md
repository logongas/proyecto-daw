---
description: Lista de tareas, en cuatro fases, para construir desde cero el primer prototipo del banco (esqueleto Spring Boot + Angular + MariaDB + justfile, sesión con JWT en cookie y CRUD de trabajadores), probarlo de verdad con playwright-cli y llevar a la wiki cómo se hace un CRUD.
sources:
  - resource: /agents_plans/20261221-133310-0-banco-panel-trabajadores/spec.md
  - resource: /agents_plans/20261221-172622-0-crud-angular/diseno.md
---

# Tareas · Banco Mislata, panel y trabajadores

Implementar la especificación [spec.md](spec.md) (portada, entrar al panel, panel con menú lateral y CRUD de
trabajadores) partiendo de un repositorio sin código, probar la aplicación arrancada de verdad y dejar en la
wiki cómo se hace un CRUD, corregido con lo aprendido.

## Intención

La de [spec.md](spec.md), más la propia de esta fase: **es una prueba de concepto** para saber si con la wiki
actual (arquitectura común del back y del front, tema `comun/front/crud` con sus plantillas y su ejemplo) un
agente puede levantar un primer prototipo del banco. Es **el primer CRUD de la aplicación** y no hay nada de
código: ni proyecto Angular, ni Spring Boot, ni base de datos, ni `justfile`. La wiki describe un código que
todavía no existe, así que es seguro que tiene errores y huecos.

Por eso el plan no solo construye: **apunta todo lo que la wiki decía mal o no decía** (en el registro, ver
abajo), **prueba la app arrancada** recorriendo los escenarios de la especificación con `playwright-cli` y
arreglando lo que falle, y **acaba reescribiendo la wiki** (sobre todo `comun/front/crud/` y las páginas del
back) para que el siguiente CRUD salga bien a la primera. Al acabar tiene que quedar:

- Una app que arranca con `just start` y en la que se entra con `admin@bancomislata.es` / `admin1234`, se ven,
  crean, modifican y borran trabajadores, y se sale.
- `just build`, `just test-offline-fast` y `just test-online-fast` en verde.
- La wiki contando cómo se hace un CRUD de verdad (front y back), con los errores encontrados convertidos en
  reglas generales.

Ante una duda durante la aplicación, manda el sentido común a la luz de esta intención: es un prototipo, se
prefiere lo simple que funciona a lo completo; pero lo que pide la especificación (textos, mensajes,
validaciones, comportamiento de las pantallas) se cumple al pie de la letra.

## Contexto

- **Especificación**: [spec.md](spec.md) (requisitos R-01 a R-15, entidades Trabajador y Sesion, validaciones
  VAL-xx, reglas RN-xx, RES-xx, escenarios ESC-xx, pantallas P-01 a P-06 y RUI-xx) y su anexo
  [spec/DniUtil.java](spec/DniUtil.java), que se copia tal cual cambiando solo el paquete.
- **Wiki** (`agents_wiki/`, se lee con el skill `k-wiki`):
  - Común: `comun/api.md` (rutas `/api/<Clase>`, envoltorio `{ data, messages }`, verbos de un CRUD,
    errores), `comun/ADR.md`, `comun/back/arquitectura.md` y `comun/back/ADR.md` (monolito modular con Spring
    Modulith, capas `controller → usecase → domain ← persistence`, `shared`, `ApiResponse`, `ResultMessage`,
    `Resultado`, excepciones, `GlobalExceptionHandler`, transacción en el caso de uso, tests de arquitectura),
    `comun/front/arquitectura.md` (carpetas, `util/`, `api/`, `core/auth`, `shared/ui` con los `mlt-*`,
    `mlt-mensajes`, rutas) y el tema `comun/front/crud/` (`TEMA.md`, `ADR.md`, `templates/` y
    `examples/producto/`).
  - Banco: `banco/index.md`, `banco/comun/ADR.md` (ADR-02, el trabajador inicial), `banco/back/seguridad.md`;
    el resto de páginas del banco están «pendiente de documentar».
  - El diseño del que salió el tema CRUD: [/agents_plans/20261221-172622-0-crud-angular/diseno.md](/agents_plans/20261221-172622-0-crud-angular/diseno.md).
- **Requisitos no funcionales** (https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:requisitos-no-funcionales):
  Angular + Angular Material; Spring Boot con MariaDB y Flyway; arquitectura limpia; API first con OpenAPI;
  JWT; todo lo que se valida en el formulario se valida en el back; tests unitarios y de arquitectura en
  `mvn package`.
- **Herramientas de la máquina** (comprobado): Java 21 (Temurin), Maven, Node 24, Angular CLI 22.2.4, Docker,
  `just`, cliente `mariadb`. **Puertos ocupados** por otros proyectos: 8080, 4200, 3306 y 5432. Libres: 8180,
  4280 y 3307.
- **Skills** que usan las tareas: `k-wiki` (leer y escribir la wiki), `k-just` (el `justfile`, con su plantilla
  en `~/.claude/skills/k-just/plantilla/`), `angular-developer` y `angular-material-developer` (front),
  `java-spring-framework` (back) y `playwright-cli` (probar la app en el navegador).

### Registro de lo que la wiki decía mal o no decía

[tareas/registro.md](tareas/registro.md) es un anexo de trabajo que **escriben las propias tareas** al
aplicarse (lo crea la primera que lo necesite, con la cabecera YAML de un anexo). Toda tarea que, para que el
código funcione, tenga que apartarse de la wiki, completar algo que la wiki no dice o arreglar un error que la
wiki provocaría, **añade una entrada** al final:

```markdown
## <tarea> · <título corto>

- **Qué pasó**: el síntoma (error de compilación, de test, en el navegador...).
- **Causa**: qué decía (o no decía) la wiki, con la página.
- **Solución**: qué se hizo en el código.
- **Regla general**: cómo debería decirlo la wiki para que no vuelva a pasar.
```

Es la entrada de la última tarea (actualizar la wiki con cómo se hace un CRUD). No se borra al acabar: queda
como memoria de la prueba de concepto.

## Fases

1. [tareas-001.md](tareas-001.md) · **Esqueleto**: proyecto Spring Boot en `banco/back` con `shared`
   (envoltorio, mensajes, excepciones, `DniUtil`) y tests de arquitectura; proyecto Angular en `banco/front`
   con Material, `util/`, `api/api.ts` y todos los componentes `mlt-*` de `shared/ui`; MariaDB en Docker; y el
   `justfile` con `build`, `start`, `stop`, `info` y `test-offline-fast`. Deja la app arrancando con una
   portada vacía.
2. [tareas-002.md](tareas-002.md) · **Back del panel**: módulo `trabajador` (tabla, trabajador inicial, CRUD
   con todas sus validaciones y reglas) y módulo `sesion` (entrar, leer y salir con un JWT en una cookie, filtro
   que protege `/api`), con sus tests y el smoke test `test-online-fast`. Deja la API entera funcionando y
   probada con `curl`.
3. [tareas-003.md](tareas-003.md) · **Front del panel**: `api/` de trabajador y sesión, `core/auth`, portada,
   entrar al panel, marco del panel con cabecera y menú lateral, bienvenida y el CRUD de trabajadores generado
   con las plantillas de la wiki, con sus tests. Deja la app completa.
4. [tareas-004.md](tareas-004.md) · **Probar de verdad y llevarlo a la wiki**: recorrer con `playwright-cli`
   todos los escenarios de la especificación con la app arrancada, arreglar lo que falle, comprobar que todo
   sigue en verde y reescribir la wiki de un CRUD (front y back) con lo aprendido.

## Decisiones

Tomadas por el planificador sin preguntar, porque el usuario pidió expresamente que no se le preguntara nada y
que las dudas se resolvieran con sentido común (es una prueba de concepto):

- **Dónde va el código**: el repositorio es para todas las aplicaciones del proyecto, así que el banco va en
  `banco/back` (Maven) y `banco/front` (Angular). El `justfile` va en la raíz (el contrato de `k-just`) y, por
  ahora, solo maneja el banco. Cuando llegue otra aplicación se replanteará.
- **Versiones**: la última Spring Boot 4.x estable con **Java 21** (la que hay en la máquina; Boot 4 la
  admite), Spring Modulith 2.x, springdoc-openapi compatible con Boot 4, ArchUnit, MariaDB 11 en Docker y
  Angular 22 (CLI 22.2.4, que trae Vitest; Signal Forms es estable desde la 22, ADR-02 del tema CRUD).
- **Paquete raíz** `com.fpmislata.banco` (como dice la arquitectura común), con los módulos `shared`,
  `trabajador` y `sesion`.
- **Acceso a datos con `JdbcClient`** en `persistence.dao.impl`, con `*Entity` como `record` sin anotaciones
  de JPA: SQL explícito, sin JPA ni Hibernate, que para un prototipo es menos magia y menos errores. La
  arquitectura común lo permite («las de JPA, si se usa»).
- **Contraseñas con BCrypt** de `spring-security-crypto` (solo esa librería, **sin Spring Security**): no se
  guardan en claro y no hace falta configurar la cadena de seguridad. El JWT se firma con HS256 (`jjwt`) en
  `shared.security` y lo comprueba un filtro propio en `shared.filter`, como dice la arquitectura común.
- **Sesión** (entidad Sesion de la spec): cookie `sesion` `HttpOnly`, `SameSite=Strict`, `Path=/`, sin
  `Max-Age` ni `exp` (RES-07). Rutas: `POST /api/Sesion` (entrar, pública), `GET /api/Sesion` (quién está
  conectado: el front no puede leer una cookie `HttpOnly` y necesita el nombre para la cabecera) y
  `DELETE /api/Sesion` (salir, pública: borra la cookie aunque no haya sesión). Todas las demás rutas de
  `/api` exigen una sesión válida de tipo TRABAJADOR de un trabajador que existe (RES-05, RES-06, RN-09); si
  no, `401` `NO_AUTENTICADO` con el envoltorio. La clave del JWT es la propiedad `banco.jwt.clave`, con un
  valor de desarrollo en `application.properties` que se sobrescribe con la variable `BANCO_JWT_CLAVE`.
- **El filtro comprueba que el trabajador existe** (RES-06) sin que `shared` importe ningún módulo de negocio:
  `shared.security` define la interfaz `ComprobadorUsuario` (`boolean existe(TipoUsuario tipo, long id)`) y el
  módulo `trabajador` la implementa en su capa `application`.
- **El módulo `sesion` usa la API pública de `trabajador`** (`TrabajadorModule`) desde su caso de uso para
  comprobar las credenciales y leer el nombre: así el prototipo prueba también la comunicación entre módulos.
- **Errores al entrar**: `422` (`BusinessRuleException`) con un mensaje **por campo**, como pide la spec
  (VAL-23 `EMAIL_NO_EXISTE` en `email`, VAL-24 `CONTRASENA_INCORRECTA` en `contrasena`), no el mensaje global
  `CREDENCIALES_INCORRECTAS` de la wiki (ver Discrepancias).
- **Dónde se valida cada cosa en el back**: lo que es formato de la petición, en el DTO con Bean Validation y
  con el texto exacto de la spec en el `message` de cada anotación (el `GlobalExceptionHandler` usa ese
  `message`); el DNI (patrón `^\d{8}[A-Z]$` **y** `DniUtil.isValid`, RES-04) y la unicidad del email y del DNI
  (RES-01, RES-03), en el dominio, como `BusinessRuleException` `422` con `field`. Además, índices únicos en
  la tabla.
- **Contraseña al modificar** (RN-02): el DTO de modificación la admite vacía; vacía o nula conserva la
  anterior. Se usan dos DTO de entrada en el back (`TrabajadorAltaRequest` y `TrabajadorModificacionRequest`),
  porque en el alta es obligatoria; en el front sigue habiendo un solo modelo (ADR-03 del tema CRUD).
- **`DniUtil`** va en `shared.util` (el dominio solo puede importar `shared.util` y `shared.exception`), con su
  paquete cambiado y nada más.
- **El trabajador inicial** (ADR-02 de `banco/comun/ADR.md`) lo crea una migración de Flyway con el hash BCrypt
  de `admin1234` y la fecha de alta del día en que se instala (`CURRENT_DATE`). No se crea la fila del banco
  propio de ADR-05: no hay entidad Banco en esta spec.
- **Puertos**: el `justfile` mantiene los puertos por defecto del contrato para back y front (8080, 4200) y
  3306 para MariaDB; como en esta máquina están ocupados, se crea un `.env` (que no se commitea) con
  `BACK_PORT=8180`, `FRONT_PORT=4280` y `DB_PORT=3307`.
- **En desarrollo, el front se sirve con `ng serve`** y un `proxy.conf.mjs` que manda `/api` al back (leyendo
  el puerto de la variable `BACK_PORT`): el navegador ve un solo origen y la cookie funciona sin CORS, igual
  que con nginx en el despliegue.
- **Rutas del front** (URL en plural y kebab-case): `/` portada, `/entrar` entrar al panel (con `loginGuard`),
  `/panel` marco del panel (con `authGuard`) con hijas `''` bienvenida y `trabajadores` (el CRUD).
- **Tests**: unitarios y de arquitectura en el back (`mvn test`), unitarios con Vitest en el front, y un smoke
  test con `curl` en `test-online-fast`. **No se hacen tests e2e con Playwright** ni fases de e2e: la prueba de
  la app arrancada se hace a mano con `playwright-cli` en la fase 4. Las recetas `test-offline-slow`,
  `test-offline-long-running`, `test-online-slow` y `test-online-long-running` se quedan `sin_implementar`.
- **Diseño gráfico mínimo**: tema de Material por defecto con la estructura de carpetas de `styles/` de la wiki,
  pero casi vacía; nada de diseño propio.

Candidatas a ADR (se escriben en la wiki en las tareas de actualizarla):

- La sesión es una cookie `HttpOnly` con un JWT HS256 sin caducidad, y el front pregunta quién está conectado
  con `GET /api/Sesion` → `banco/back/ADR.md`.
- Acceso a datos con `JdbcClient` y entidades `record`, sin JPA → `comun/back/ADR.md` (si la experiencia lo
  confirma).
- Contraseñas con BCrypt de `spring-security-crypto`, sin Spring Security; filtro propio para el JWT →
  `comun/back/ADR.md`.
- Errores al entrar con un mensaje por campo en vez de `CREDENCIALES_INCORRECTAS` → `banco/comun/ADR.md`.
- El repositorio guarda cada aplicación en su carpeta (`banco/back`, `banco/front`) y el `justfile` de la raíz →
  `banco/comun/ADR.md`.

## Documentación

Cada fase acaba actualizando la wiki (su último check); la última fase reescribe la del CRUD:

- Fase 1: `banco/comun/compilar-y-arrancar.md` (carpetas `banco/back` y `banco/front`, `just`, puertos,
  `.env`, MariaDB en Docker), `banco/front/arquitectura.md` y `banco/back/arquitectura.md` (lo propio del
  banco), las correcciones a `comun/front/arquitectura.md` y `comun/back/arquitectura.md` que haya en el
  registro, y `banco/index.md`.
- Fase 2: lo que pide la sección «Documentación» de [spec.md](spec.md) para el back
  (`banco/back/seguridad.md`, `banco/back/modelo-de-datos.md` nueva), `banco/comun/api.md` (rutas de
  `Trabajador` y `Sesion`), `banco/back/ADR.md` con los ADR de la sesión, `banco/comun/ADR.md` (errores al
  entrar, carpetas del repositorio), y lo del registro que afecte al back común.
- Fase 3: lo que pide la sección «Documentación» de [spec.md](spec.md) para el dominio y las pantallas
  (`banco/dominio/glosario.md`, `banco/dominio/usuarios.md`, `banco/dominio/pantallas/TEMA.md`), el árbol de
  rutas y los marcos en `banco/front/arquitectura.md`, y `banco/index.md`.
- Fase 4: el tema `comun/front/crud/` (TEMA, ADR, plantillas y ejemplo) corregido con el registro y con el
  código real, un tema nuevo `comun/back/crud/` con cómo se hace un CRUD en el back, las páginas comunes que
  haya que corregir, y `banco/comun/e2e.md` con cómo se probó la app.

## Dudas pendientes

Ninguna: el usuario pidió que no se le preguntara y las dudas se han resuelto en Decisiones.

### Discrepancias con los planes anteriores y con la wiki

- **Mensajes al entrar** (`comun/api.md`, `comun/back/arquitectura.md`, `comun/front/arquitectura.md`):
  la wiki dice que unas credenciales incorrectas son un `422` con un único mensaje global
  `CREDENCIALES_INCORRECTAS`; la spec pide un mensaje por campo («No hay ningún trabajador con ese email»,
  «La contraseña no es correcta»). Manda la spec: `422` con un mensaje por campo.
- **Sesión en una cookie** (`comun/back/arquitectura.md` habla de «entrar con un JWT» sin decir dónde va): la
  spec fija una cookie. Manda la spec.
- **Datos iniciales** (`banco/comun/compilar-y-arrancar.md`, ADR-05 de `banco/comun/ADR.md`): dicen que Flyway
  crea la fila del banco propio; aquí no hay entidad Banco (fuera de alcance de la spec), así que solo se crea
  el trabajador inicial.
- **Texto de la confirmación de baja** (ejemplo del tema CRUD: «¿Dar de baja <nombre>?» / «Esto no se puede
  deshacer.»): manda P-06 de la spec, «¿Dar de baja a Carmen Soler?» / «Se borrará el trabajador. Esto no se
  puede deshacer.».

## Descartado

- **Tests e2e con Playwright (fases de e2e con `do-test-e2e-*`)**: caros para una prueba de concepto; la app
  se prueba recorriéndola con `playwright-cli` y arreglando lo que falle.
- **Spring Security completo**: configurar la cadena de seguridad para un filtro de JWT y un hash de
  contraseña es más complejo que un filtro propio y `spring-security-crypto`.
- **JPA/Hibernate**: más configuración y más sorpresas que `JdbcClient` para una tabla.
- **Testcontainers para probar los DAO**: lento para `test-offline-fast`; el SQL se prueba con la app
  arrancada (smoke test y fase 4).
- **Guardar el JWT en `localStorage` y mandarlo en `Authorization`**: la spec pide cookie, y una cookie
  `HttpOnly` no la puede leer un script.
- **Comprobar la letra del DNI también en el front**: basta con el patrón en el front; la letra la comprueba el
  back con `DniUtil`, y el mensaje sale igual en `mlt-mensajes`.
- **Un `justfile` dentro de `banco/`**: el contrato de `k-just` lo quiere en la raíz.

## Fuera de alcance

- Lo de la spec: las opciones Clientes, Bloqueados, Límites, Bancos y Mis datos; la banca online («Hazte
  cliente», «Entrar»); la entidad Banco; las integraciones (VISA, otros bancos, RabbitMQ).
- El despliegue (nginx, `compose.yaml`, repositorio de devops) y `banco/comun/despliegue.md`.
- Los tests de API (`npm run test:api`) y e2e (`npm run test:e2e`) que piden los requisitos no funcionales.
- El diseño gráfico propio (colores, tipografía, tokens `--mlt-sys-*` completos).
- Commits y ramas: las tareas no hacen commits.
