---
description: "Carpetas del código, recetas de just, puertos y .env, MariaDB en Docker, cómo se lanzan y se paran los servicios, y la configuración: propiedades de Spring, datos propios del banco y RabbitMQ"
---

# Compilar y arrancar

El código del banco está en `banco/back` (Spring Boot, Maven) y `banco/front` (Angular) ([ADR-06](ADR.md)). Todo se lanza con `just` desde la raíz del repositorio, con el contrato del skill `k-just`: no se deducen órdenes del `pom.xml` ni del `package.json`. Lo que hace cada receta está en `scripts/<receta>.sh` y lo común, en `scripts/lib/comun.sh`.

## Herramientas

Hay que tener instalados Java 21, Maven, Node (una versión que admita Angular 22), Docker, `just`, `curl` y `ss` (si no está, como en Git Bash, los scripts prueban el puerto con `/dev/tcp`). Los scripts usan el cliente `mariadb` de dentro del contenedor (`docker exec`); el del ordenador solo hace falta para lanzar SQL a mano (ver [e2e](e2e.md#datos-de-partida)).

Lo demás lo instala `just setup`, que se lanza al clonar el repositorio, al crear un worktree y cuando cambian las dependencias. En el front se usa `pnpm`, no `npm`: su versión está en `packageManager` de `banco/front/package.json`, se commitea `pnpm-lock.yaml`, y Angular y Playwright se lanzan con `pnpm exec ng` y `pnpm exec playwright`. pnpm no ejecuta los scripts de instalación de una dependencia si no está en `allowBuilds` de `banco/front/pnpm-workspace.yaml`.

## Recetas

| Receta | Qué hace |
|--------|----------|
| `just` (sin receta) | `scripts/help.sh`: explica las variables del `.env`, enseña sus valores actuales y lista las recetas |
| `just setup` | Comprueba los runtimes (falla y dice cuál falta o no vale) e instala lo demás: `pnpm` si no está, las dependencias de Maven, de stylelint y del front, el Chromium de Playwright (y comprueba que arranca) y la imagen de MariaDB. Se puede repetir |
| `just build` | `mvn -q -DskipTests package` en `banco/back` (deja `target/banco-<versión>.jar`) y `pnpm install --frozen-lockfile` (solo si falta `node_modules`) y `pnpm exec ng build` en `banco/front` |
| `just start` | Arranca MariaDB, el back y el front, en este orden, y vuelve cuando responden. Si algún servicio ya está arrancado, no lo toca |
| `just stop` | Para el front, el back y el contenedor de MariaDB (no lo borra: los datos se conservan) |
| `just info` | JSON con la URL de cada servicio (`back`, `front` y `db`) y si está arrancado (`running`). Sale con 0 aunque estén parados |
| `just reset-database-develop` | Borra todos los datos de la base de datos, solo si es la de desarrollo (ver [Vaciar la base de datos](#vaciar-la-base-de-datos)) |
| `just test-offline-fast` | `mvn -q test` en `banco/back`; en `comun/front/stylelint`, los tests de las reglas propias (`node --test`) y stylelint sobre los estilos de `banco/front`; y `pnpm exec ng test --watch=false` en `banco/front`, en este orden; se para y falla en el primero que falle |
| `just test-online-fast` | Smoke test con la app arrancada (falla si no lo está, no la arranca), solo con `curl` y `grep` (sin `jq`): `401` sin cookie, `GET /api/Sesion` sin cookie (`200` con `data: null`), entrar con el trabajador inicial, `GET /api/Sesion`, `GET /api/Trabajador` sin `contrasena`, salir y `401` otra vez. Es de solo lectura (no crea ni borra datos), guarda la cookie en `.run/` y sale con distinto de 0 si algo falla |
| `just test-online-slow` | Los tests e2e de Playwright con la app arrancada (falla si no lo están el back y el front, no la arranca): `pnpm exec playwright test` en `banco/front` con `E2E_BASE_URL` = la URL del front, `PLAYWRIGHT_HTML_OPEN=never` y una carpeta temporal en `--output`. Sale con distinto de 0 si falla algún test (ver [e2e](e2e.md)) |
| El resto de `test-*` (`test-offline-slow`, `test-offline-long-running` y `test-online-long-running`) | `sin_implementar`: fallan a propósito. No hay tests de mutación ni exploratorios |

Las recetas propias que no son del contrato van en `justfile.extension`, que el `justfile` importa; hoy no tiene ninguna.

`start` espera a cada servicio con un límite: MariaDB 90 s, el back 120 s (hasta que responde `/v3/api-docs`) y el front 180 s. Exige haber hecho `build` antes: el back se arranca desde el jar (`java -jar banco/back/target/banco-*.jar`, descartando el `*.original`), no con `mvn spring-boot:run`, y **no compila**. Tras cambiar código del back, el orden es `just stop`, `just build` y `just start`: si no, sigue arrancado (o se arranca) el jar del último `build`, con el código viejo. El front se sirve con `ng serve` (desarrollo): el despliegue con nginx no está hecho.

Los servicios se lanzan con `setsid ... >log 2>&1 </dev/null &` y su pid (que es también el de su grupo de procesos) queda en `.run/<servicio>.pid`; los logs, en `.run/back.log` y `.run/front.log`. `.run/` no se commitea. `stop` para cada grupo con `kill -- -pid` y, si no muere, con `kill -9`. Los scripts siguen estas reglas, que valen para cualquier `start.sh`:

- Redirigir siempre stdout, stderr y stdin del servicio. Si no, hereda el stdout del script y `just start` no vuelve.
- Lanzar con `setsid cmd &` en una línea suelta y guardar `$!` en la siguiente. Meter un `cd dir && setsid cmd &` en un `( ... )` pone en segundo plano toda la lista: `$!` es el de la subshell y `stop` no pararía nada. Para cambiar de carpeta, un `cd` en una subshell normal y el `setsid` dentro.
- Poner tiempo máximo en cada espera (`curl -m 3`, bucle con límite de segundos), para que un servicio a medio arrancar no cuelgue el script.

### Puertos y `.env`

Los puertos por defecto del contrato son 8080 (back), 4200 (front) y 3306 (MariaDB). Si están ocupados en la máquina, se cambian en un `.env` de la raíz, que no se commitea y que solo lee `just` (`set dotenv-load`; `set export` pasa las variables a los scripts):

```
BACK_PORT=8180
FRONT_PORT=4280
DB_PORT=3307
ENTORNO=desarrollo
```

`ENTORNO=desarrollo` dice que la máquina es de desarrollo. Sin ella todo funciona, pero la base de datos no se puede borrar con `just reset-database-develop`. En producción no se pone (ver [Vaciar la base de datos](#vaciar-la-base-de-datos)).

`start.sh` exporta `BACK_PORT`, `FRONT_PORT` y `DB_PORT` explícitamente a los servicios: el back las lee en `application.properties` y el proxy del front, en `process.env.BACK_PORT`.

### MariaDB en Docker

La base de datos es el contenedor `proyecto-daw-banco-db-issue-<número>-${DB_PORT}` (`mariadb:11`; fuera del worktree de un issue, `proyecto-daw-banco-db-${DB_PORT}`), con base `banco`, usuario `banco` y contraseña `banco`, y el puerto `${DB_PORT}:3306`. Así cada worktree tiene su propia base de datos: el número de issue sale del nombre de la carpeta (`issue_<número>_...`) y evita heredar la de otro issue que usó el mismo puerto; el puerto evita arrancar un contenedor que publica en otro al cambiar `DB_PORT`. Cada worktree necesita en su `.env` unos `BACK_PORT`, `FRONT_PORT` y `DB_PORT` que no use otro, y al cerrar el issue hay que borrar su contenedor a mano:

- La primera vez, `start` lo crea con `docker run`; después, solo `docker start`. Así los datos se conservan entre arranques; para empezar de cero, `just reset-database-develop`.
- Se sabe que acepta conexiones con una consulta real (`docker exec ... mariadb -ubanco -pbanco banco -e 'select 1'`, en bucle). Un `ping` no vale: responde durante la inicialización temporal del contenedor, antes de crear el usuario.

#### Vaciar la base de datos

`just reset-database-develop` borra y vuelve a crear la base `banco`; las tablas y los datos iniciales los pone Flyway en el siguiente `just start`. Necesita la app parada; si MariaDB está parada, la arranca y la vuelve a parar. Solo borra si se cumple todo esto; si no, falla sin tocar nada:

- El `.env` tiene `ENTORNO=desarrollo`. Es lo único que dice si la máquina es de desarrollo ([ADR-08](ADR.md)): sin la variable, o con otro valor, no lo es.
- La URL es de `localhost` y el contenedor publica MariaDB en `DB_PORT`.

### El front en desarrollo

`ng serve` sirve `http://localhost:${FRONT_PORT}` y, con `banco/front/proxy.conf.mjs` (`serve.options.proxyConfig` de `angular.json`), manda `/api` al back de `http://localhost:${BACK_PORT}`. El navegador ve un solo origen, así que la cookie de sesión funciona sin CORS, igual que con nginx en el despliegue. Con el back parado, el proxy responde `502`.

## Configuración

### Datos propios del banco

**Pendiente**: todavía no hay tabla de bancos; lo que sigue es cómo se hará.

El código del banco, su nombre, el BIN de sus tarjetas y la API key de VISA no son propiedades de Spring: van en la fila del banco propio de la tabla de bancos (ADR-05 de [ADR.md](ADR.md)). Los crearán los **datos iniciales** que carga Flyway al crear el esquema (las migraciones están en `banco/back/src/main/resources/db/migration/`), junto con el trabajador `admin@bancomislata.es` (ADR-02). Cada grupo pone ahí los suyos:

| Dato | Qué es | Ejemplo |
|------|--------|---------|
| Código | 4 dígitos que no repite otro grupo. Forma los nombres de las colas que lee el banco (`banco.transferencia.orden.{banco}`…), los IBAN de sus cuentas, el FUC de sus comercios y los ids de sus transferencias | `1234` |
| Nombre | El nombre del banco, que se puede cambiar después en el panel | `Banco Mislata` |
| BIN | 6 dígitos que empiezan por 4 y no repite otro banco. Es el principio del número de sus tarjetas | `411111` |
| API key de VISA | La clave con la que VISA llama a `/api/visa/...`. Es la misma en todos los bancos del proyecto y no la elige el grupo (ADR-04) | `FAKE-7f3a-9c21-4b8e-5d06-ad3f-67e3` |

El código y el BIN no se cambian una vez desplegado el banco: con ellos le conocen VISA y los demás bancos. Los nombres de las colas que lee el banco se forman al arrancar con el código leído de esa fila.

Hoy los datos iniciales (`V2__trabajador_inicial.sql`) solo crean el trabajador inicial.

### Propiedades de Spring

Las del back están en `banco/back/src/main/resources/application.properties`. Cada una se puede sobrescribir con una variable de entorno (la sintaxis `${VARIABLE:valor}` del propio fichero):

| Propiedad | Qué es | Valor por defecto |
|-----------|--------|-------------------|
| `spring.application.name` | Nombre de la aplicación | `banco` |
| `server.port` | Puerto del back (`BACK_PORT`) | `8080` |
| `spring.datasource.url` | Conexión a MariaDB (`SPRING_DATASOURCE_URL`), con el puerto de `DB_PORT` | `jdbc:mariadb://localhost:3306/banco` |
| `spring.datasource.username` y `spring.datasource.password` | Usuario y contraseña de la base (`SPRING_DATASOURCE_USERNAME` y `SPRING_DATASOURCE_PASSWORD`) | `banco` y `banco` |
| `spring.flyway.enabled` | Flyway crea y migra el esquema al arrancar | `true` |
| `banco.jwt.clave` | Clave con la que se firman los JWT de la sesión (HS256, al menos 32 caracteres) (`BANCO_JWT_CLAVE`). En producción hay que cambiarla | un valor de desarrollo |

Lo de RabbitMQ (todavía no está configurado en el código) irá en `application.properties`, o en las variables de entorno del `compose.yaml` en el despliegue, porque cambia entre el ordenador local y el servidor:

| Propiedad | Qué es | Ejemplo |
|-----------|--------|---------|
| `spring.rabbitmq.host` | Servidor de RabbitMQ: `localhost` en local y `rabbitmq.daw.cip.fpmislata.com` en el servidor del instituto (`SPRING_RABBITMQ_HOST`) | `localhost` |
| `spring.rabbitmq.username` y `spring.rabbitmq.password` | Usuario y contraseña de RabbitMQ; los del servidor de la clase los da el profesor (`SPRING_RABBITMQ_USERNAME` y `SPRING_RABBITMQ_PASSWORD`) | `guest` |
| `spring.rabbitmq.listener.simple.default-requeue-rejected` | Siempre `false`: si leer un mensaje falla, se descarta en vez de volver a la cola sin fin | `false` |

La página común de RabbitMQ pone el código del banco en una propiedad `banco.codigo`; aquí no se usa, porque el código está en la fila del banco propio.

En local se usa un RabbitMQ propio en Docker, no el de la clase: si el banco local se conecta al de la clase, le quita mensajes de sus colas al desplegado. Cómo se hace está en la página común de [RabbitMQ](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:rabbitmq).
