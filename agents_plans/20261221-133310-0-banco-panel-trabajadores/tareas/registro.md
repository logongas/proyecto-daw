---
description: Registro de lo que la wiki decía mal o no decía
---

# Registro de lo que la wiki decía mal o no decía

## 1.1 Back con shared · Los starters de Spring Boot 4 no son los de Boot 3

- **Qué pasó**: `spring-boot-starter-web` y `flyway-core` (lo que se espera de Boot 3) no dan lo mismo en Boot 4.2: el web MVC es `spring-boot-starter-webmvc`, la autoconfiguración de Flyway sale de `spring-boot-starter-flyway` (con `flyway-core` solo no migra) y los tests de MockMvc necesitan `spring-boot-starter-webmvc-test`. Además Jackson es la 3 (`tools.jackson.databind.json.JsonMapper`), aunque las anotaciones siguen en `com.fasterxml.jackson.annotation`.
- **Causa**: la wiki (`comun/back/arquitectura.md`) no dice qué versión de Spring Boot ni qué dependencias lleva el back; solo cita `spring-boot-starter-amqp` para RabbitMQ.
- **Solución**: `pom.xml` con Spring Boot 4.2.1, Java 21, `spring-boot-starter-webmvc`, `-validation`, `-jdbc`, `-flyway` (+ `flyway-mysql` para MariaDB), `mariadb-java-client`, `spring-security-crypto`, `jjwt` 0.13.0 (api, impl y jackson; no los gestiona Boot), springdoc 3.3.0 (la 3.x es la de Boot 4), Spring Modulith 2.2.0 (BOM), `archunit-junit5` 1.5.1 y los starters de test.
- **Regla general**: `comun/back/arquitectura.md` (o una página de dependencias) debe fijar la versión de Boot y la lista de dependencias de un back nuevo, con los nombres de starter de Boot 4 y las versiones de las librerías que Boot no gestiona (jjwt, springdoc, Modulith, ArchUnit).

## 1.1 Back con shared · `ApiResponse`, `ResultMessage` y `Resultado` quedan mejor con fábricas

- **Qué pasó**: construir a mano `new ResultMessage(Severity.ERROR, field, null, code, message, null)` y `new ApiResponse<>(null, List.of(...))` en cada sitio es ruidoso y propenso a olvidar `severity` (que, si falta, es `ERROR`).
- **Causa**: `comun/back/arquitectura.md#validación-y-errores` dice que «si falta `severity`, es `ERROR`» pero no dice dónde se aplica ni qué ayudas tienen los records.
- **Solución**: `ResultMessage` pone `ERROR` en su constructor compacto y tiene `error(field, code, message)` y `global(severity, code, message)`; `ApiResponse` tiene `of(data)`, `of(Resultado)` y `error(messages)` y convierte `messages == null` en lista vacía, con `@JsonInclude(ALWAYS)` para que `data` se escriba siempre aunque sea `null`; `Resultado` también normaliza `messages` y tiene `of(valor)`. Las tres excepciones comunes tienen un constructor con un `ResultMessage` y otro con una lista.
- **Regla general**: la wiki debe decir que los records del envoltorio normalizan `null` (severity, messages) en el constructor compacto y llevan fábricas estáticas, y poner su firma en el ejemplo de `shared.util`.

## 1.1 Back con shared · El `GlobalExceptionHandler` tiene que sobrescribir `handleExceptionInternal`

- **Qué pasó**: `ResponseEntityExceptionHandler` responde las excepciones de Spring (405, 415, 404 de recurso, etc.) con un `ProblemDetail` (`application/problem+json`), lo que rompe el envoltorio `{ data, messages }`. En Spring 7 los parámetros validados fuera de un `@RequestBody` lanzan además `HandlerMethodValidationException`, que no es `MethodArgumentNotValidException`.
- **Causa**: `comun/back/arquitectura.md` dice que el manejador «extiende `ResponseEntityExceptionHandler`» y que el resto de excepciones de Spring se responden «con su estado y un mensaje global», pero no dice que hay que sobrescribir `handleExceptionInternal` (y `handleMethodArgumentNotValid`, `handleHandlerMethodValidationException`, `handleHttpMessageNotReadable`, `handleTypeMismatch`) ni qué `code` llevan esos mensajes globales.
- **Solución**: se sobrescriben esos métodos para devolver siempre `ApiResponse.error(...)` con `Content-Type: application/json`; el `code` de Bean Validation sale de `error.getCode()` (`NotBlank`, `Size`...) con la tabla de la wiki, y el `message` es el `defaultMessage` de la anotación. Para el resto de excepciones de Spring se eligen los `code` `NO_ENCONTRADO` (404), `METODO_NO_PERMITIDO` (405), `TIPO_NO_SOPORTADO` (406/415) y `ERROR_HTTP` (otros), con el texto del estado como `message`. El `500` loguea la excepción y manda la traza en `stacktrace`.
- **Regla general**: la wiki debe listar los métodos de `ResponseEntityExceptionHandler` que hay que sobrescribir, que `handleExceptionInternal` es el que garantiza el envoltorio, y los `code` de los mensajes globales de las excepciones de Spring.

## 1.1 Back con shared · Cómo se escriben los tests de arquitectura con la tabla «Quién importa de quién»

- **Qué pasó**: la tabla dice qué puede importar cada paquete, pero ArchUnit expresa mejor lo prohibido, y sin módulos de negocio todas las reglas se aplican a cero clases y fallan por defecto («failOnEmptyShould»).
- **Causa**: `comun/back/arquitectura.md#quién-importa-de-quién` no dice cómo traducir la tabla a reglas ni que hay que permitir reglas vacías mientras no haya módulos. Tampoco dice cómo escribir `Type.OPEN` en `package-info.java`: el import correcto es `org.springframework.modulith.ApplicationModule` y se usa `@ApplicationModule(type = ApplicationModule.Type.OPEN)`.
- **Solución**: `ArquitecturaTest` con `@AnalyzeClasses(packages = "com.fpmislata.banco", importOptions = DoNotIncludeTests.class)` y una regla `noClasses().that().resideInAPackage("..internal.<capa>..").should().dependOnClassesThat().resideInAnyPackage(<lo que la tabla no permite>)` por capa, todas con `.allowEmptyShould(true)`; reglas extra: un caso de uso no depende de otro (`haveSimpleNameEndingWith("UseCase")`), solo `usecase` y `application` dependen de clases `*Module`, y `shared` no depende de ningún `internal`. Los límites entre módulos los comprueba `ApplicationModules.of(BancoApplication.class).verify()`.
- **Regla general**: la wiki debe llevar el ejemplo de `ArquitecturaTest` con la tabla traducida a reglas «no debe depender de» y `allowEmptyShould(true)`.

## 1.2 Front con util y api · `ng new` genera `mlt-root` y la wiki dice `mlt-app`; faltan los flags de `ng new`

- **Qué pasó**: `ng new front --prefix=mlt` crea el componente raíz con selector `mlt-root` (y `index.html` con `<mlt-root>`), un `app.html` de 20 kB de bienvenida, un `app.scss` y un test que busca «Hello, front». La wiki dice que el raíz es `mlt-app` con solo `<router-outlet />`. Además `ng new` pregunta cosas por consola (SSR, tests, IA) y, sin flags, no es automatizable.
- **Causa**: `comun/front/arquitectura.md#raíz` dice «`mlt-app`: solo `<router-outlet />`» pero no cómo se crea el proyecto ni qué hay que cambiar de lo que genera el CLI. Tampoco dice la orden de `ng new`.
- **Solución**: `npx ng new front --style=scss --ssr=false --prefix=mlt --routing --skip-git --package-manager=npm --test-runner=vitest --zoneless --ai-config=none --interactive=false` y `npx ng add @angular/material --skip-confirmation --interactive=false` (Angular 22.2.4, Material y CDK 22.3.4). Luego `selector: 'mlt-app'` (y `<mlt-app>` en `index.html`, `lang="es"`), `app.html` con solo `<router-outlet />`, sin `app.scss`, `OnPush`, y el test del `App` reescrito (con `provideRouter([])`). El tema de Material que escribe `ng add` en `styles.scss` se mueve a `styles/s02_vendor/material/_sistema.scss` y `styles.scss` queda solo con los `@use` de las capas.
- **Regla general**: `comun/front/arquitectura.md` (o `comun/front/` una página «Crear el proyecto») debe llevar la orden exacta de `ng new` y `ng add @angular/material`, y la lista de lo que hay que cambiar de lo que genera el CLI (selector `mlt-app`, `app.html`, test, mover el tema a `styles/`).

## 1.2 Front con util y api · La wiki no da el código de `result-message.ts`, `api-response.ts` ni `api.ts`

- **Qué pasó**: `util/formulario.ts` está entero en el ejemplo del tema CRUD, pero `util/result-message.ts`, `util/api-response.ts` y `api/api.ts` solo están descritos en prosa; hay que inventarlos, y la descripción de `mensajesError()` es ambigua (¿recibe el `HttpErrorResponse` o su `error`?) y no dice qué pasa si el back está parado.
- **Causa**: `comun/front/arquitectura.md#util` y `#api` describen `ResultMessage`, `ApiResponse<T>`, `API_BASE_URL`, `apiUrl()` y `mensajesError()` sin código; los usos del ejemplo (`mensajesError(error)` con `error: HttpErrorResponse` en `producto-detalle.ts`) y la frase «(el `error` del `HttpErrorResponse`)» no coinciden a primera vista.
- **Solución**: `ResultMessage` y `ApiResponse<T>` como `interface`; `API_BASE_URL = '/api'`; `apiUrl(recurso, id?)` (el `id` puede ser `0`, se comprueba `=== undefined`); `mensajesError(error: { error?: unknown } | null | undefined)` recibe el `HttpErrorResponse` (cualquier objeto con `error`) y devuelve `error.error.messages` si es una lista no vacía, y si no (back parado, `502` del proxy con HTML, cuerpo vacío) un único mensaje global `ERROR` con `code: 'ERROR_DE_RED'` y el texto «No se ha podido conectar con el servidor».
- **Regla general**: la wiki debe incluir en el ejemplo del tema CRUD (o en `examples/`) los ficheros `util/result-message.ts`, `util/api-response.ts` y `api/api.ts` completos, con `mensajesError()` recibiendo el `HttpErrorResponse` y con su caso sin envoltorio.

## 1.2 Front con util y api · El tema de Material, el proxy y el test de Signal Forms sin guía

- **Qué pasó**: (1) `styles/` de la wiki tiene seis capas pero no dice qué lleva cada fichero ni cómo se enlazan en `styles.scss`; `mat.theme()` en una capa `s02_vendor` y los `@use` en orden funcionan, pero hay que decidirlo. (2) El proxy de `ng serve` no está en la wiki. (3) Para probar `mensajesFormulario()` hace falta crear un `form()` dentro de un contexto de inyección.
- **Causa**: `comun/front/arquitectura.md#styles` solo tiene una tabla de carpetas. Ni `arquitectura.md` ni el tema CRUD hablan de `proxy.conf.mjs` ni de cómo se prueba `formulario.ts` (el ejemplo no trae `formulario.spec.ts`).
- **Solución**: `styles.scss` solo con `@use` de `s01_utilities/_variables`, `s02_vendor/material/_sistema` (el `mat.theme` de `ng add`), `s03_base/_reset`, `s04_components/_components` (vacío), `s05_layouts/_flex` (`.l-flex` con BEM) y `s06_global/_global`. `proxy.conf.mjs` (export default con `/api` → `http://localhost:${process.env.BACK_PORT ?? 8080}`) y `serve.options.proxyConfig` en `angular.json`, verificado con `ng serve` (devuelve `502` mientras el back está parado). `formulario.spec.ts` usa `TestBed.runInInjectionContext(() => form(signal({...}), p => required(p.nombre, { message }) ...))`.
- **Regla general**: la wiki debe tener un ejemplo mínimo de `styles.scss` con las seis capas y del `proxy.conf.mjs`, y el ejemplo del tema CRUD debe incluir `util/formulario.spec.ts`.

## 1.3 Componentes de shared/ui · `<button boton>` no se importa en ningún sitio: la «directiva» tiene que ser CSS global

- **Qué pasó**: ningún componente del ejemplo del tema CRUD (ni las plantillas) importa una directiva `boton` en su `imports`, pero todos usan `<button boton>`. Angular ignora en silencio un atributo que no casa con ninguna directiva importada, así que una directiva `Boton` (o un componente con `styles`) no daría ningún estilo.
- **Causa**: `comun/front/arquitectura.md#shared` dice que `<button boton>` «tiene su propio CSS con BEM y tokens» pero no dice dónde vive ese CSS ni si hay que importar algo; el ejemplo da por hecho que no se importa.
- **Solución**: el aspecto vive en `styles/s04_components/_boton.scss`, con el selector `button[boton]` (y `.c-boton`), sin necesidad de importar nada. `shared/ui/componentes/boton/boton.ts` es una directiva `button[boton]` que solo añade la clase `c-boton` y puede importarse si se quiere, pero no hace falta.
- **Regla general**: la wiki debe decir que `boton` es un atributo estilado desde `styles/s04_components/_boton.scss` (CSS global por atributo), que no se importa en los `imports` de los componentes, y que no es un componente ni una directiva con estilos propios.

## 1.3 Componentes de shared/ui · Cómo recibe las filas `mlt-tabla` dentro de `mlt-recurso`, y los tipos `any`

- **Qué pasó**: el ejemplo usa `<mlt-recurso [recurso]="recursoListado"><mlt-tabla pulsable (filaPulsada)="abrir($event)">` sin pasar las filas a `mlt-tabla`, y `abrir` espera un `Producto | undefined`.
- **Causa**: `comun/front/arquitectura.md#ui` dice que `mlt-recurso` «pasa su `data` al contenido» pero no cómo, ni que `mlt-tabla` y `mlt-recurso` no pueden ser genéricos por tipo (un componente sin ninguna entrada que fije `T` infiere `unknown` y `abrir($event)` no compilaría con `strictTemplates`).
- **Solución**: `Recurso` expone un `data` (computed del `value()?.data` del `httpResource`) y `Tabla` lo inyecta con `inject(Recurso, { optional: true })`: una proyección de contenido ve como inyector padre al componente que la proyecta. `Tabla` también acepta `[datos]`, que manda sobre el recurso. `Tabla.filaPulsada` es `output<any>()` y `Recurso.recurso` es `HttpResourceRef<ApiResponse<any> | undefined>`; el `any` es el precio de que `features/` no repita el tipo (se apunta con un comentario `eslint-disable` en el código).
- **Regla general**: la wiki debe decir que `mlt-recurso` ofrece su `data` por inyección a los componentes que proyecta (`mlt-tabla`), que `mlt-tabla` tiene además `datos` para usarse suelta, y que ambos usan `any` en las filas porque no pueden ser genéricos.

## 1.3 Componentes de shared/ui · `mlt-mensajes` admite un `string` suelto como elemento de la lista; `mlt-titulo` usa un alias con guion

- **Qué pasó**: «un `string` suelto es un `ERROR` con ese texto» no dice si es `mensajes="texto"` o un elemento de la lista; y `tamanyo-xl` es un atributo con guion, que no es un nombre de propiedad válido de TypeScript.
- **Causa**: `comun/front/arquitectura.md#mlt-mensajes` y el ejemplo (`<mlt-titulo tamanyo-xl ...>`) no fijan el tipo de la entrada ni cómo se declara un atributo con guion.
- **Solución**: `Mensajes.mensajes` es `readonly (ResultMessage | string)[] | string | null | undefined` (vale la lista, una lista con strings sueltos o un único string). `Titulo.tamanyoXl = input(false, { alias: 'tamanyo-xl', transform: booleanAttribute })`.
- **Regla general**: la wiki debe fijar el tipo exacto de `mensajes` y decir que los atributos booleanos con guion se declaran con `alias` y `booleanAttribute`.

## 1.3 Componentes de shared/ui · `mlt-dialogo` y la × de cerrar: cerrar con `false`, no con `''`

- **Qué pasó**: `[mat-dialog-close]` sin valor cierra el diálogo con `''` y `ProductoDetalleService.open()` hace `(await firstValueFrom(ref.afterClosed())) ?? false`, que devolvería `''` (falsy pero no `boolean`).
- **Causa**: `comun/front/arquitectura.md` dice que `mlt-dialogo` lleva «la × de cerrar con `mat-dialog-close`» sin decir el valor de cierre; el contrato del tema CRUD es que cualquier forma de cerrar sin elegir da `false`.
- **Solución**: la × lleva `[mat-dialog-close]="false"`. Escape y pulsar fuera cierran con `undefined`, que los servicios de diálogo convierten con `?? false` o `=== true`.
- **Regla general**: la wiki debe decir que la × de `mlt-dialogo` cierra con `false` y que los servicios de diálogo tratan `undefined` como `false`.

## 1.3 Componentes de shared/ui · Faltaba `util/fecha.ts` para las fechas `yyyy-MM-dd`

- **Qué pasó**: la tabla (`mlt-columna fecha`) y el campo de lectura tienen que enseñar `dd/MM/yyyy`, y la wiki no tiene dónde poner esa función común.
- **Causa**: `comun/front/arquitectura.md#util` solo lista `result-message.ts`, `api-response.ts` y `formulario.ts`.
- **Solución**: `util/fecha.ts` con `formatearFecha(valor)` (con el texto, no con `Date`, para que la zona horaria no cambie el día; lo que no es `yyyy-MM-dd` se devuelve igual) y su `fecha.spec.ts`. La usan `Tabla` y `CampoLectura`.
- **Regla general**: la wiki debe listar `util/fecha.ts` y decir que las fechas se muestran con `formatearFecha` y no con `DatePipe`/`Date`.

## 1.3 Componentes de shared/ui · `producto-api.spec.ts` falla con `httpResource` en Angular 22: `TestBed.tick()` no basta

- **Qué pasó**: al copiar el ejemplo (`examples/producto/`) a un proyecto Angular 22.2, los dos tests de `producto-api.spec.ts` que comprueban `recurso.value()?.data` tras `peticion.flush(...)` + `TestBed.tick()` fallan (`value()` es `undefined`). El resto del ejemplo (listado, detalle, confirmación) pasa tal cual con los componentes de `shared/ui`.
- **Causa**: `TestBed.tick()` no espera a que el `httpResource` procese la respuesta; el valor llega de forma asíncrona. Está en `examples/producto/src/app/api/producto/producto-api.spec.ts` y en la plantilla `__entidad__-api.spec.ts`.
- **Solución**: hacer el test `async` y sustituir el segundo `TestBed.tick()` (el de después del `flush`) por `await TestBed.inject(ApplicationRef).whenStable()`. Con eso pasan los 67 tests (comprobado temporalmente; el ejemplo y la plantilla de la wiki no se tocan ahora). Las plantillas de la tarea de `api/` de trabajador deberán corregirse igual.
- **Regla general**: la wiki debe usar `await TestBed.inject(ApplicationRef).whenStable()` (o `fixture.whenStable()`) para esperar a un `httpResource` en los tests, nunca `TestBed.tick()` solo.

## 1.4 justfile y base de datos · Un servicio lanzado en segundo plano dentro de un `( ... &)` deja `just start` colgado

- **Qué pasó**: `just start` arrancaba los tres servicios pero no volvía (y, con `| tail`, tampoco la tubería). El pid guardado en `.run/front.pid` era el de una subshell y no el de `ng serve`, así que `stop` no habría parado nada.
- **Causa**: `k-just` dice que `start` arranca «en segundo plano» pero no cómo hacerlo con fiabilidad. `(cd dir && setsid cmd >log 2>&1 &  echo $! > pid)` pone en segundo plano toda la lista `cd && setsid ...` (una subshell que hereda el stdout del script y mantiene abierta la tubería, y cuyo `$!` es la subshell).
- **Solución**: `cd` en una subshell normal y, en otra línea, `setsid cmd >log 2>&1 </dev/null &` seguido de `echo $! >pid`. Como no es líder de grupo, `setsid` hace `exec` y el pid es el del servicio y el de su grupo: `stop` hace `kill -- -pid` (para `ng serve` y sus hijos) y, si no muere, `kill -9 -- -pid`. Las esperas de `curl` llevan `-m 3` para que un `ng serve` a medio arrancar no las cuelgue.
- **Regla general**: la wiki (y la plantilla de `k-just`) debe dar el patrón de `start.sh`/`stop.sh`: redirigir siempre stdout, stderr y stdin del servicio, lanzar con `setsid ... &` sin envolver un `cd &&` en el `&`, guardar `$!` (pid = pgid) y parar por grupo de procesos con tiempo máximo en las esperas.

## 1.4 justfile y base de datos · Detalles de MariaDB en Docker y de los datos del banco que la wiki no daba

- **Qué pasó**: la tarea pide un contenedor `mariadb:11` con usuario `banco` pero la wiki (`banco/comun/compilar-y-arrancar.md`) no dice cómo se crea ni cómo se sabe que acepta conexiones.
- **Causa**: la página no fija los pasos de Docker ni la espera.
- **Solución**: `docker run -d --name proyecto-daw-banco-db -p ${db_port}:3306 -e MARIADB_RANDOM_ROOT_PASSWORD=1 -e MARIADB_DATABASE=banco -e MARIADB_USER=banco -e MARIADB_PASSWORD=banco mariadb:11` la primera vez y `docker start` después (los datos se conservan; `stop` solo hace `docker stop`). La espera es un `docker exec ... mariadb -ubanco -pbanco banco -e 'select 1'` en bucle (un `ping` solo no vale: responde durante la inicialización temporal del contenedor, antes de crear el usuario). El back arranca con el jar que deja `build` (`java -jar banco/back/target/banco-*.jar`, descartando `*.original`), con `BACK_PORT` y `DB_PORT` exportados explícitamente por `start.sh`.
- **Regla general**: `banco/comun/compilar-y-arrancar.md` debe documentar el comando del contenedor, su nombre, la espera con una consulta real, que el back se arranca desde el jar de `build` (por lo que `start` exige `build` antes) y que `.env` solo lo lee `just` (`set dotenv-load`).

## 2.1 Módulo trabajador · La wiki no dice cómo se genera el hash BCrypt de una migración

- **Qué pasó**: la migración del trabajador inicial necesita el hash BCrypt de `admin1234` escrito en el SQL y no hay forma documentada de obtenerlo sin arrancar la app.
- **Causa**: `banco/comun/compilar-y-arrancar.md` y ADR-02 de `banco/comun/ADR.md` dicen que Flyway crea el trabajador inicial, pero no cómo se genera la contraseña cifrada de una migración.
- **Solución**: un fichero Java suelto lanzado con `java -cp <spring-security-crypto.jar>:<spring-jcl.jar> H.java` que imprime `new BCryptPasswordEncoder().encode("admin1234")` (el hash es `$2a$10$...`; el `$` no molesta a Flyway, que solo sustituye `${...}`).
- **Regla general**: la wiki debe decir que el hash de una migración se genera con `BCryptPasswordEncoder` (con la orden de arriba o un test temporal) y que se copia al SQL; un hash distinto en cada ejecución es normal.

## 2.1 Módulo trabajador · La arquitectura común no dice dónde va el cifrado ni el reloj

- **Qué pasó**: el servicio de dominio tiene que cifrar contraseñas (BCrypt, librería de Spring Security) y calcular «hoy» (CC-02); `domain` solo puede importar `shared.util`, `shared.exception` y `@Service`, y para probar «hoy» hace falta poder fijar la fecha.
- **Causa**: `comun/back/arquitectura.md` (tabla «Quién importa de quién» y paquetes de `shared`) no dice dónde van las utilidades de cifrado ni cómo se inyecta la hora.
- **Solución**: `shared.util.ContrasenaUtil` (métodos estáticos `cifrar` y `coincide` sobre `BCryptPasswordEncoder`, que el dominio puede importar) y un `@Bean java.time.Clock` en `shared.config.ClockConfig`, inyectado por constructor en el servicio (`Clock.fixed` en los tests). `domain` solo usa `java.time` y `shared.util`, así que ArchUnit sigue pasando.
- **Regla general**: la wiki debe listar `ContrasenaUtil` entre las clases de `shared.util` y decir que el «hoy» del dominio sale de un `Clock` inyectado, nunca de `LocalDate.now()`.

## 2.1 Módulo trabajador · Contraseña en claro y contraseña cifrada en el servicio

- **Qué pasó**: el modelo `Trabajador` guarda el hash, pero el alta y la modificación reciben la contraseña en claro; no queda claro qué campo del modelo lleva qué.
- **Causa**: la wiki no dice cómo viaja una contraseña entre el controller, el servicio y el modelo.
- **Solución**: `Trabajador.contrasena` es siempre el hash; los métodos `crear(datos, contrasena)` y `modificar(id, datos, contrasena)` del servicio reciben la contraseña en claro como parámetro aparte y el servicio la cifra (en la modificación, vacía o nula conserva el hash anterior). El id y la fecha de alta de `datos` se ignoran.
- **Regla general**: la wiki debe decir que el modelo nunca guarda una contraseña en claro y que lo en claro viaja en un parámetro propio hasta el servicio que cifra.

## 2.1 Módulo trabajador · Un ejemplo de la spec choca con otro de la spec

- **Qué pasó**: en tests, probar «34567890V es válido» dando de alta ese DNI falla si en el mismo test ya existe un trabajador con él.
- **Causa**: es un detalle de los tests, no de la wiki: el ejemplo de la spec solo es válido si no hay duplicados.
- **Solución**: los tests usan `45678901G` para altas válidas (letra comprobada con el algoritmo: `45678901 % 23 = 4 → G`) y `34567890V` solo tras borrar a quien lo tenía; los inválidos son `34567890A` y `3456789V`.
- **Regla general**: al escribir tests con DNI hay que calcular la letra (`TRWAGMYFPDXBNJZSQVHLCKE`[número % 23]); no inventarla.

## 2.1 Módulo trabajador · Los errores de unicidad se devuelven juntos y los de DNI inválido antes

- **Qué pasó**: la spec da un mensaje por campo; si el alta repite email y DNI a la vez, devolver solo el primero obliga al usuario a corregir de uno en uno.
- **Causa**: `comun/back/arquitectura.md#validación-y-errores` dice que una `BusinessRuleException` lleva una lista de mensajes pero no cuándo juntarlos.
- **Solución**: `TrabajadorServiceImpl` lanza `DNI_INVALIDO` (formato o letra) antes de consultar la base y, después, junta `EMAIL_DUPLICADO` y `DNI_DUPLICADO` en una sola excepción con los dos mensajes.
- **Regla general**: la wiki debe decir que las reglas de negocio independientes entre sí (campos distintos) se comprueban todas y se devuelven en la misma excepción, para que el formulario las muestre a la vez.

## 2.2 Módulo trabajador, caso de uso y API · Los tests de controller en Spring Boot 4 y MockMvc

- **Qué pasó**: los imports de Boot 3 no compilan: `@WebMvcTest` ya no está en `org.springframework.boot.test.autoconfigure.web.servlet` ni `@MockBean` existe. Además `status().isUnprocessableEntity()` está obsoleto.
- **Causa**: `comun/back/arquitectura.md` solo dice qué dependencias de test llevar (`spring-boot-starter-webmvc-test`) pero no cómo se escribe un test de un controller.
- **Solución**: `@WebMvcTest(XController.class)` de `org.springframework.boot.webmvc.test.autoconfigure`, `MockMvc` con `@Autowired` y el caso de uso con `@MockitoBean` de `org.springframework.test.context.bean.override.mockito`; el `422` se comprueba con `status().isUnprocessableContent()`. El slice carga el `GlobalExceptionHandler` (es un `@RestControllerAdvice`) pero no las `@Configuration`, así que no hace falta base de datos.
- **Regla general**: la wiki debe dar un test de controller de ejemplo con estos imports y decir que el `GlobalExceptionHandler` entra solo en el slice, para probar de paso el envoltorio y los `400`/`422`.

## 2.2 Módulo trabajador, caso de uso y API · `@Hidden` no vale para un parámetro de `*HttpApi` y la sesión llega como atributo

- **Qué pasó**: `@Hidden` de OpenAPI no se puede poner en un parámetro (`annotation interface not applicable to this kind of declaration`), y el `DELETE` necesita el id del trabajador conectado sin que salga como parámetro de la API en la documentación.
- **Causa**: la wiki habla de «las anotaciones de OpenAPI» en `*HttpApi` pero no dice cuáles ni cómo llega a un controller quién está conectado (`shared.security` es solo «la firma de los JWT»).
- **Solución**: `@Parameter(hidden = true) @RequestAttribute(SesionActual.ATRIBUTO) SesionActual sesion` en el método de la interfaz `TrabajadorHttpApi`. `shared.security` lleva `SesionActual(TipoUsuario, long idUsuario)` con la constante `ATRIBUTO`, el `enum TipoUsuario` y la interfaz `ComprobadorUsuario`; el filtro de sesión pone la `SesionActual` en la petición y el controller la lee con `@RequestAttribute` y pasa solo `idUsuario` al caso de uso (el caso de uso no conoce HTTP). Las anotaciones de rutas, `@Valid` y `@RequestBody` van en la interfaz y funcionan igual al implementarla (`@RequestMapping("/api/Trabajador")` también a nivel de interfaz).
- **Regla general**: la wiki debe decir que la identidad de quien llama llega al controller por un atributo de la petición (`SesionActual` de `shared.security`), que las anotaciones de Spring MVC y de Bean Validation van en `*HttpApi` y que un parámetro que no es del cliente se oculta con `@Parameter(hidden = true)`.

## 2.2 Módulo trabajador, caso de uso y API · Un campo obligatorio con mínimo no puede usar `@NotBlank` + `@Size(min)`

- **Qué pasó**: con la contraseña vacía en el alta salían dos mensajes («Escribe la contraseña» y «La contraseña debe tener al menos 8 caracteres»), y la spec (ESC-11) pide solo el primero; en la modificación hay que admitir la vacía.
- **Causa**: `comun/back/arquitectura.md` da la tabla de `code` por anotación pero no que varias anotaciones sobre un mismo campo dan un mensaje cada una; `@Size(min = 8)` falla con la cadena vacía.
- **Solución**: el mínimo se expresa con `@Pattern(regexp = "^(|.{8,100})$", message = "...")`, que acepta la vacía y deja que `@NotBlank` (solo en el alta) sea quien la rechace. Así el alta con todo vacío da un único mensaje por campo y la modificación admite la contraseña vacía. `@Email` también acepta la cadena vacía, por lo que el email vacío da solo «Escribe el email». Dos DTO de entrada (`TrabajadorAltaRequest` y `TrabajadorModificacionRequest`).
- **Regla general**: la wiki debe decir que cada campo debe dar un único mensaje (las anotaciones no se solapan: `@NotBlank` para «vacío», las demás aceptan la cadena vacía) y dar el patrón `^(|.{n,m})$` para «mínimo si se escribe».

## 2.2 Módulo trabajador, caso de uso y API · API pública, `Optional` y el filtro de sesión sin importar módulos

- **Qué pasó**: la API pública `leer(id)` devuelve `Optional` pero el servicio lanza `NotFoundException`; y el filtro de `shared` necesita saber si existe un usuario sin importar ningún módulo.
- **Causa**: la wiki describe `<Modulo>ModuleImpl` («llama a los servicios y convierte») pero no cómo traducir un `NotFoundException` a «no existe» ni cómo expone un módulo algo que `shared` consume.
- **Solución**: `TrabajadorModuleImpl.leer` captura `NotFoundException` y devuelve `Optional.empty()`. La clase implementa además la interfaz de `shared.security` `ComprobadorUsuario` (inversión de dependencias: `shared` define lo que necesita, el módulo lo implementa), y `existe` de `CLIENTE` es `false`. El mapper de la capa `application` es `internal.application.mapper.TrabajadorResumenMapper`.
- **Regla general**: la wiki debe decir que las interfaces que `shared` necesita de los módulos las define `shared` y las implementa la capa `application` de cada módulo, y que una API pública que devuelve `Optional` traduce `NotFoundException` en la capa `application`.

## Fase 2 · Módulo `sesion` · Un módulo solo puede usar de otro lo que está expuesto (`dto` no lo está por defecto)

- **Qué pasó**: el test de Spring Modulith (`ApplicationModules.verify()`) falló al crear `sesion`: «Module 'sesion' depends on non-exposed type `trabajador.dto.TrabajadorResumen`», aunque la arquitectura común dice que la API pública de un módulo es `<Modulo>Module` **y los records de su paquete `dto`**.
- **Causa**: `comun/back/arquitectura.md` dice que `dto` es API pública, pero no dice que para Spring Modulith solo es API pública el paquete base del módulo: cualquier subpaquete (también `dto`) es interno salvo que se exponga.
- **Solución**: `package-info.java` en `<modulo>.dto` con `@NamedInterface("dto")` (`org.springframework.modulith.NamedInterface`).
- **Regla general**: la wiki debe decir que el paquete `dto` de cada módulo lleva un `package-info.java` con `@NamedInterface("dto")`, y la plantilla/ejemplo de módulo (y el tema `comun/back/crud/`) debe incluirlo desde el principio.

## Fase 2 · Filtro de sesión · Un `Filter` con `@Component` entra en los `@WebMvcTest` y los rompe

- **Qué pasó**: (evitado antes de que ocurriera) `@WebMvcTest` carga los beans `Filter` y `MockMvc` los aplica: un `SesionFilter` con `@Component` obligaba a cada test de controller a simular `JwtService` y `ComprobadorUsuario`, y devolvía `401` en todos los tests existentes.
- **Causa**: `comun/back/arquitectura.md` pone los filtros en `shared.filter` pero no dice cómo registrarlos ni cómo afecta a los tests de los controllers.
- **Solución**: `SesionFilter` es una clase normal (sin `@Component`) y la registra una `@Configuration` (`shared.config.SesionFilterConfig`) con un `FilterRegistrationBean` (patrón `/*`; el propio filtro decide en `shouldNotFilter` qué rutas son de `/api` y cuáles públicas). Los `@WebMvcTest` no cargan `@Configuration` ni el filtro; el filtro se prueba aparte con `MockMvcBuilders.standaloneSetup(...).addFilters(...)`.
- **Regla general**: los filtros de `shared.filter` no son `@Component`; se registran en un `FilterRegistrationBean` de `shared.config` y se prueban con `standaloneSetup`.

## Fase 2 · Filtro de sesión · El `ObjectMapper` de Boot 4 es el de Jackson 3

- **Qué pasó**: para escribir el `401` con el envoltorio desde el filtro hace falta un `ObjectMapper`; en Boot 4 el bean es `tools.jackson.databind.ObjectMapper` (Jackson 3), no `com.fasterxml.jackson.databind.ObjectMapper`, aunque las anotaciones (`@JsonInclude`) siguen en `com.fasterxml.jackson.annotation` y `jjwt-jackson` trae Jackson 2.
- **Causa**: la wiki no dice nada de Jackson 3 en Boot 4.
- **Solución**: el filtro inyecta `tools.jackson.databind.ObjectMapper`; en los tests, `tools.jackson.databind.json.JsonMapper.builder().build()`.
- **Regla general**: `comun/back/arquitectura.md` debe avisar de que en Boot 4 el mapper es de `tools.jackson` y las anotaciones, de `com.fasterxml.jackson.annotation`.

## Fase 2 · Cookie de sesión · Constante compartida y cookie sin caducidad

- **Qué pasó**: el nombre de la cookie `sesion` lo necesitan el filtro (`shared`) y el controller del módulo `sesion`, y la wiki no dice dónde viven las constantes de seguridad compartidas; además `GET /api/Sesion` y los controllers necesitan devolver una cookie, lo que obliga a un `ResponseEntity` en vez del `ApiResponse` plano.
- **Causa**: `comun/back/arquitectura.md` solo habla de «la firma de los JWT» en `shared.security` y de controllers que devuelven `ApiResponse`.
- **Solución**: `shared.security.SesionCookie.NOMBRE`; `JwtService` (HS256, sin `exp`) en `shared.security`; el controller devuelve `ResponseEntity<ApiResponse<...>>` con `Set-Cookie` construido con `ResponseCookie` (`httpOnly`, `sameSite("Strict")`, `path("/")`, sin `maxAge`; al salir, `maxAge(Duration.ZERO)`).
- **Regla general**: documentar que `shared.security` contiene `JwtService`, `SesionActual`, `TipoUsuario`, `ComprobadorUsuario` y las constantes de la cookie, y que un controller que toca cabeceras devuelve `ResponseEntity<ApiResponse<T>>`.

## Fase 2 · Smoke test y prueba con `curl` · El SQL de los DAO y el filtro funcionaron a la primera; el único fallo fue un jar viejo

- **Qué pasó**: la primera vez que se lanzó `just test-online-fast` con la app arrancada todas las rutas de `/api` daban `404` `NO_ENCONTRADO` y `/v3/api-docs` salía con `"paths":{}`. No era un error del código: `just start` arranca el jar que dejó el último `just build`, que era de la fase 1 (sin controllers). Tras `just build` + `just stop` + `just start` todo funcionó, y todos los escenarios probados con `curl` (ESC-02, 07, 08, 11, 13, 14, 15, 18, 20, 22, 23, 24, 25, 26, 27, además de 09, 10, 16, 17, `401` con token manipulado o de un trabajador ya borrado, `404` de recurso y de ruta, JSON roto) dieron el estado y los mensajes exactos de la spec. El SQL de `TrabajadorDaoImpl` (listar ordenado, buscar por email y por DNI, insertar con `GENERATED_KEYS`, actualizar, borrar) y las migraciones de Flyway no necesitaron ningún arreglo.
- **Causa**: `banco/comun/compilar-y-arrancar.md` no avisa de que `start` no compila: arranca el jar que haya en `target/`, así que tras cambiar código del back hay que repetir `just build`, `just stop` y `just start`. Un back que arranca con un jar viejo parece un fallo de rutas.
- **Solución**: ninguna en el código; se recompiló y se reinició.
- **Regla general**: la wiki debe decir que, tras cambiar código, el orden es `just stop`, `just build`, `just start` (`start` no compila), y que un `404` generalizado en `/api` o un `paths` vacío en `/v3/api-docs` indican un jar viejo.

## Fase 2 · Smoke test y prueba con `curl` · El smoke test se escribe con `curl` y `grep`, sin `jq`

- **Qué pasó**: la receta `test-online-fast` necesita comprobar el estado HTTP y trozos del cuerpo (`"nombre":"Administrador"`, ausencia de `contrasena`), y `jq` no tiene por qué estar instalado en la máquina de otra persona, de la CI o de la VM.
- **Causa**: ni `k-just` ni la wiki dicen cómo se escribe un smoke test ni qué herramientas se pueden suponer; solo que empieza con `exigir_app_arrancada` y no arranca la app.
- **Solución**: `scripts/test-online-fast.sh` usa solo `curl` y `grep`: un jar de cookies en `.run/` (se borra al acabar con `trap`), `curl -w '%{http_code}'` para el estado, una función `comprobar` que cuenta los fallos y sale con 1 si alguno falla. Cubre: `401` sin cookie, entrar, `GET /api/Sesion`, `GET /api/Trabajador` sin `contrasena`, salir y `401` tras salir. Es solo lectura (no crea datos), así que se puede repetir sin limpiar.
- **Regla general**: un smoke test de `test-online-fast` usa solo `curl` y `grep`, no crea ni borra datos, guarda la cookie en `.run/` y sale con distinto de 0 si algo falla.

## 3.1 `api/` de sesión y trabajador, y `core/auth` · La plantilla de `api/` forma el plural con `s` y no hay hueco para el campo que solo se manda

- **Qué pasó**: al generar `trabajador-api.ts` con las plantillas, `get__Entidad__s()` da `getTrabajadors()` (y `getLineaPedidos()`, `getCategorias` bien por casualidad). Además la plantilla del modelo solo conoce campos «calculados» opcionales (`fechaAlta?`), pero el trabajador tiene un campo que es lo contrario: se manda pero la API nunca lo devuelve (`contrasena?`).
- **Causa**: `comun/front/crud/templates/` (`__entidad__-api.ts`, su `.spec.ts` y el `-listado.ts`) usan `get__Entidad__s` y la tabla de huecos de `crud/TEMA.md` no tiene ningún hueco para el plural en PascalCase (`__Entidades__` es el título del listado, con tildes y espacios: «Líneas de pedido»). El modelo no dice que un campo opcional también puede ser de solo escritura.
- **Solución**: se sustituyó a mano `get__Entidad__s` por `getTrabajadores` en los tres ficheros que lo usan (api, spec y, en la tarea del CRUD, el listado). En `trabajador.model.ts` se añadió `contrasena?: string` con un comentario que dice que solo se manda.
- **Regla general**: la wiki debe tener un hueco propio para el plural en PascalCase (por ejemplo `__EntidadesPascal__` → `Trabajadores`, `LineasPedido`) y usarlo en `get__Entidades..__()`; el método del listado se llama `get<Plural>()`. En el modelo, los campos opcionales son de dos clases: calculados (solo llegan de la API: `id`, `fechaAlta`) y de solo escritura (solo se mandan: `contrasena`).

## 3.1 `api/` de sesión y trabajador, y `core/auth` · La wiki no dice cómo se hace `core/auth` con una cookie `HttpOnly`

- **Qué pasó**: `comun/front/arquitectura.md` (sección `core/`) solo dice que `core/auth` tiene «la sesión», los dos guards y el interceptor, y que el login no es un caso especial para el interceptor. Con una cookie `HttpOnly` esto no basta: al recargar la página el front no sabe si hay sesión, y el interceptor, tal como está descrito, mandaría a `/entrar` el `401` normal de `GET /api/Sesion` (el que usa el guard para preguntar), en un bucle de redirecciones.
- **Causa**: la página no describe ni la API de `SesionService` ni el momento en que se pregunta quién está conectado, ni qué ruta excluye el interceptor.
- **Solución**: `core/auth/sesion-service.ts` con dos señales de solo lectura, `sesion` (`Sesion | null`) y `cargada` (si ya se ha preguntado), y `cargar()` (async; `GET /api/Sesion`, y `null` con cualquier error, también `401`), `entrar()` (devuelve el `Observable` de la API, con un `tap` que guarda la sesión, para que el login muestre los `422`), `salir()` (async: llama a la API, deja `null` aunque falle y navega a `/`) y `olvidar()` (deja `null` sin llamar a la API). `authGuard` y `loginGuard` son `async`: si `cargada()` es `false` esperan a `cargar()` y después deciden (`UrlTree` a `/entrar` o a `/panel`, no `navigate`). `authInterceptor` ante un `401` cuya URL **no empieza por `/api/Sesion`** llama a `olvidar()` y navega a `/entrar`, y siempre re-lanza el error con `throwError` para que lo vea quien llamó.
- **Regla general**: `comun/front/arquitectura.md` (`core/`) debe contar esa API de `SesionService`, que la sesión se pregunta una sola vez con `GET /api/Sesion` (la cookie `HttpOnly` no se puede leer) antes del primer guard, que los guards devuelven `UrlTree`, y que el interceptor excluye la ruta de la sesión para no entrar en bucle (corrige la frase «el login no es un caso especial para el interceptor»: lo que se excluye es `/api/Sesion`, no el login). Tests: se prueban con `useValue` de `SesionService` (señales y `vi.fn()`), y para los de `navigateByUrl` se espía el `Router` con `vi.spyOn(...).mockResolvedValue(true)`.

## 3.2 Portada, entrar al panel, marco y bienvenida · La wiki pide una `mlt-tarjeta` en el login y no dice qué forma tiene el marco

- **Qué pasó**: `comun/front/arquitectura.md` (sección `common/`) dice que `login` es «una `mlt-tarjeta` con dos `mlt-campo-edicion` y un botón», pero `shared/ui` no tiene `mlt-tarjeta` (la fase 1 solo creó los componentes que necesita un CRUD). Tampoco dice cómo se coloca el marco (cabecera arriba o dentro del contenido del sidenav), si lleva `mlt-mensajes`, ni qué lleva el menú de opciones sin funcionalidad.
- **Causa**: la sección `common/` es una lista de una línea por componente, sin código ni decisiones.
- **Solución**: el login es un `mlt-pagina` con `mlt-titulo`, un `<form novalidate>` (con `(submit)` que hace `preventDefault`, para que Enter envíe) y dos `mlt-campo-edicion` con `[formField]`; los botones «Cancelar» (`routerLink="/"`) y «Entrar» (`type="submit"`). El marco (`main-layout`) pone `mlt-cabecera` (un `mat-toolbar`) arriba a todo el ancho y debajo un `mat-sidenav-container` con `mat-sidenav mode="side" opened disableClose` (menú fijo, sin versión móvil) y, en `mat-sidenav-content`, el `<router-outlet />` y un `mlt-mensajes` (`mensajes` es una señal que por ahora nadie rellena). La cabecera inyecta `SesionService.sesion` (`common/` puede importar de `core/`) y enseña `sesion().nombre`. El menú es un `mat-nav-list` con un `<a mat-list-item>` por opción y un `<button mat-list-item>` para «Salir» (que no navega); «Trabajadores» lleva `routerLinkActive` con `[activated]` para marcarla.
- **Regla general**: `common/` debe decir que el login no necesita `mlt-tarjeta` (o que se crea en `shared/ui` si se quiere), que el marco coloca la cabecera fuera del sidenav, que en móvil el menú sigue fijo en un prototipo y que lleva su `mlt-mensajes`. Para las opciones desactivadas del menú: `<a mat-list-item [disabled]="true">` (ver la entrada siguiente).

## 3.2 Portada, entrar al panel, marco y bienvenida · `aria-disabled="true"` escrito a mano en un `mat-list-item` no sale en el DOM

- **Qué pasó**: la spec (RUI-03) y la tarea piden las opciones desactivadas con `aria-disabled="true"`; al escribir el atributo estático en `<a mat-list-item aria-disabled="true">` el test no lo encontraba en el DOM.
- **Causa**: `MatListItem` tiene un `host: { '[attr.aria-disabled]': 'disabled' }`, que machaca el atributo estático de la plantilla con `null` mientras `disabled` sea `false`. La wiki no habla de las opciones desactivadas de un menú.
- **Solución**: se usa el input de Material, `<a mat-list-item [disabled]="true">`, que pone `aria-disabled="true"` y la clase de desactivado; además una clase propia (`menu-lateral__opcion--desactivada`: `opacity: .38`, `pointer-events: none`) para el gris y para que no reaccione al ratón. Sin `routerLink`, un `<a>` sin `href` no navega ni recibe el foco.
- **Regla general**: `comun/front/arquitectura.md` (`common/menu-lateral`) debe decir que una opción desactivada se hace con `[disabled]="true"` del `mat-list-item` y no con `aria-disabled` estático, y que los atributos estáticos que Material enlaza en su `host` no se pueden sobrescribir desde la plantilla.

## 3.2 Portada, entrar al panel, marco y bienvenida · La página provisional del CRUD se pone con el mismo nombre que la definitiva

- **Qué pasó**: la tarea manda crear `trabajador.routes.ts` «con una página provisional que la tarea siguiente sustituye», pero el fichero de rutas de las plantillas ya apunta a `./__entidad__-listado/__entidad__-listado`.
- **Causa**: la wiki no dice cómo se encadenan tareas cuando el marco necesita una ruta que aún no existe.
- **Solución**: se crea `features/trabajador/paginas/trabajador.routes.ts` idéntico al de la plantilla y un `trabajador-listado/trabajador-listado.ts` provisional (solo el título «Trabajadores») con el mismo nombre de clase y de carpeta que el definitivo, para que la generación del CRUD lo sobrescriba sin tocar las rutas.
- **Regla general**: al generar un CRUD con las plantillas, sobrescribir `paginas/<entidad>-listado/` y `<entidad>.routes.ts` es normal; si ya existen provisionales, que tengan los mismos nombres que las plantillas.

## 3.3 CRUD de trabajadores con las plantillas · Un campo opcional de solo escritura (`contrasena?`) rompe `[formField]="formulario.contrasena"`

- **Qué pasó**: con el modelo `Trabajador` (`contrasena?: string`) como tipo del `linkedSignal`, `ng build` falla en el `.html` del detalle: `TS2722: Cannot invoke an object which is possibly 'undefined'` y `TS2322: Type 'MaybeFieldTree<string | undefined, ...>' is not assignable to type 'Field<string, ...>'` en `[formField]="formulario.contrasena"`. En Signal Forms, el campo opcional de un modelo es un `MaybeFieldTree`, que puede ser `undefined`, y no se puede enlazar a un control.
- **Causa**: el tema CRUD (`TEMA.md`, `ADR-03`, plantilla `__entidad__-detalle.ts`) da por hecho que el tipo del `linkedSignal` del formulario es el modelo `<Entidad>` tal cual, y que los opcionales son solo `id` y los calculados (que no se editan). No contempla un campo opcional que sí se edita (de solo escritura).
- **Solución**: en `trabajador-detalle.ts` se exporta `type TrabajadorFormulario = Trabajador & { contrasena: string }` y el `linkedSignal` es de ese tipo; los tests (`nueva`, `vacio` y el `it.each` con `Partial<TrabajadorFormulario>`) usan el mismo tipo para poder hacer `componente.trabajador.set(...)`. El modelo de `api/` sigue con `contrasena?` (un solo modelo, ADR-03).
- **Regla general**: el tema CRUD debe decir que el tipo del formulario es el modelo con los campos editables obligatorios (`type <Entidad>Formulario = <Entidad> & { campoSoloEscritura: string }`) cuando el modelo los declara opcionales, y la plantilla `__entidad__-detalle.ts` y `.spec.ts` deben llevar ese tipo con un `// CAMPOS` para los campos de solo escritura. ADR-03 («un solo modelo») sigue valiendo para `api/`.

## 3.3 CRUD de trabajadores con las plantillas · El campo de solo escritura sale siempre vacío en edit (el `linkedSignal`)

- **Qué pasó**: RUI-12 pide la contraseña siempre vacía, también en edit. La plantilla hace `() => this.recurso.value()?.data ?? { nombre: '' }`, que en edit devolvería lo que diga la API tal cual y, con un modelo que tiene más campos, en new/edit-sin-cargar deja campos `undefined` (no `''`).
- **Causa**: la plantilla solo cubre «todos los campos vacíos en new, lo que dice la API en edit»; no hay caso para un campo que la API no devuelve y debe ser `''` siempre, ni para el estado de edit mientras carga.
- **Solución**: `() => ({ nombre: '', apellidos: '', dni: '', email: '', ...this.recurso.value()?.data, contrasena: '' })`: los valores vacíos de partida, encima lo que devuelve la API y al final la contraseña forzada a `''`. Así, en modo new y en edit antes de que llegue la respuesta, todos los campos son `''` (nunca `undefined`), y la contraseña no depende de lo que mande la API.
- **Regla general**: la plantilla del detalle debe usar este patrón (`{ ...vacíos, ...this.recurso.value()?.data, <soloEscritura>: '' }`) en vez de `?? { ... }`, y decir que los campos de solo escritura se fuerzan a `''` ahí. Los tests: «en edit la contraseña sale vacía» (el modelo y `input[type="password"].value`) y «en edit con la contraseña vacía sí guarda y manda `contrasena: ''`».

## 3.3 CRUD de trabajadores con las plantillas · Validadores: los textos de la spec, validadores que no se repiten y validadores según el modo

- **Qué pasó**: (1) la plantilla trae `required` + `maxLength` con los textos «El nombre es obligatorio» / «...no puede tener más de 100 caracteres»; la spec pide «Escribe el nombre», «Escribe los apellidos», «Escribe el DNI», «El DNI no es válido», «Escribe el email», «El email no es válido», «Escribe la contraseña» y «La contraseña debe tener al menos 8 caracteres» (y no pide máximos). (2) ESC-11 (todo vacío) exige exactamente cinco mensajes: se temía que un DNI vacío diera también «El DNI no es válido» (`pattern`) y la contraseña vacía el de la longitud. (3) «Escribe la contraseña» solo vale en new; en edit la vacía se permite.
- **Causa**: la plantilla sugiere `required` + `maxLength` con textos de producto y el tema no dice (a) que los textos los fija la especificación, (b) qué hace cada validador de Signal Forms con un valor vacío, ni (c) cómo se hace un validador que depende del modo.
- **Solución**: `required`, `pattern(/^\d{8}[A-Z]$/)`, `email` y `minLength(8)` de `@angular/forms/signals` con los textos de la spec. Comprobado en el código de Angular 22 y con test: `pattern`, `email` y `minLength` **no dan error con el valor vacío**, solo `required`, así que no se duplican mensajes (ESC-11 sale con sus cinco). El validador por modo se hace dentro del esquema de `form()`, que se ejecuta una vez y `modo` es fijo: `if (this.modo === 'new') { required(p.contrasena, {...}); }`. Se quita `maxLength` (la spec no lo pide) y se pone el `pattern` solo en formato; la letra del DNI la comprueba el back.
- **Regla general**: el tema CRUD debe decir que los textos de los validadores son los de la especificación de cada CRUD (no los del ejemplo), que en Signal Forms solo `required` falla con vacío (por eso un campo opcional con formato lleva solo `pattern`/`email`/`minLength`), que un validador que depende del modo se escribe con un `if` dentro del esquema de `form()`, y la plantilla debería traer un ejemplo comentado de `pattern`, `email` y `minLength` además de `required`/`maxLength`. El test de «todo vacío» debe comprobar la lista completa de mensajes (en orden de los campos).

## 3.3 CRUD de trabajadores con las plantillas · Texto de la confirmación de baja, título con dos campos y huecos que faltan (icono, fecha, nota)

- **Qué pasó**: la plantilla (y el ejemplo) preguntan `¿Dar de baja ${x.nombre}?` / «Esto no se puede deshacer.»; la spec (P-06) pide «¿Dar de baja a Carmen Soler?» / «Se borrará el trabajador. Esto no se puede deshacer.». Además: el listado de la plantilla lleva `icono="inventory_2"` (el de producto) sin hueco; `mlt-columna` tiene un atributo `fecha` que ni la plantilla ni la wiki usan; no hay componente para la nota «Déjala vacía para no cambiarla»; y la spec (P-05) pone «Fecha de alta» **encima** de los campos mientras que la plantilla la pone después.
- **Causa**: la plantilla del detalle tiene el texto de la pregunta fijo y marca solo `// CAMPOS: el campo que identifica la entidad`; el tema no dice que el texto es de la especificación. No hay hueco `__icono__`, y `shared/ui` no tiene un componente de nota/ayuda (RUI-11).
- **Solución**: ``titulo = `¿Dar de baja a ${trabajador.nombre} ${trabajador.apellidos}?` `` y el texto de la spec; en el listado `icono="badge"` y `<mlt-columna campo="fechaAlta" titulo="Fecha de alta" fecha />` (con `dd/MM/yyyy`, comprobado en el test del listado); la nota es un `<p class="nota">` con un `styles` propio del componente (`font: var(--mat-sys-body-small)`, color `--mat-sys-on-surface-variant`); en el detalle, `mlt-campo-lectura` de «Fecha de alta» va el primero, como en el wireframe.
- **Regla general**: la plantilla del detalle debe sacar la pregunta de baja de la especificación (dos `// CAMPOS`: el título y el texto), la tabla de huecos debe tener `__icono__` (el icono de Material del listado), el tema debe documentar `fecha`/`numerico`/`destacada` de `mlt-columna` y qué hacer con una nota o ayuda bajo un campo (un componente `mlt-nota` en `shared/ui` o una clase global), y debe decir que el orden de los campos y datos del detalle es el del wireframe de la especificación.

## 3.3 CRUD de trabajadores con las plantillas · Plural `getTrabajadores`, tests que pasan a la primera y lo que sí hubo que tocar en las plantillas

- **Qué pasó**: sin novedad respecto a la entrada 3.1 (`get__Entidad__s` → `getTrabajadores`, se sustituyó en el listado antes del resto de huecos): la sustitución con `sed` de los siete huecos sale bien a la primera y compila, **salvo** el campo opcional editable (ver arriba). Los tres `.spec.ts` (api, listado y detalle) pasan sin cambios de mecánica (`await fixture.whenStable()` de la plantilla del detalle y `await TestBed.inject(ApplicationRef).whenStable()` del api corregido en la 3.1); 101 tests en verde (21 ficheros). `ng build` también.
- **Causa**: las plantillas están bien pensadas; los `// CAMPOS` son demasiados (unos 15 solo en el `detalle.spec.ts`) y hay que borrarlos a mano a la vez que se rellenan.
- **Solución**: se rellenaron todos los `CAMPOS` y se añadieron los tests que pedía la tarea: columnas del listado y fecha `dd/MM/yyyy`; `it.each` de DNI/email/contraseña inválidos en new; mensajes de «todo vacío» (cinco); contraseña corta en edit; contraseña vacía en edit sí guarda; baja con el texto de la spec y baja propia (VAL-12, `422` que no cierra).
- **Regla general**: la receta «Generar un CRUD nuevo con las plantillas» debería traer un `sed` (o un script en `crud/scripts/`) que sustituya los huecos de contenido y de nombres de ficheros (incluido el plural PascalCase), y una comprobación final `grep -rn "CAMPOS\|__" src/app/features/<entidad>` para no dejar ninguno; y los tests de detalle deberían traer, además del validador de ejemplo, un `it.each` para los demás validadores.

## 3.4 Comprobar la fase · Un `401` esperado de `GET /api/Sesion` sale como error en la consola del navegador

- **Qué pasó**: el recorrido completo (portada, entrar, Trabajadores, detalle, Salir) funciona a la primera con el back real, pero la consola del navegador muestra siempre un `[ERROR] Failed to load resource ... 401 (Unauthorized) @ /api/Sesion`: es el `GET /api/Sesion` que hace el guard/`SesionService.cargar()` al abrir `/entrar` sin sesión.
- **Causa**: es el contrato (`banco/comun/api.md`: «`401` si no hay sesión válida») y el navegador pinta en rojo cualquier 4xx aunque el front lo capture. La wiki no avisa de que ese `401` es esperado.
- **Solución**: ninguna en el código (el front ya lo trata como «sin sesión»). Se deja tal cual.
- **Regla general**: la wiki (tema CRUD/escenarios e2e y `comun/front/arquitectura.md#core/auth`) debe decir que el `401` de `GET /api/Sesion` sin sesión es esperado y no cuenta como error de consola en los tests; o, si se quiere una consola limpia, que la comprobación de sesión use un endpoint que devuelva `200` con `data: null`.

## 4.1 Probar el acceso al panel · `GET /api/Sesion` sin sesión responde 200 con `data: null` (antes 401) para no tener errores en la consola

- **Qué pasó**: al abrir `/entrar` (o `/panel`) sin sesión, el front pregunta quién está conectado con `GET /api/Sesion` y el back respondía `401`; Chrome pinta cualquier 4xx como `[ERROR] Failed to load resource ... 401` en la consola, y la fase pide recorridos sin `console.error` ni `4xx` que el escenario no provoque (ver también la entrada 3.4).
- **Causa**: la wiki (`banco/comun/api.md`, `comun/front/arquitectura.md#core/auth`) define «preguntar si hay sesión» como una ruta protegida que da `401`; para una pregunta que es normal hacer sin sesión eso convierte un estado esperado en un error de red.
- **Solución**: `SesionFilter` deja pasar `GET /api/Sesion` aunque no haya sesión válida (sin `SesionActual` en la petición) y `SesionController.leer` responde `200` con `data: null` si el atributo no está (`@RequestAttribute(required = false)`); el resto de `/api` sigue dando `401` `NO_AUTENTICADO`. El front no cambia de comportamiento (`cargar()` ya dejaba `null` con `data: null`); se ajusta el tipo de `SesionApi.leer` a `ApiResponse<Sesion | null>`. Tests: `SesionFilterTest`, `SesionControllerTest`, `sesion-service.spec.ts` y el smoke test (`GET /api/Sesion` sin cookie -> 200 con `"data":null`).
- **Regla general**: una consulta que el cliente hace en condiciones normales sin estar autenticado («¿quién soy?») no responde `401`, sino `200` con `data: null`; los `4xx` se reservan para lo que de verdad es un fallo, porque el navegador los pinta como errores de consola y eso ensucia (y hace fallar) los recorridos y los tests e2e. El filtro de sesión deja pasar esa ruta y el controller decide. `comun/api.md` y `banco/comun/api.md` deben decir `200` con `data: null` en `GET /api/Sesion`.

## 4.1 Probar el acceso al panel · Resultado por escenario

- **ESC-01** pasa (título «Panel de Banco Mislata», frase «Elige una opción del menú para empezar.», «Administrador» arriba y menú con las siete opciones).
- **ESC-02** pasa («No hay ningún trabajador con ese email», sigue en `/entrar`; el único error de consola es el 422 que provoca el escenario).
- **ESC-26** pasa («La contraseña no es correcta», el email se conserva; 422 provocado).
- **ESC-27** pasa (los dos mensajes, «Escribe el email» y «Escribe la contraseña», sin llamar al back).
- **ESC-03** pasa («Hazte cliente» y «Entrar» desactivados; pulsarlos aun forzando el clic no cambia de página).
- **ESC-04** pasa (Clientes, Bloqueados, Límites, Bancos y Mis datos con `aria-disabled="true"`; pulsarlas no navega ni da mensajes).
- **ESC-05** pasa («Cancelar» lleva a la portada).
- **ESC-21** pasa («Salir» lleva a `/`; ir a `/panel` lleva a «Entrar al panel»).
- **RN-07/RES-07** pasa (recargar dentro de `/panel` mantiene la sesión).
- Arreglado en este recorrido: solo lo del `401` de `GET /api/Sesion` (primera entrada de arriba); tras el arreglo no queda ningún `console.error` ni `4xx` que los escenarios no provoquen.

## 4.2 Probar el CRUD de trabajadores · `mat-form-field` no ocupa el ancho del diálogo y los botones de la confirmación salen pegados

- **Qué pasó**: al recorrer el CRUD en el navegador todo se cumplía, pero con el diálogo del detalle abierto los campos (`mlt-campo-edicion`) salían con el ancho por defecto de Material (unos 210 px) y el email se cortaba («carmen@bancomislata.»); y en el diálogo de confirmación de la baja «Cancelar» y «Aceptar» salían pegados.
- **Causa**: `mlt-campo-edicion` ponía `:host { width: 100% }` pero el `mat-form-field` de dentro no hereda ese ancho; `mat-dialog-actions` no lleva separación entre botones propios (`button[boton]`); y el diálogo se abría sin ancho, así que medía lo que midiera su contenido. La wiki (tema CRUD y `comun/front/arquitectura.md#ui`) no dice nada del ancho del diálogo ni de la separación de los botones de un diálogo.
- **Solución**: `mat-form-field { width: 100% }` en los estilos de `campo-edicion.ts`; `mat-dialog-actions { gap: 1rem; padding: 0 }` en `confirmacion.ts`; `width: '32rem'` (con `maxWidth: '90vw'`) al abrir el detalle en `trabajador-detalle-service.ts`.
- **Regla general**: la wiki debe decir que `mlt-campo-edicion` pone su `mat-form-field` al 100 % del contenedor, que los servicios de diálogo fijan un `width` razonable (el diálogo no debe depender de su contenido) y que los botones de `mat-dialog-actions` llevan `gap`. Y que los textos largos (emails) se comprueban en el navegador, no solo en el test.

## 4.2 Probar el CRUD de trabajadores · Resultado por escenario

Recorrido con `playwright-cli` (sesión propia, headless) con la app arrancada; datos de partida: Luis y Carmen dados de alta desde el propio CRUD y sus fechas de alta cambiadas por SQL (`update trabajador set fecha_alta=...`) solo para ESC-06; Luis conectado para ESC-20. Los únicos `4xx` y `console.error` son los `422` que provocan ESC-08, ESC-15, ESC-20, ESC-22, ESC-23 y ESC-24 (ESC-09, 10, 11, 16, 17 y 25 se paran en el front, sin llamar al back); no hay `5xx`.

- **ESC-06** pasa (orden por apellidos Administrador Banco Mislata, Luis Martínez, Carmen Soler; fechas `dd/MM/yyyy`; la respuesta de `GET /api/Trabajador` y de `GET /api/Trabajador/{id}` no lleva `contrasena`).
- **ESC-07** pasa (el diálogo se cierra sin mensaje y Carmen sale con 34567890V, su email y la fecha de alta 21/12/2026).
- **ESC-08** pasa («Ya hay un trabajador con ese email», lo escrito conservado, el listado sigue con los mismos trabajadores).
- **ESC-09** pasa («El email no es válido», sin llamar al back).
- **ESC-10** pasa («La contraseña debe tener al menos 8 caracteres»).
- **ESC-11** pasa (exactamente los cinco mensajes, en el orden de los campos).
- **ESC-22** pasa («El DNI no es válido» del back, el diálogo sigue con lo escrito).
- **ESC-23** pasa («Ya hay un trabajador con ese DNI», con un email distinto para aislar el mensaje).
- **ESC-12** pasa (Cancelar vuelve al listado sin cambios; al volver a abrir el alta, los campos salen vacíos).
- **ESC-13** pasa (apellidos «Soler Ruiz», fecha de alta 15/09/2026 intacta, y Carmen sigue entrando con `carmen2026`: 200 en `POST /api/Sesion`).
- **ESC-14** pasa (después entra con `nuevaclave26` (200) y `carmen2026` da 422).
- **ESC-15** pasa («Ya hay un trabajador con ese email», lo escrito conservado, Carmen sigue con su email).
- **ESC-16** pasa; **ESC-17** pasa; **ESC-24** pasa; **ESC-25** pasa (cada uno con su mensaje y sin cambiar nada en la base de datos).
- **ESC-18** pasa (el listado queda sin Carmen y se vuelve a dar de alta una con `carmen@bancomislata.es`).
- **ESC-19** pasa (Cancelar en la confirmación vuelve al detalle de Carmen, que sigue en el listado).
- **ESC-20** pasa (conectado como Luis: se cierra la confirmación, el detalle sigue abierto con «No puedes darte de baja a ti mismo» y, al recargar, Luis sigue en el listado y conectado).
- **R-11 a R-15, RUI-11, RUI-12** pasan (listado visible detrás del diálogo, «Guardar» cierra sin mensaje y el listado sale al día, la confirmación solo lleva la pregunta con «Cancelar» y «Aceptar» y sin `mlt-mensajes`, la contraseña sale vacía en edit y la fecha de alta y la nota solo en edit).
- Arreglado en este recorrido: solo lo cosmético de arriba (ancho de los campos y del diálogo, separación de botones de la confirmación); `just test-offline-fast` sigue en verde (102 tests del front y los del back). La base de datos queda solo con el Administrador.

## Llevado a la wiki

Rutas relativas a `agents_wiki/`. `crud-front` es `comun/front/crud/` (`TEMA.md`, `ADR.md`, `templates/`, `scripts/generar-crud.sh`, `examples/producto/` y `examples/base/`) y `crud-back` es `comun/back/crud/` (`TEMA.md`, `ADR.md`, `examples/base/` y `examples/trabajador/`). Comprobado al escribirlo: las plantillas de `crud-front`, generadas con `generar-crud.sh` para otra entidad, compilan (`ng build`) y pasan sus tests sin tocar nada; sustituidos los huecos por los del trabajador, solo difieren de `banco/front` en las líneas marcadas `CAMPOS`; y `examples/producto/` (las plantillas con sus `CAMPOS` resueltos) compila y pasa sus tests en un proyecto Angular 22 copia de `banco/front`.

- **1.1 · Starters de Spring Boot 4**: `comun/back/arquitectura.md#dependencias-de-un-back-nuevo` (ya estaba, de la fase 1) y `crud-back/TEMA.md#qué-hay-que-tener-antes`.
- **1.1 · Fábricas de `ApiResponse`, `ResultMessage` y `Resultado`**: `comun/back/arquitectura.md#validación-y-errores` (ya estaba) y su código en `crud-back/examples/base/.../shared/util/`.
- **1.1 · `GlobalExceptionHandler` y `handleExceptionInternal`**: `comun/back/arquitectura.md#validación-y-errores` (ya estaba) y su código y test en `crud-back/examples/base/`.
- **1.1 · Tests de arquitectura con la tabla**: `comun/back/arquitectura.md#tests-de-arquitectura` (ya estaba, ahora enlaza el ejemplo completo) y `ArquitecturaTest` y `BancoApplicationTests` en `crud-back/examples/base/` y `crud-back/TEMA.md#tests`.
- **1.2 · `ng new` y `mlt-app`**: `comun/front/arquitectura.md#crear-el-proyecto` (ya estaba) y `crud-front/TEMA.md#qué-hay-que-tener-antes`.
- **1.2 · Código de `result-message.ts`, `api-response.ts` y `api.ts`**: `crud-front/examples/base/` (todo `util/`, `api/api.ts` con su spec y `shared/ui/`, copiados del código real) y `crud-front/TEMA.md#qué-hay-que-tener-antes`; `comun/front/arquitectura.md#util` enlaza ahí. `mensajesError()` y su caso sin envoltorio ya estaban en `comun/front/arquitectura.md#api`.
- **1.2 · Tema de Material, proxy y test de Signal Forms**: `comun/front/arquitectura.md#styles` y `#proxy-de-la-api` (ya estaban) y `crud-front/examples/base/src/app/util/formulario.spec.ts`.
- **1.3 · `<button boton>` es CSS global**: `comun/front/arquitectura.md#ui` (ya estaba) y `crud-front/examples/base/src/styles/s04_components/_boton.scss`.
- **1.3 · Filas de `mlt-tabla` dentro de `mlt-recurso` y los `any`**: `comun/front/arquitectura.md#ui` (ya estaba) y su código en `crud-front/examples/base/`.
- **1.3 · `mlt-mensajes` con `string` suelto y alias con guion de `mlt-titulo`**: `comun/front/arquitectura.md#ui` y `#mlt-mensajes` (ya estaban).
- **1.3 · La × de `mlt-dialogo` cierra con `false`**: `comun/front/arquitectura.md#ui` (ya estaba) y `crud-front/TEMA.md` (el servicio del detalle convierte `undefined` en `false`).
- **1.3 · `util/fecha.ts`**: `comun/front/arquitectura.md#util` (ya estaba) y `crud-front/TEMA.md` (`fecha` en `mlt-columna`, `mlt-campo-lectura`) y `examples/base/`.
- **1.3 · `httpResource` en los tests: `whenStable` y no `TestBed.tick()`**: `crud-front/TEMA.md#tests`, la plantilla `__entidad__-api.spec.ts` y `examples/producto/.../producto-api.spec.ts`, ya corregidos.
- **1.4 · `( ... &)` deja `just start` colgado**: `banco/comun/compilar-y-arrancar.md` (ya estaba, con las tres reglas de un `start.sh`). Fuera de `agents_wiki`: la misma regla debería estar en la plantilla de `~/.claude/skills/k-just/`, que la wiki no gestiona.
- **1.4 · MariaDB en Docker**: `banco/comun/compilar-y-arrancar.md#mariadb-en-docker` (ya estaba).
- **2.1 · Hash BCrypt de una migración**: `comun/back/arquitectura.md#contraseñas-fechas-y-migraciones` (ya estaba) y `crud-back/TEMA.md#la-migración`.
- **2.1 · Cifrado y reloj**: `comun/back/arquitectura.md#el-módulo-shared` y `#contraseñas-fechas-y-migraciones` (ya estaban) y `crud-back/TEMA.md#el-servicio-reglas-de-negocio-y-unicidad`; `ContrasenaUtil` y `ClockConfig` en `crud-back/examples/base/`.
- **2.1 · Contraseña en claro y cifrada**: `comun/back/arquitectura.md#contraseñas-fechas-y-migraciones` (ya estaba) y `crud-back/TEMA.md#los-dto-y-el-mapper` y `#el-servicio-reglas-de-negocio-y-unicidad`.
- **2.1 · Ejemplos de DNI de la spec que chocan**: `comun/back/arquitectura.md#contraseñas-fechas-y-migraciones` (la letra se calcula, ya estaba) y `crud-back/TEMA.md#el-servicio-reglas-de-negocio-y-unicidad`.
- **2.1 · Errores de unicidad juntos y el DNI inválido antes**: `comun/back/arquitectura.md#validación-y-errores` (ya estaba), `crud-back/TEMA.md#el-servicio-reglas-de-negocio-y-unicidad` y ADR-02 de `crud-back/ADR.md`.
- **2.2 · Tests de controller en Boot 4**: `comun/back/arquitectura.md#tests` (ya estaba) y `crud-back/TEMA.md#tests` con `TrabajadorControllerTest` en `examples/trabajador/`.
- **2.2 · `@Hidden` y la sesión como atributo**: `comun/back/arquitectura.md#autenticación-y-sesión` (ya estaba) y `crud-back/TEMA.md#httpapi-y-controller`.
- **2.2 · `@NotBlank` + `@Size(min)`**: `comun/back/arquitectura.md#validación-y-errores` (ya estaba) y `crud-back/TEMA.md#los-dto-y-el-mapper`; dos DTO de entrada en ADR-01 de `crud-back/ADR.md`.
- **2.2 · API pública, `Optional` y el filtro sin importar módulos**: `comun/back/arquitectura.md#autenticación-y-sesión` y `#validación-y-errores` (ya estaban) y `crud-back/TEMA.md#api-pública-del-módulo`.
- **Fase 2 · `dto` no es público para Modulith**: `comun/back/arquitectura.md#módulos` y `#árbol` (ya estaban) y `crud-back/TEMA.md#api-pública-del-módulo`; `package-info.java` en `crud-back/examples/trabajador/`.
- **Fase 2 · Un `Filter` con `@Component` rompe los `@WebMvcTest`**: `comun/back/arquitectura.md#autenticación-y-sesión` (ya estaba).
- **Fase 2 · `ObjectMapper` de Jackson 3**: `comun/back/arquitectura.md#dependencias-de-un-back-nuevo` (ya estaba).
- **Fase 2 · Constante compartida y cookie sin caducidad**: `comun/back/arquitectura.md#autenticación-y-sesión` (ya estaba) y `banco/back/seguridad.md#la-sesión-del-trabajador`.
- **Fase 2 · Un jar viejo parece un fallo de rutas**: `comun/back/arquitectura.md#tests` y `banco/comun/compilar-y-arrancar.md#recetas` (ya estaban) y `crud-back/TEMA.md#probar-la-aplicación-arrancada`.
- **Fase 2 · El smoke test con `curl` y `grep`**: `banco/comun/compilar-y-arrancar.md#recetas` (ya estaba, actualizado con el `200` de `GET /api/Sesion`) y `crud-back/TEMA.md#probar-la-aplicación-arrancada`.
- **3.1 · Plural con `s` y campo de solo escritura en el modelo**: hueco `__EntidadesPascal__` en las plantillas y en la tabla de huecos de `crud-front/TEMA.md#huecos-de-las-plantillas`; las tres clases de campos opcionales en `crud-front/TEMA.md#api-servicio-y-modelo` y ADR-03 y ADR-05 de `crud-front/ADR.md`.
- **3.1 · `core/auth` con una cookie `HttpOnly`**: `comun/front/arquitectura.md#core` (ya estaba, corregido para el `200` con `data: null` de la entrada 4.1).
- **3.2 · Marco, login sin `mlt-tarjeta`**: `comun/front/arquitectura.md#common` (ya estaba).
- **3.2 · `aria-disabled` en `mat-list-item`**: `comun/front/arquitectura.md#common` (ya estaba).
- **3.2 · Página provisional con los nombres de la plantilla**: `crud-front/TEMA.md#generar-un-crud-nuevo-con-las-plantillas` (paso 3: el script sobrescribe).
- **3.3 · Campo opcional de solo escritura rompe `[formField]`**: ADR-05 de `crud-front/ADR.md`, `crud-front/TEMA.md#campos-de-solo-escritura` y el tipo `<Entidad>Formulario` en las plantillas del detalle y su test.
- **3.3 · El campo de solo escritura sale vacío en edit**: ADR-05, `crud-front/TEMA.md#campos-de-solo-escritura` y el `linkedSignal` de las plantillas (`{ vacíos, ...API, soloEscritura: '' }`).
- **3.3 · Validadores: textos de la spec, solo `required` falla con vacío y por modo**: ADR-02 de `crud-front/ADR.md` y `crud-front/TEMA.md#validadores`; las plantillas llevan los comentarios y un `it.each` de ejemplo.
- **3.3 · Pregunta de la baja, icono, `fecha`, nota y orden de campos**: `crud-front/TEMA.md#reglas-de-pantalla` (textos y orden de la especificación; `fecha`, `numerico` y `destacada` de `mlt-columna`; la nota como `<p class="nota">`), hueco `__icono__` y el `CAMPOS` de la pregunta de la baja en las plantillas.
- **3.3 · Plural, tests a la primera y los `CAMPOS`**: `crud-front/scripts/generar-crud.sh` (sustituye los huecos de contenido y de nombres, incluido el plural, y lista los `CAMPOS` y los huecos sin sustituir), `crud-front/TEMA.md#generar-un-crud-nuevo-con-las-plantillas` y `#marcadores-campos`.
- **3.4 · El `401` esperado sale en la consola**: sustituida por la 4.1: `comun/front/arquitectura.md#core` ya no dice que haya un `401` esperado.
- **4.1 · `GET /api/Sesion` sin sesión responde `200` con `data: null`**: ADR-06 de `comun/ADR.md`, `comun/api.md#preguntar-quién-está-conectado` y `#errores`, `comun/back/arquitectura.md#autenticación-y-sesión`, `comun/front/arquitectura.md#core`, y en el banco `banco/comun/api.md#sesion`, ADR-02 de `banco/back/ADR.md`, `banco/back/seguridad.md`, `banco/front/arquitectura.md` y `banco/comun/compilar-y-arrancar.md`.
- **4.1 · Resultado por escenario**: `banco/comun/e2e.md#qué-escenarios-se-recorrieron`.
- **4.2 · Ancho del diálogo y botones pegados**: `comun/front/arquitectura.md#ui` (ancho de `mlt-campo-edicion`, `width` de los servicios de diálogo, `gap` en `mat-dialog-actions`), `crud-front/TEMA.md#reglas-de-pantalla`, la plantilla `__entidad__-detalle-service.ts` (`width: '32rem'`) y `crud-front/examples/base/` (`campo-edicion.ts` y `confirmacion.ts` con los arreglos).
- **4.2 · Resultado por escenario**: `banco/comun/e2e.md#qué-escenarios-se-recorrieron` y `#datos-de-partida`.
