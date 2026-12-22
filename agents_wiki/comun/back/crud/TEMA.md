---
description: "Cómo se hace un CRUD (mantenimiento) en el back de Spring Boot de todas las aplicaciones: qué hay que tener antes, los ficheros de cada capa de un módulo, la migración de Flyway, DTO de entrada con Bean Validation y sus mensajes, reglas de negocio y unicidad con BusinessRuleException, JdbcClient, caso de uso transaccional, HttpApi y controller, los tests de servicio, de controller y de arquitectura, y cómo probarlo con la aplicación arrancada; con el módulo trabajador como ejemplo"
---

# CRUD en el back

Un CRUD es la funcionalidad que lista una entidad y permite darla de alta, leerla, modificarla y borrarla. En el back es un **módulo de negocio** (o parte de uno) con las cinco operaciones de [Operaciones de un CRUD](../../api.md#operaciones-de-un-crud) sobre `/api/<Entidad>`. Todos se hacen igual, siguiendo [la arquitectura del back](../arquitectura.md) (capas, objetos de cada capa, errores, transacciones y tests); esta página cuenta cómo se aplica a un CRUD, en qué orden se escribe y con qué tropiezos. El front del mismo CRUD está en [CRUD en el front](../../front/crud/TEMA.md).

Los ejemplos son del módulo `trabajador` de una aplicación llamada `banco` (paquete raíz `com.fpmislata.banco`): un CRUD con campos de texto, una contraseña que solo se guarda cifrada, un DNI con regla propia, unicidad de dos campos y un borrado con una regla (no borrarse a sí mismo). Lo que es específico de esa entidad lo dice el texto.

## Ficheros del tema

- [TEMA.md](TEMA.md): esta página.
- [ADR.md](ADR.md): las decisiones del tema (dos DTO de entrada, unicidad en el servicio y en la tabla).
- [examples/base/](examples/base/): **lo que tiene que existir antes** de escribir el primer CRUD de la aplicación: el módulo `shared` (envoltorio, mensajes, excepciones y su manejador, `Clock`, `ContrasenaUtil`, `DniUtil`, `SesionActual`), la clase principal, `application.properties` y los tests de arquitectura.
- [examples/trabajador/](examples/trabajador/): el módulo `trabajador` entero con sus tests, copiado del código real (`src/main`, `src/test` y la migración `V1__trabajador.sql`).

No hay plantillas con huecos: cada capa depende de los campos, de las validaciones y de las reglas de la entidad, y un hueco por campo no ahorra nada. Se copia el módulo de ejemplo, se renombra (`Trabajador` → la entidad, `trabajador` → el módulo y la tabla) y se cambian los campos y las reglas siguiendo [Pasos](#pasos). Un script de sustitución (como el del [front](../../front/crud/TEMA.md#generar-un-crud-nuevo-con-las-plantillas)) solo se justificaría si se repitiera mucho.

## Qué hay que tener antes

El back del proyecto tiene que existir ya con lo común. Si es la primera vez, se copia de [examples/base/](examples/base/) y se crea el `pom.xml` con las dependencias de [Dependencias de un back nuevo](../arquitectura.md#dependencias-de-un-back-nuevo) (Spring Boot 4, con los starters nuevos):

| Qué | Dónde (bajo `com.fpmislata.<aplicacion>`) | Para qué |
|-----|-------------------------------------------|----------|
| [`shared/util/`](examples/base/src/main/java/com/fpmislata/banco/shared/util/) | `ApiResponse`, `ResultMessage`, `Severity`, `Resultado`, `ContrasenaUtil` y `DniUtil` | El envoltorio de las respuestas, los mensajes con sus fábricas, el cifrado (BCrypt de `spring-security-crypto`) y la comprobación de la letra de un DNI, NIE o CIF |
| [`shared/exception/`](examples/base/src/main/java/com/fpmislata/banco/shared/exception/) | `InvalidRequestException`, `NotFoundException`, `BusinessRuleException` y `GlobalExceptionHandler` | Un estado por excepción y el único sitio que las traduce a una respuesta |
| [`shared/config/ClockConfig.java`](examples/base/src/main/java/com/fpmislata/banco/shared/config/ClockConfig.java) | `@Bean Clock` | El «hoy» del dominio, que los tests fijan |
| [`shared/security/`](examples/base/src/main/java/com/fpmislata/banco/shared/security/) | `SesionActual`, `TipoUsuario`, `ComprobadorUsuario` | Quién llama, para las operaciones que lo necesitan (el borrado). El filtro y el JWT están en [Autenticación y sesión](../arquitectura.md#autenticación-y-sesión) |
| [`shared/package-info.java`](examples/base/src/main/java/com/fpmislata/banco/shared/package-info.java) | `@ApplicationModule(type = Type.OPEN)` | `shared` es un módulo abierto |
| [`src/main/resources/`](examples/base/src/main/resources/application.properties) | `application.properties` con puerto, `spring.datasource.*` y `spring.flyway.enabled=true` | Base de datos y migraciones |
| [`src/test/`](examples/base/src/test/java/com/fpmislata/banco/) | `ArquitecturaTest` y `BancoApplicationTests` (Modulith), más los tests de `shared` | Los límites de las capas y de los módulos |
| MariaDB con Flyway | Una base creada y accesible con el usuario de `application.properties` | Las migraciones crean las tablas al arrancar |

## Ficheros de un CRUD

Para una entidad `Trabajador` en el módulo `trabajador` (paquetes relativos a `com.fpmislata.banco.trabajador`):

| Capa | Fichero | Qué lleva |
|------|---------|-----------|
| (recursos) | `db/migration/V<n>__trabajador.sql` | La tabla y sus índices únicos ([migración](#la-migración)) |
| `internal.domain.model` | [`Trabajador`](examples/trabajador/src/main/java/com/fpmislata/banco/trabajador/internal/domain/model/Trabajador.java) | Un `record` con todos los campos (el `id` y los calculados, `Long` y nulos hasta que se guardan) |
| `internal.domain.repository` | [`TrabajadorRepository`](examples/trabajador/src/main/java/com/fpmislata/banco/trabajador/internal/domain/repository/TrabajadorRepository.java) | Interfaz: `listar`, `buscarPorId`, `buscarPor<Campo único>`, `crear`, `modificar`, `borrar`; devuelve modelos, nunca entidades |
| `internal.domain.service` | [`TrabajadorService`](examples/trabajador/src/main/java/com/fpmislata/banco/trabajador/internal/domain/service/TrabajadorService.java) y [`impl/TrabajadorServiceImpl`](examples/trabajador/src/main/java/com/fpmislata/banco/trabajador/internal/domain/service/impl/TrabajadorServiceImpl.java) | Las reglas de negocio ([reglas](#el-servicio-reglas-de-negocio-y-unicidad)); recibe el repositorio y el `Clock` por constructor |
| `internal.persistence.entity` | [`TrabajadorEntity`](examples/trabajador/src/main/java/com/fpmislata/banco/trabajador/internal/persistence/entity/TrabajadorEntity.java) | `record` con las columnas, sin anotaciones |
| `internal.persistence.dao` | [`TrabajadorDao`](examples/trabajador/src/main/java/com/fpmislata/banco/trabajador/internal/persistence/dao/TrabajadorDao.java) y [`impl/TrabajadorDaoImpl`](examples/trabajador/src/main/java/com/fpmislata/banco/trabajador/internal/persistence/dao/impl/TrabajadorDaoImpl.java) | El SQL con `JdbcClient` ([acceso a datos](#acceso-a-datos-con-jdbcclient)) |
| `internal.persistence.mapper` | [`TrabajadorEntityMapper`](examples/trabajador/src/main/java/com/fpmislata/banco/trabajador/internal/persistence/mapper/TrabajadorEntityMapper.java) | Entidad ↔ modelo, métodos estáticos |
| `internal.persistence.repository` | [`TrabajadorRepositoryImpl`](examples/trabajador/src/main/java/com/fpmislata/banco/trabajador/internal/persistence/repository/TrabajadorRepositoryImpl.java) | Implementa el repositorio con el DAO y el mapper |
| `internal.usecase` | [`TrabajadorUseCase`](examples/trabajador/src/main/java/com/fpmislata/banco/trabajador/internal/usecase/TrabajadorUseCase.java) | Un método `@Transactional` por operación |
| `internal.controller.dto` | [`TrabajadorAltaRequest`](examples/trabajador/src/main/java/com/fpmislata/banco/trabajador/internal/controller/dto/TrabajadorAltaRequest.java), [`TrabajadorModificacionRequest`](examples/trabajador/src/main/java/com/fpmislata/banco/trabajador/internal/controller/dto/TrabajadorModificacionRequest.java), [`TrabajadorResponse`](examples/trabajador/src/main/java/com/fpmislata/banco/trabajador/internal/controller/dto/TrabajadorResponse.java) | `record`s de entrada con Bean Validation y de salida ([DTO](#los-dto-y-el-mapper)) |
| `internal.controller.mapper` | [`TrabajadorMapper`](examples/trabajador/src/main/java/com/fpmislata/banco/trabajador/internal/controller/mapper/TrabajadorMapper.java) | DTO ↔ modelo |
| `internal.controller` | [`TrabajadorHttpApi`](examples/trabajador/src/main/java/com/fpmislata/banco/trabajador/internal/controller/TrabajadorHttpApi.java) y [`TrabajadorController`](examples/trabajador/src/main/java/com/fpmislata/banco/trabajador/internal/controller/TrabajadorController.java) | El contrato HTTP y su implementación ([HttpApi y controller](#httpapi-y-controller)) |
| Raíz y `dto` | [`TrabajadorModule`](examples/trabajador/src/main/java/com/fpmislata/banco/trabajador/TrabajadorModule.java), [`dto/TrabajadorResumen`](examples/trabajador/src/main/java/com/fpmislata/banco/trabajador/dto/TrabajadorResumen.java) y [`dto/package-info.java`](examples/trabajador/src/main/java/com/fpmislata/banco/trabajador/dto/package-info.java) | **Solo si otros módulos usan este** ([API pública](#api-pública-del-módulo)) |
| `internal.application` | [`TrabajadorModuleImpl`](examples/trabajador/src/main/java/com/fpmislata/banco/trabajador/internal/application/TrabajadorModuleImpl.java) y [`mapper/TrabajadorResumenMapper`](examples/trabajador/src/main/java/com/fpmislata/banco/trabajador/internal/application/mapper/TrabajadorResumenMapper.java) | Idem |
| Tests | [`TrabajadorServiceImplTest`](examples/trabajador/src/test/java/com/fpmislata/banco/trabajador/internal/domain/service/TrabajadorServiceImplTest.java), [`TrabajadorControllerTest`](examples/trabajador/src/test/java/com/fpmislata/banco/trabajador/internal/controller/TrabajadorControllerTest.java) y, con API pública, [`TrabajadorModuleImplTest`](examples/trabajador/src/test/java/com/fpmislata/banco/trabajador/internal/application/TrabajadorModuleImplTest.java) | [Tests](#tests) |

Un CRUD que no es consumido por otro módulo **no tiene** `<Modulo>Module`, `dto/` ni `application/`. Los de `trabajador` existen porque el módulo `sesion` comprueba credenciales con él y el filtro de sesión le pregunta si un trabajador existe; no forman parte del CRUD.

## Pasos

En este orden, que es el de las dependencias (de dentro afuera) y deja el proyecto compilando después de cada capa:

1. **Leer la especificación**: campos y sus tipos, cuáles se calculan en el back (el `id`, la fecha de alta), validaciones con sus **textos exactos** y su orden, reglas de negocio con sus mensajes y el campo al que pertenecen, qué lista el listado y en qué orden, y qué pasa al borrar.
2. **Migración** de Flyway ([la migración](#la-migración)).
3. **Modelo** del dominio y sus interfaces: `domain.model`, `domain.repository` y `domain.service` (con el Javadoc de qué se ignora y qué se lanza).
4. **Servicio** (`domain.service.impl`) con todas las reglas, y su test con un repositorio en memoria. Se puede escribir y probar sin base de datos ni HTTP.
5. **Persistencia**: entidad, mapper, DAO con su SQL, implementación del repositorio.
6. **Caso de uso**: un método `@Transactional` por operación.
7. **HTTP**: DTO de entrada y de salida, mapper, `*HttpApi` y `*Controller`, y su test de controller.
8. **API pública** del módulo, si otro módulo la necesita, con su `@NamedInterface("dto")`.
9. `mvn test` (incluye los tests de arquitectura y el de Modulith) y, con la aplicación arrancada, [la prueba con `curl`](#probar-la-aplicación-arrancada).

## La migración

`src/main/resources/db/migration/V<n>__<tabla>.sql`, con la `V` mayúscula y **dos guiones bajos**. Una migración ya aplicada no se edita: un cambio es una migración nueva. Ejemplo ([V1__trabajador.sql](examples/trabajador/src/main/resources/db/migration/V1__trabajador.sql)):

```sql
CREATE TABLE trabajador (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    nombre     VARCHAR(100) NOT NULL,
    ...
    fecha_alta DATE         NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_trabajador_email UNIQUE (email),
    CONSTRAINT uk_trabajador_dni UNIQUE (dni)
);
```

- Nombres de tabla y de columna en `snake_case` y en singular, como la entidad (`fecha_alta` ↔ `fechaAlta`).
- **Un índice único por cada campo que no puede repetirse**, con nombre `uk_<tabla>_<campo>`. Es la última barrera contra dos altas simultáneas; el mensaje de usuario lo da el servicio (ADR-02 de [ADR.md](ADR.md)).
- Los datos iniciales (un usuario para entrar la primera vez) son otra migración (`V2__..._inicial.sql`) con un `INSERT`. Su contraseña es un hash BCrypt, no el texto: se genera con `BCryptPasswordEncoder` y se copia ([cómo](../arquitectura.md#contraseñas-fechas-y-migraciones)). La fecha de alta del día de la instalación es `CURRENT_DATE`.
- Los límites de longitud de la tabla (`VARCHAR(100)`) y los de las anotaciones del DTO (`@Size(max = 100)`) coinciden.

## Los DTO y el mapper

Los DTO de entrada son `record` con **Bean Validation**, y en cada anotación el `message` es **el texto de la especificación**: el `GlobalExceptionHandler` lo copia tal cual al `ResultMessage` de un `400` ([tabla de `code`](../arquitectura.md#validación-y-errores)). Reglas:

- **Un único mensaje por campo.** `@NotBlank` es la única anotación que rechaza el vacío; `@Email`, `@Size` y `@Pattern` aceptan la cadena vacía. Un campo obligatorio con formato lleva `@NotBlank` y el formato (`@Email`); con todo vacío sale solo «Escribe el email». Un **mínimo que solo cuenta si se escribe algo** no es `@Size(min = 8)` (falla con la cadena vacía y añade un segundo mensaje) sino `@Pattern(regexp = "^(|.{8,100})$", message = "...")`.
- **Dos DTO de entrada** cuando el alta y la modificación no validan lo mismo (ADR-01 de [ADR.md](ADR.md)): en el ejemplo, la contraseña es obligatoria en el alta (`@NotBlank` más el `@Pattern`) y opcional en la modificación (solo el `@Pattern`; vacía o ausente conserva la anterior). Si validan lo mismo, uno solo, `<Entidad>Request`.
- **El DTO de entrada no tiene `id` ni campos calculados**: si el cliente los manda, Jackson los ignora (no hay campo donde ponerlos). El `id` de la modificación es el de la ruta.
- **El DTO de salida nunca lleva lo que no se debe ver** (la contraseña, ni siquiera cifrada): `TrabajadorResponse` no tiene el campo. El `id` y las fechas van en él (`Long`, `LocalDate`: Jackson escribe `yyyy-MM-dd`).
- Lo que Bean Validation comprueba es el **formato** de la petición. Lo que necesita el estado de los datos o un algoritmo (la letra de un DNI, que algo no esté repetido) es una regla de negocio y va en el servicio.
- El mapper del controller (`final class` con constructor privado y métodos estáticos) tiene `toModel(request)` por cada DTO de entrada, `toResponse(modelo)` y `toResponse(lista)`. `toModel` deja a `null` lo que no viene del cliente (el `id`, los calculados y la contraseña); una contraseña en claro viaja **aparte**, como parámetro, hasta el servicio, y nunca dentro del modelo ([contraseñas](../arquitectura.md#contraseñas-fechas-y-migraciones)).

## El servicio: reglas de negocio y unicidad

`<Entidad>ServiceImpl` es `@Service`, no tiene `@Transactional` y solo importa `domain`, `shared.util` y `shared.exception`. Recibe el repositorio y el `Clock` por constructor.

- **`leer(id)`**: `repository.buscarPorId(id).orElseThrow(...)` con una `NotFoundException` cuyo mensaje es global (`field` `null`) y `code` `<ENTIDAD>_NO_ENCONTRADO`. `modificar` y `borrar` pasan por ahí, así que un `PUT` o un `DELETE` de uno que no existe son un `404`.
- **`crear(datos, ...)`** ignora el `id` y los calculados de `datos` y los pone el servicio: la fecha de alta es `LocalDate.now(clock)`, **nunca `LocalDate.now()`**. Devuelve lo guardado, con su `id`.
- **`modificar(id, datos, ...)`** lee el actual (`404` si no existe), valida, y guarda con el `id` de la ruta y los calculados **del actual** (la fecha de alta no cambia). Devuelve lo guardado.
- **`borrar(id, ...)`** comprueba las reglas del borrado, lee (`404`) y borra. En el ejemplo, la regla `BORRADO_PROPIO` (no borrarse a sí mismo; `422` con un mensaje global) solo compara el `id` con el de quien llama, así que va antes de leer.
- **Unicidad.** Para cada campo único, `repository.buscarPor<Campo>(valor)` y, si lo que se encuentra **es de otro** (`id` distinto del que se modifica; en el alta no hay `idPropio`), un error `<CAMPO>_DUPLICADO` en ese campo con el texto de la especificación. Modificar sin cambiar el email propio no es un duplicado.
- **Las reglas independientes se juntan.** Si hay varios errores en campos distintos (email y DNI repetidos), se acumulan en una lista y se lanza **una sola** `BusinessRuleException` con todos, para que el formulario los muestre a la vez. Las reglas que hacen inútil seguir (un DNI con la letra mal) se lanzan **antes**, sin consultar la base de datos.
- **El orden de las reglas** lo marca la especificación; el servicio es el único sitio donde se comprueban, para que valgan venga la llamada de un controller o de otro módulo.
- **Contraseña**: en el alta, `ContrasenaUtil.cifrar(contrasena)`; en la modificación, vacía o nula conserva el hash del actual y con valor lo sustituye cifrado. El modelo guarda siempre el hash.
- La letra del DNI la comprueba `DniUtil.isValid` (de `shared.util`, que el dominio puede importar) además del patrón `^\d{8}[A-Z]$`. Al escribir tests con DNI, **la letra se calcula** (`TRWAGMYFPDXBNJZSQVHLCKE`[número % 23]), no se inventa.

## Acceso a datos con `JdbcClient`

Se aplica ADR-05 de [`comun/back/ADR.md`](../ADR.md): SQL a mano, entidades `record` sin anotaciones.

- El DAO (`@Repository`) recibe un `JdbcClient` por constructor y tiene una constante con la lista de columnas. Cada consulta usa **parámetros con nombre** (`WHERE email = :email` con `.param("email", email)`), nunca concatena valores.
- Leer una fila: `.query((rs, n) -> mapear(rs)).optional()`; leer varias: `.list()`. `mapear` rellena la `Entity` a mano; las columnas `DATE` se leen con `rs.getDate("fecha_alta").toLocalDate()`.
- **Insertar** y obtener el id generado: `.update(keys, "id")` con un `GeneratedKeyHolder`, y `keys.getKey().longValue()`. Las fechas se pasan como `java.sql.Date.valueOf(localDate)`.
- **Modificar** no toca los campos calculados (la fecha de alta): el `UPDATE` solo lista los editables.
- El listado lleva un `ORDER BY` fijo con el criterio de la especificación y, al final, el `id` para desempatar.
- `TrabajadorRepositoryImpl.crear` devuelve el modelo con el `id` que ha dado el DAO. No hay lógica en el repositorio ni en el mapper.
- No hay tests de los DAO: su SQL se prueba con la aplicación arrancada ([probar](#probar-la-aplicación-arrancada)).

## Caso de uso

`<Entidad>UseCase` es `@Service` y tiene **un método `@Transactional` por operación** (listar, leer, crear, modificar, borrar), que solo delega en el servicio (ADR-04 de [`comun/back/ADR.md`](../ADR.md)). Parece un paso de más en un CRUD, pero es donde se abre la transacción y donde se junta todo lo de una operación que toque a más de un servicio o módulo. Recibe lo que hace falta del contexto HTTP ya extraído (el `idUsuario` de quien llama, un `long`), nunca la petición. No llama a otro caso de uso.

## HttpApi y controller

`<Entidad>HttpApi` es una **interfaz** (API first, ADR-02 de [`comun/back/ADR.md`](../ADR.md)) con `@Tag(name = "<Entidad>")`, `@RequestMapping("/api/<Entidad>")` y una operación por método con `@Operation(summary)` y `@GetMapping`, `@PostMapping`, `@PutMapping` o `@DeleteMapping`; `@Valid @RequestBody` y `@PathVariable("id")` van en la interfaz y funcionan igual al implementarla. El controller (`@RestController`) la implementa, llama al caso de uso y convierte con el mapper:

| Método | Ruta | Devuelve en `data` |
|--------|------|--------------------|
| `listar()` | `GET /api/<Entidad>` | `List<<Entidad>Response>` |
| `leer(id)` | `GET /api/<Entidad>/{id}` | `<Entidad>Response` |
| `crear(request)` | `POST /api/<Entidad>` | La entidad creada |
| `modificar(id, request)` | `PUT /api/<Entidad>/{id}` | La entidad modificada |
| `borrar(id, ...)` | `DELETE /api/<Entidad>/{id}` | `null`: `ApiResponse.of((Void) null)` |

- Todas devuelven `ApiResponse<T>` con `ApiResponse.of(...)`; **no se responde `204`** ([API](../../api.md#respuestas)). No hay `try-catch`: lo traduce el `GlobalExceptionHandler`.
- Una operación que necesita saber quién llama (el borrado) recibe `@Parameter(hidden = true) @RequestAttribute(SesionActual.ATRIBUTO) SesionActual sesion` **en la interfaz** (`@Hidden` no se puede poner en un parámetro): el controller pasa al caso de uso solo `sesion.idUsuario()`.
- Un controller que pone o borra una cookie devuelve `ResponseEntity<ApiResponse<T>>` ([sesión](../arquitectura.md#autenticación-y-sesión)); un CRUD normal no.

## API pública del módulo

Solo si otros módulos usan el de este CRUD: la interfaz `<Modulo>Module` (raíz del módulo), sus records en `dto/` y `<Modulo>ModuleImpl` (`@Service`, en `internal.application`), que llama a los servicios y convierte con su propio mapper. Reglas que han hecho fallar a quien no las sabía:

- **`dto/package-info.java` con `@NamedInterface("dto")`** (`org.springframework.modulith.NamedInterface`) desde el principio: para Spring Modulith solo es API pública el paquete base del módulo y sin eso `ApplicationModules.verify()` falla con «depends on non-exposed type» en cuanto otro módulo usa un `dto`.
- Una operación que devuelve `Optional` traduce la `NotFoundException` del servicio en `Optional.empty()` ahí, en la capa `application`.
- Lo que `shared` necesita de un módulo (el filtro de sesión pregunta si existe un usuario) lo define `shared` como interfaz (`ComprobadorUsuario`) y lo implementa `<Modulo>ModuleImpl`: `shared` no importa ningún módulo.
- El DTO público no lleva lo que el módulo no debe revelar (nunca la contraseña).

## Tests

`mvn test` ejecuta todos. Cada CRUD lleva:

- **Servicio** ([`TrabajadorServiceImplTest`](examples/trabajador/src/test/java/com/fpmislata/banco/trabajador/internal/domain/service/TrabajadorServiceImplTest.java)): unitario, sin Spring, con un **repositorio en memoria** (`FakeRepository` dentro del test, con la misma semántica de «el siguiente id» y de ordenar que la base de datos) y un `Clock.fixed`. Un test por regla: crear guarda con la fecha de hoy y la contraseña cifrada; ignora el `id` y los calculados que vengan en los datos; cada duplicado (email, DNI) y los dos a la vez en una sola excepción; una regla de formato antes que las de unicidad; modificar sin cambiar su propio email no es un duplicado; modificar rechaza el de otro; modificar conserva los calculados y, con contraseña vacía o nula, el hash; leer, modificar y borrar uno que no existe dan `NotFoundException`; borrar libera sus campos únicos; las reglas del borrado. Los mensajes se comprueban con su `code`, su `field` y su `message`.
- **Controller** ([`TrabajadorControllerTest`](examples/trabajador/src/test/java/com/fpmislata/banco/trabajador/internal/controller/TrabajadorControllerTest.java)): `@WebMvcTest(<Entidad>Controller.class)` de `org.springframework.boot.webmvc.test.autoconfigure`, `MockMvc` con `@Autowired` y el caso de uso con `@MockitoBean` de `org.springframework.test.context.bean.override.mockito` (`@MockBean` ya no existe). El slice carga el `GlobalExceptionHandler` pero no las `@Configuration` ni los filtros, así que no hay base de datos y se prueba de paso el envoltorio: el listado y la lectura (nunca la contraseña), la creación (el `id` y los calculados del cuerpo se ignoran, la contraseña pasa aparte), **todo vacío da un `400` con un mensaje por campo y exactamente los de la especificación**, cada formato inválido su `400` y no llama al caso de uso (`verify(useCase, never())`), una regla de negocio es un `422` con el mensaje de su campo (`status().isUnprocessableContent()`: `isUnprocessableEntity()` está obsoleto), un `404` y, en el borrado, que se pasa el `id` de la `SesionActual` (que el test pone con `.requestAttr(SesionActual.ATRIBUTO, ...)`) y que la respuesta lleva `data` a `null`.
- **Arquitectura** ([`ArquitecturaTest`](examples/base/src/test/java/com/fpmislata/banco/ArquitecturaTest.java) y [`BancoApplicationTests`](examples/base/src/test/java/com/fpmislata/banco/BancoApplicationTests.java)): se escriben una vez para la aplicación y los comprueban todos los módulos nuevos sin cambiarlos. ArchUnit traduce la tabla de [Quién importa de quién](../arquitectura.md#quién-importa-de-quién) a reglas «no debe depender de», todas con `.allowEmptyShould(true)`, y Spring Modulith comprueba los límites entre módulos. Un módulo nuevo que se salta una regla falla aquí, no en producción.
- **API pública**, si la hay: un test de `<Modulo>ModuleImpl` con el servicio simulado (`Optional.empty()` si no existe, que no devuelve la contraseña).
- Los DAO no se prueban con tests (ADR-05 de [`comun/back/ADR.md`](../ADR.md)).

## Probar la aplicación arrancada

El SQL, las migraciones y los filtros solo se prueban con todo arrancado (los tests no los cubren). `start` arranca el jar que dejó el último `build` y **no compila**: tras cambiar código, el orden es `just stop`, `just build` y `just start`. Un `404` en todas las rutas de `/api` o un `paths` vacío en `/v3/api-docs` indican un jar viejo (ver [Tests](../arquitectura.md#tests)).

Con `curl` se recorre el CRUD con la cookie de sesión (`-c`/`-b`), comprobando estado y cuerpo: listar, leer, alta correcta, alta con todo vacío (los mensajes de la especificación, uno por campo, con `400`), alta con duplicados (los dos mensajes juntos, `422`), modificación (conserva la fecha de alta y, con contraseña vacía, la contraseña), borrado y borrado de uno que no existe (`404`), y que la contraseña no sale en ninguna respuesta. Un smoke test automático (`test-online-fast`) usa solo `curl` y `grep` (sin `jq`), no crea ni borra datos y sale con un código distinto de 0 si algo falla.
