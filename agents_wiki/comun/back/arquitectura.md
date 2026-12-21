---
description: "Arquitectura de Spring Boot de todas las aplicaciones: monolito modular, módulos, módulo shared, capas, árbol de paquetes, nombres, objetos de cada capa, envoltorio de las respuestas, avisos de una operación correcta, mensajes de RabbitMQ, errores y validación, autenticación y sesión, contraseñas, transacciones, quién importa de quién, tests, versiones y dependencias de un back nuevo, y el tema del CRUD en el back"
---

# Arquitectura del back

Arquitectura **por capas con inversión de dependencias, desplegada como monolito modular** (ADR-01 de [las decisiones](ADR.md)). Sale de [Arquitecturas de software](https://cesguiro.es/doku.php/clase/daw/dws/arquitecturas), que es la «arquitectura limpia» que enlazan los [requisitos no funcionales](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:requisitos-no-funcionales), y de [Monolito modular](https://cesguiro.es/doku.php/clase/daw/dws/modulith), con lo que añaden los requisitos: MariaDB con Flyway, API first con OpenAPI, JWT, API key, validación y RabbitMQ.

## Módulos

La aplicación es un único despliegue (un servidor Java), pero su código se parte en **módulos de negocio**, uno por capacidad (`producto`, `pedido`, `cliente`...). Cada módulo:

- Ofrece a los demás una **API pública**: la interfaz `<Modulo>Module` y los records de su paquete `dto`. Es lo único suyo que pueden importar los otros módulos, y lo llaman desde su capa `usecase`. Dentro del módulo, la implementa su capa `application` (`<Modulo>ModuleImpl`): `usecase` y `application` son las únicas capas que conocen las clases `*Module`, como comprueba `ArquitecturaTest`. Para Spring Modulith solo es API pública el paquete base del módulo: `dto` es un subpaquete y, sin más, se considera interno (`ApplicationModules.verify()` falla con «depends on non-exposed type»). Por eso `dto` lleva un `package-info.java` con `@NamedInterface("dto")` (`org.springframework.modulith.NamedInterface`). Una operación de esa API que puede dar avisos devuelve `Resultado<DTO público>` (ver [Avisos de una operación correcta](#avisos-de-una-operación-correcta)).
- Guarda todo lo demás en `internal`, organizado por capas. Nadie de fuera del módulo importa nada de `internal`.
- Tiene sus propios modelos. Un modelo no tiene campos de tipo de un modelo de otro módulo: guarda su identificador (`Pedido` guarda `clienteId`, no un `Cliente`). Si necesita más datos, su caso de uso los pide a la API pública del módulo dueño.
- Solo toca sus propias tablas.

Lo que es de toda la aplicación y no de un módulo de negocio va en el módulo `shared` (ver [El módulo shared](#el-módulo-shared)).

Los límites los comprueban los tests de arquitectura (ver [Quién importa de quién](#quién-importa-de-quién)). Cómo se escribe un módulo que mantiene una entidad (un CRUD), fichero a fichero, está en [CRUD en el back](crud/TEMA.md).

## El módulo shared

`shared` es un módulo abierto (`@ApplicationModule(type = Type.OPEN)` en su `package-info.java`): no tiene `internal` y los demás módulos pueden importar cualquiera de sus paquetes.

| Paquete | Qué tiene |
|---------|-----------|
| `shared.config` | Las clases `@Configuration` de toda la aplicación: `ClockConfig` (el `Clock`), `SesionFilterConfig` (el registro del filtro de sesión) y, cuando la aplicación use RabbitMQ, `RabbitConfig` |
| `shared.filter` | Los filtros de autenticación: `SesionFilter` (el JWT de la cookie de sesión) y, cuando otra aplicación llame a sus rutas, el de `X-API-Key`, que aún no existe en ninguna (ver [Autenticación y sesión](#autenticación-y-sesión)) |
| `shared.security` | Lo que comparten los filtros y los módulos para la seguridad: `JwtService` (crea y comprueba los JWT), `SesionActual`, `TipoUsuario`, `ComprobadorUsuario` y las constantes de la cookie o la cabecera (`SesionCookie.NOMBRE`) (ver [Autenticación y sesión](#autenticación-y-sesión)) |
| `shared.exception` | `InvalidRequestException`, `NotFoundException`, `BusinessRuleException` y el `GlobalExceptionHandler` (ver [Validación y errores](#validación-y-errores)) |
| `shared.util` | Los tipos comunes de muy bajo nivel, como `util/` en el front: el envoltorio `ApiResponse`, `ResultMessage`, `Severity` y `Resultado` (ver [Avisos de una operación correcta](#avisos-de-una-operación-correcta) y [Validación y errores](#validación-y-errores)) y las utilidades puras que el dominio puede importar, como `ContrasenaUtil` (cifrar y comprobar con BCrypt, ver [Contraseñas, fechas y migraciones](#contraseñas-fechas-y-migraciones)) y `DniUtil` (si un DNI, NIE o CIF es válido) |
| `shared.validation` | Las validaciones comunes a varios módulos, cuando las haya (aún no hay ninguna) |

## Dependencias de un back nuevo

Con Spring Boot 4 los nombres de los starters no son los de Boot 3. Un back nuevo parte de:

| Qué | Dependencia |
|-----|-------------|
| Padre | `spring-boot-starter-parent` 4.x (la última estable) con Java 21 |
| API REST | `spring-boot-starter-webmvc` (no `-web`) y `spring-boot-starter-validation` |
| Base de datos | `spring-boot-starter-jdbc`, `mariadb-java-client` (`runtime`), `spring-boot-starter-flyway` y `flyway-mysql`. Con `flyway-core` solo no se migra |
| Contraseñas y JWT | `spring-security-crypto` y `jjwt-api`, más `jjwt-impl` y `jjwt-jackson` con `scope` `runtime` (Boot no los gestiona: se fija su versión, 0.13) |
| OpenAPI | `springdoc-openapi-starter-webmvc-ui` (la 3.x es la de Boot 4) |
| Módulos | `spring-modulith-starter-core` y el BOM `spring-modulith-bom` (2.x) |
| Tests | `spring-boot-starter-test`, `spring-boot-starter-webmvc-test` (para MockMvc), `spring-modulith-starter-test` y `archunit-junit5` (1.5; su versión se fija) |

Jackson es la 3: el `ObjectMapper` que inyecta Spring es `tools.jackson.databind.ObjectMapper` (en los tests, `tools.jackson.databind.json.JsonMapper.builder().build()`), aunque las anotaciones (`@JsonInclude`...) siguen en `com.fasterxml.jackson.annotation`; `jjwt-jackson` trae además su propio Jackson 2, que no es el de Spring. La lista completa y las versiones exactas de un back real están en su `pom.xml` (el del banco, [/banco/back/pom.xml](/banco/back/pom.xml)).

## Capas de un módulo

```
controller  ──►  usecase  ──►  domain  ◄──  persistence
                                  ▲
                application  ─────┘
```

| Capa | Qué hace | Qué no hace |
|------|----------|-------------|
| `controller` | Lo que entra de fuera de la aplicación: peticiones HTTP y mensajes de RabbitMQ. Valida el formato, convierte, llama a un caso de uso y convierte la respuesta | Reglas de negocio ni acceso a datos |
| `usecase` | Un flujo que inicia alguien de fuera (una persona o, por la API o un mensaje, otra aplicación): comprueba lo propio de ese flujo, como quién puede hacerlo, y llama a los servicios y a la API pública de otros módulos. Abre la transacción (ver [Transacciones](#transacciones)) | Reglas de negocio que valgan para cualquier flujo. No llama a otros casos de uso |
| `application` | `<Modulo>ModuleImpl`: implementa la API pública del módulo para los demás módulos, llama a los servicios y convierte su modelo en el DTO público, también dentro de un `Resultado` | No pasa por los casos de uso ni llama a otros módulos |
| `domain` | El modelo y las reglas de negocio, que se cumplen venga de donde venga la llamada. Define las interfaces de lo que necesita de fuera | No sabe de HTTP, JSON, base de datos ni RabbitMQ |
| `persistence` | Lo que sale de la aplicación: la base de datos, las API de otras aplicaciones y los mensajes que se publican (ADR-03 de [las decisiones](ADR.md)) | Reglas de negocio |

Hay dos caminos hasta los servicios: el de fuera de la aplicación, `Controller → UseCase → Service`, y el de otro módulo, `UseCase → <Otro>Module → <Otro>ModuleImpl → Service`: un módulo solo llama a otro desde su capa `usecase`. Por los dos suben los avisos de una operación correcta dentro de un `Resultado`: por el primero, hasta el controller; por el segundo, hasta el caso de uso que llama, que los junta con los suyos (ver [Avisos de una operación correcta](#avisos-de-una-operación-correcta)). Dentro de un módulo, las dependencias de código apuntan siempre a `domain`: la interfaz es suya y `persistence` la implementa.

## Árbol

El paquete raíz es `com.fpmislata.<aplicacion>`. La clase principal está en él para que Spring encuentre todo lo que cuelga, y cada paquete hijo suyo es un módulo: los de negocio y `shared`. Cada carpeta existe solo si tiene algo.

```
src/
├─ main/
│  ├─ java/com/fpmislata/<aplicacion>/
│  │  ├─ <Aplicacion>Application.java
│  │  ├─ shared/                     módulo abierto con lo de toda la aplicación
│  │  │  ├─ package-info.java        @ApplicationModule(type = Type.OPEN)
│  │  │  ├─ config/                  clases @Configuration (Clock, registro de filtros, RabbitConfig...)
│  │  │  ├─ filter/                  filtros de autenticación (JWT y, si hace falta, X-API-Key)
│  │  │  ├─ security/                JwtService, SesionActual, TipoUsuario, ComprobadorUsuario, constantes
│  │  │  ├─ exception/               excepciones comunes y GlobalExceptionHandler
│  │  │  ├─ util/                    ApiResponse, ResultMessage, Severity, Resultado y utilidades puras
│  │  │  └─ validation/              validaciones comunes
│  │  └─ <modulo>/                   un módulo de negocio, en singular
│  │     ├─ <Modulo>Module.java      API pública del módulo
│  │     ├─ dto/                     records públicos de esa API y su package-info.java con @NamedInterface("dto")
│  │     └─ internal/
│  │        ├─ application/          <Modulo>ModuleImpl
│  │        │  └─ mapper/            DTO público ↔ modelo
│  │        ├─ controller/           <Concepto>HttpApi y <Concepto>Controller
│  │        │  ├─ dto/               records de entrada y salida, HTTP y mensajes
│  │        │  ├─ mapper/            DTO ↔ modelo
│  │        │  ├─ validation/        anotaciones de validación propias del módulo y sus validadores
│  │        │  └─ listener/          métodos @RabbitListener
│  │        ├─ usecase/              <Concepto>UseCase
│  │        ├─ domain/
│  │        │  ├─ model/             modelos y value objects
│  │        │  ├─ service/           interfaces de los servicios
│  │        │  │  └─ impl/           sus implementaciones
│  │        │  ├─ repository/        interfaces de acceso a los datos propios
│  │        │  ├─ client/            interfaces de lo que se pide a otras aplicaciones
│  │        │  └─ sender/            interfaces de los mensajes que se publican
│  │        └─ persistence/
│  │           ├─ repository/        implementan domain/repository
│  │           ├─ dao/               interfaces de los DAO
│  │           │  └─ impl/           sus implementaciones
│  │           ├─ entity/            la forma de los datos almacenados
│  │           ├─ client/            implementan domain/client; sus DTO, en dto/
│  │           ├─ sender/            implementan domain/sender; sus DTO, en dto/
│  │           └─ mapper/            entidad o DTO externo ↔ modelo
│  └─ resources/
│     ├─ application.properties
│     └─ db/migration/               migraciones de Flyway
└─ test/java/com/fpmislata/<aplicacion>/   mismos paquetes, más los tests de arquitectura
```

## Clases y nombres

Los ejemplos son del módulo `producto` de una tienda. Los paquetes son relativos a `com.fpmislata.tienda.producto`.

| Clase | Paquete | Anotación |
|-------|---------|-----------|
| `ProductoModule` | (raíz del módulo) | |
| `ProductoResumen` | `dto` | |
| `ProductoModuleImpl implements ProductoModule` | `internal.application` | `@Service` |
| `ProductoHttpApi` | `internal.controller` | Las de las rutas y las de OpenAPI |
| `ProductoController implements ProductoHttpApi` | `internal.controller` | `@RestController` |
| `ProductoRequest`, `ProductoResponse` | `internal.controller.dto` | |
| `ProductoMapper` | `internal.controller.mapper` | |
| `PedidoEstadoListener` (del módulo `pedido`) | `internal.controller.listener` | `@Component` |
| `ProductoUseCase` | `internal.usecase` | `@Service` |
| `Producto` | `internal.domain.model` | |
| `ProductoService` | `internal.domain.service` | |
| `ProductoServiceImpl` | `internal.domain.service.impl` | `@Service` |
| `ProductoRepository` | `internal.domain.repository` | |
| `ProductoRepositoryImpl` | `internal.persistence.repository` | `@Repository` |
| `ProductoDao` | `internal.persistence.dao` | |
| `ProductoDaoImpl` | `internal.persistence.dao.impl` | `@Repository` |
| `ProductoEntity` | `internal.persistence.entity` | Ninguna: es un `record` que se rellena a mano con `JdbcClient` (ADR-05 de [las decisiones](ADR.md)) |
| `ProductoEntityMapper` | `internal.persistence.mapper` | |

Las dependencias se inyectan **por constructor**, con el tipo de la interfaz y en atributos `final`. Los servicios y los casos de uso son singleton: no guardan datos de una petición.

## Objetos de cada capa

Cada capa es dueña de sus objetos y convierte **la capa que depende de la otra**. `domain` no convierte nada.

| Frontera | Objeto | Dónde se convierte |
|----------|--------|--------------------|
| Entrada HTTP o mensaje → dominio | DTO de `internal.controller.dto` | `internal.controller.mapper` |
| Servicio → caso de uso → controller, si la operación puede dar avisos | `Resultado<T>` de `shared.util`, con el modelo en `valor` | No se convierte: el controller convierte su `valor` |
| Dominio → respuesta HTTP | DTO de `internal.controller.dto`, dentro de `ApiResponse` | `internal.controller.mapper` |
| Dominio ↔ otro módulo | DTO público de `dto`; si la operación puede dar avisos, dentro de un `Resultado<DTO público>` | `internal.application.mapper` |
| Dominio ↔ base de datos | `*Entity` | `internal.persistence.mapper`, usado por el repositorio |
| Dominio ↔ otra aplicación | DTO de `internal.persistence.client.dto` o `internal.persistence.sender.dto` | `internal.persistence.mapper` |

- El modelo del dominio no sale nunca del módulo: ni por la API HTTP ni por la API pública del módulo.
- Dos objetos de capas distintas no se fusionan aunque hoy tengan los mismos campos: cambian por motivos distintos.
- Los DTO son `record` y los mappers, métodos estáticos.

## Entradas

- **API HTTP** ([API First](https://cesguiro.es/doku.php/clase/daw/dws/api_first)): primero se escribe la interfaz `<Concepto>HttpApi` con rutas y respuestas, y el controller la implementa (ADR-02 de [las decisiones](ADR.md)). Todas las rutas empiezan por `/api`, que es lo que nginx pasa al back, seguido del nombre del recurso en singular y PascalCase, como su controller (`ProductoController` → `/api/Producto`, `/api/Producto/7`), como cuenta [la API](../api.md#rutas); las que llaman otras aplicaciones son exactamente las de la especificación. Cada método devuelve el envoltorio `ApiResponse<T>(T data, List<ResultMessage> messages)` de `shared.util`, con el DTO de respuesta en `data` (`ApiResponse<ProductoResponse>`) y los avisos de la operación en `messages`, vacía si no hay ninguno (ADR-05 de [las decisiones comunes](../ADR.md)). Si no devuelve nada, `data` es `null`: `ApiResponse` escribe siempre sus dos campos, también `data` a `null`. Las rutas que llaman otras aplicaciones no lo usan: devuelven lo que fije la especificación.
- **Mensajes** ([RabbitMQ](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:rabbitmq)): un `@RabbitListener` por cola. Es una entrada más, como un controller: convierte el mensaje y llama al caso de uso. Un mensaje puede llegar repetido. Cómo se configura, en [Mensajes de RabbitMQ](#mensajes-de-rabbitmq).
- **Autenticación** ([JWT](https://cesguiro.es/doku.php/clase/daw/dws/jwt)): las personas entran con un JWT y las otras aplicaciones, con la cabecera `X-API-Key`. Se comprueban en filtros, antes de llegar al controller (ver [Autenticación y sesión](#autenticación-y-sesión)). Las rutas públicas que indique la especificación de cada aplicación (como el cálculo de envíos), la de entrar y la de salir no piden ninguna de las dos. Entrar con un usuario o una contraseña incorrectos no es un `401` sino una `BusinessRuleException` (`422`), con los mensajes que fije la especificación de la aplicación (un mensaje por campo, o uno global): el `401` queda solo para cuando en una ruta que no es pública falta la autenticación o no es válida (ver [Validación y errores](#validación-y-errores)).

## Avisos de una operación correcta

Los avisos (`WARNING` o `INFO`) de una operación que sale bien nacen en el servicio de `domain` o en el caso de uso y suben hasta el controller, también si pasan por la API pública de otro módulo, en el record genérico `Resultado<T>(T valor, List<ResultMessage> messages)` de `shared.util`:

- El servicio devuelve `Resultado<T>` **solo si la operación puede dar avisos**; si no, devuelve directamente `T` (o nada).
- La API pública de un módulo (`<Modulo>Module`) devuelve `Resultado<DTO público>` cuando su operación puede dar avisos: `<Modulo>ModuleImpl` convierte el `valor` del servicio en el DTO público y pasa sus `messages` tal cual.
- El caso de uso que llama a esas operaciones devuelve también un `Resultado<T>`, con los avisos de los servicios y de las API públicas de otros módulos a los que llama, y los suyos, juntos en una lista.
- El controller convierte `valor` en el DTO de respuesta y lo pone, con `messages`, en el `ApiResponse`. Si el caso de uso no devuelve un `Resultado`, `messages` va vacía.

Los avisos de una operación que falla no van en un `Resultado`: van en la lista de la excepción, junto al `ERROR` (ver [Validación y errores](#validación-y-errores)).

## Autenticación y sesión

- **Filtros**: los de autenticación van en `shared.filter` y **no son `@Component`**. Hoy solo existe el del JWT, `SesionFilter` (un `OncePerRequestFilter`); el de `X-API-Key` se añadirá igual cuando otra aplicación llame a las rutas de una. `@WebMvcTest` carga todos los beans `Filter` y `MockMvc` los aplica: un filtro con `@Component` obliga a cada test de controller a simular lo que el filtro necesita y devuelve `401` en todos. Una `@Configuration` de `shared.config` (`SesionFilterConfig`) lo registra con un `FilterRegistrationBean` (patrón `/*`; el propio filtro decide en `shouldNotFilter` qué rutas son de `/api` y cuáles públicas), que el slice de `@WebMvcTest` no carga. El filtro se prueba aparte, con `MockMvcBuilders.standaloneSetup(...).addFilters(...)` y un controller falso ([`SesionFilterTest`](/banco/back/src/test/java/com/fpmislata/banco/shared/filter/SesionFilterTest.java)).
- **Quién llama**: el filtro deja una `SesionActual` (tipo de usuario e id, de `shared.security`) en un atributo de la petición, `SesionActual.ATRIBUTO`. El controller la lee con `@RequestAttribute` y pasa al caso de uso solo lo que necesita (el id, un `long`): el caso de uso no conoce HTTP. En la interfaz `*HttpApi` ese parámetro lleva `@Parameter(hidden = true)` (de OpenAPI; `@Hidden` no se puede poner en un parámetro), para que no salga en la documentación como un parámetro del cliente.
- **Dependencias hacia los módulos**: `shared` no importa ningún módulo de negocio. Lo que el filtro necesita saber de ellos (si existe un usuario) lo define `shared.security` como una interfaz (`ComprobadorUsuario`) y lo implementa la capa `application` del módulo dueño, en su `<Modulo>ModuleImpl`. En general, las interfaces que `shared` necesita de los módulos las define `shared` y las implementan sus capas `application`.
- **Constantes y firma**: el nombre de la cookie o de la cabecera lo necesitan el filtro y el controller que la pone: es una constante de `shared.security` (`SesionCookie.NOMBRE`). La firma y la lectura de los JWT las hace `JwtService` (`@Component` de `shared.security`, con `jjwt` y HS256), con la clave en una propiedad de `application.properties` (con un valor de desarrollo, que en producción se sobrescribe con una variable de entorno; en el banco, `banco.jwt.clave` y `BANCO_JWT_CLAVE`). `comprobar(token)` devuelve un `Optional<SesionActual>` vacío si el token no es válido. El filtro, además, pregunta a `ComprobadorUsuario` si el usuario del token sigue existiendo.
- **Preguntar quién está conectado no es un `401`.** Una consulta que el cliente hace en condiciones normales sin estar autenticado (`GET` de la sesión, para saber si hay que enseñar el login) responde `200` con `data: null`: el filtro deja pasar esa ruta aunque no haya sesión válida (sin `SesionActual` en la petición) y el controller decide con `@RequestAttribute(name = SesionActual.ATRIBUTO, required = false)`. El resto de `/api` sigue dando `401` `NO_AUTENTICADO`. Los `4xx` se reservan para lo que de verdad es un fallo, porque el navegador los pinta como errores de consola y eso ensucia los recorridos y hace fallar los tests e2e (ADR-06 de [las decisiones comunes](../ADR.md)).
- **Controller que toca cabeceras** (poner o borrar una cookie): devuelve `ResponseEntity<ApiResponse<T>>` en vez de `ApiResponse<T>`, con la cabecera `Set-Cookie` construida con `ResponseCookie`.
- Un módulo que necesita comprobar credenciales o datos de otro lo pide a su API pública desde su caso de uso, como cualquier otra llamada entre módulos.

## Contraseñas, fechas y migraciones

- Una contraseña **nunca se guarda en claro**. El modelo guarda siempre el hash; la contraseña en claro viaja en un parámetro aparte (`crear(datos, contrasena)`) desde el controller hasta el servicio, que la cifra con `ContrasenaUtil` (BCrypt de `spring-security-crypto`, sin Spring Security: ADR-06 de [las decisiones](ADR.md)). En una modificación, una contraseña vacía o nula conserva el hash anterior. El id y los campos calculados que lleguen en `datos` se ignoran.
- El «hoy» del dominio sale de un `java.time.Clock` que se inyecta por constructor (un `@Bean` de `shared.config`), nunca de `LocalDate.now()`: los tests lo fijan con `Clock.fixed`.
- El hash BCrypt de una migración de Flyway (un dato inicial con contraseña) se genera con `BCryptPasswordEncoder` (un fichero Java suelto que se lanza con `java -cp spring-security-crypto.jar:spring-jcl.jar Hash.java`, o un test temporal) y se copia al SQL. El hash cambia en cada ejecución, y eso es normal. El `$` del hash no molesta a Flyway, que solo sustituye `${...}`.
- La letra de un DNI se calcula con `TRWAGMYFPDXBNJZSQVHLCKE`[número % 23], también al escribir tests: no se inventa.

## Mensajes de RabbitMQ

Las normas de [RabbitMQ](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:rabbitmq), para cuando una aplicación lo use: el banco aún no lo usa (no tiene `spring-boot-starter-amqp` ni `RabbitConfig`). Qué colas lee y en cuáles publica cada aplicación, con el JSON y el record de cada mensaje, está en la especificación de cada una.

- La dependencia es `spring-boot-starter-amqp`.
- `application.properties` lleva `spring.rabbitmq.host`, `spring.rabbitmq.username` y `spring.rabbitmq.password` (en local, `localhost`, `guest` y `guest`; en el servidor, las variables `SPRING_RABBITMQ_HOST`, `SPRING_RABBITMQ_USERNAME` y `SPRING_RABBITMQ_PASSWORD` del `compose.yaml`).
- `application.properties` lleva siempre `spring.rabbitmq.listener.simple.default-requeue-rejected=false`: si el método que lee un mensaje falla, el mensaje se descarta. Sin ella, vuelve a la cola y se lee otra vez sin parar.
- `application.properties` lleva `empresa.cif`, el CIF de la empresa, **siempre en mayúsculas**: con él se forman los nombres de sus colas, y con minúsculas es otra cola por la que no llega nada. En el banco es `banco.codigo`, con su código de banco.
- `shared.config.RabbitConfig` declara el `@Bean` `MessageConverter` que devuelve un `JacksonJsonMessageConverter`, para que los mensajes vayan en JSON. Lo tienen la aplicación que envía y la que lee.
- **Leer**: un método por mensaje, con `@RabbitListener(queuesToDeclare = @Queue("comercio.<mensaje>.${empresa.cif}"))` (en el banco, `banco.<mensaje>.${banco.codigo}`). La cola lleva el CIF de quien lee y la crea Spring al arrancar. Hay una cola por mensaje, porque el tipo del parámetro dice a qué record se convierte el JSON.
- El record del mensaje tiene los mismos campos que el JSON, con los mismos nombres: uno que no coincide llega a `null`, sin error. Los importes son `BigDecimal`; las fechas, `LocalDate`, y las fechas con hora, `LocalDateTime`.
- **Enviar**: `RabbitTemplate.convertAndSend` con la cola de quien recibe (`"comercio.<mensaje>." + cif`; si recibe el banco, `"banco.<mensaje>." + codigo`) y el objeto. Quien envía **no crea la cola**: la crea quien la lee. Si no existe, el mensaje se pierde sin dar error.
- En local se usa un RabbitMQ propio en Docker, no el de la clase: si la aplicación local lee de las colas de su CIF en el de la clase, le quita mensajes a la desplegada.

## Validación y errores

[Validación e invariancias](https://cesguiro.es/doku.php/clase/daw/dws/validacion):

| Qué se comprueba | Dónde | Cómo |
|------------------|-------|------|
| El formato de la petición | DTO de entrada (`@Valid` en `*HttpApi`) y `controller` | Jakarta Validation o `InvalidRequestException`; `400` |
| Las reglas de negocio | `domain.model` y `domain.service` | Código; `BusinessRuleException`; `422` |

- Todo lo que se valida en el formulario del front se valida también en el back, como piden los [requisitos no funcionales](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:requisitos-no-funcionales).
- `domain` no usa Jakarta Validation: un value object se valida en su constructor, y así vale para cualquier entrada.
- **Cada campo da un único mensaje**: las anotaciones de un mismo campo no se solapan. `@NotBlank` es la única que rechaza «vacío»; `@Email`, `@Size` y `@Pattern` aceptan la cadena vacía. Un mínimo que solo cuenta si se escribe algo (la contraseña opcional) es `@Pattern(regexp = "^(|.{8,100})$", message = "...")`, no `@Size(min = 8)`, que falla con la cadena vacía y añade un segundo mensaje.
- Si el alta y la modificación no validan lo mismo (un campo obligatorio en una y opcional en la otra), tienen cada una su propio DTO de entrada en el back (`ProductoAltaRequest` y `ProductoModificacionRequest`). El front sigue con un solo modelo.
- **Las reglas de negocio independientes entre sí** (de campos distintos) se comprueban todas y se devuelven juntas en la misma `BusinessRuleException`, para que el formulario las muestre a la vez; las que hacen inútil seguir (un DNI que no es válido) se lanzan antes, sin consultar la base de datos.
- Un servicio que devuelve un `Optional` en la API pública traduce `NotFoundException` en `Optional.empty()` en la capa `application`.
- Las excepciones comunes están en `shared.exception`, una por estado. Todas son `RuntimeException`, no saben de HTTP y llevan una lista de `ResultMessage` (ADR-02 de [las decisiones comunes](../ADR.md)). Los módulos no tienen excepciones propias:
  - `InvalidRequestException`: la petición está mal formada porque falta un campo o su formato no es correcto. La lanza la capa `controller`, nunca el negocio, y se responde con `400`.
  - `NotFoundException`: no existe lo que se pide. Se responde con `404`.
  - `BusinessRuleException`: la operación incumple una regla de negocio, también si choca con el estado actual de los datos (un duplicado, un estado que no lo permite), o al entrar el usuario o la contraseña son incorrectos. La lanza el negocio y se responde con `422`.
- `ResultMessage` es un record con un mensaje sobre el resultado de una operación: `severity`, `field` (el campo de la petición; sin valor si es global), `label` (el nombre del campo que ve el usuario), `code` (fijo, para que el front decida), `message` (texto para el usuario) y `stacktrace` (la traza de la excepción, solo en un `500`). Solo `message` es obligatorio; si falta `severity`, es `ERROR`, y lo decide el constructor compacto del record. Tiene dos fábricas: `ResultMessage.error(field, code, message)` y `ResultMessage.global(severity, code, message)`. Lleva `@JsonInclude(JsonInclude.Include.NON_NULL)`, para no escribir los campos sin valor, como cuenta [la API](../api.md#la-lista-messages). `Severity` es un enumerado: `ERROR` (impide la operación, no se ha guardado nada), `WARNING` (por sí solo no la impediría, pero conviene revisarlo) e `INFO` (solo informa). `ResultMessage` y `Severity` están en `shared.util`. Igual que él, `ApiResponse` y `Resultado` convierten una lista `messages` `null` en una vacía en su constructor compacto y tienen fábricas: `ApiResponse.of(data)`, `ApiResponse.of(Resultado)` y `ApiResponse.error(messages)`, y `Resultado.of(valor)`. `ApiResponse` lleva `@JsonInclude(ALWAYS)`, para que `data` se escriba siempre, aunque sea `null`. Las tres excepciones comunes tienen un constructor con un `ResultMessage` y otro con una lista. Los mensajes van en la lista de una excepción o, si son `WARNING` o `INFO` de una operación correcta, en un `Resultado` y de ahí en el `messages` de `ApiResponse`; los DTO de respuesta no tienen campo `messages`.
- Un único `GlobalExceptionHandler` (`@RestControllerAdvice`, que extiende `ResponseEntityExceptionHandler`), en `shared.exception`, traduce las excepciones a un estado y un `ApiResponse` con `data` a `null` y, en `messages`, la lista de la excepción: [el formato de error de la API](../api.md#errores). No hay `try-catch` en los controllers.
- `ResponseEntityExceptionHandler` responde por defecto con un `ProblemDetail` (`application/problem+json`), que rompe el envoltorio. Para que todas las respuestas lo respeten, el `GlobalExceptionHandler` sobrescribe `handleExceptionInternal` (el que usan todos los demás, con `Content-Type: application/json`) y los métodos de los fallos de formato: `handleMethodArgumentNotValid`, `handleHandlerMethodValidationException` (en Spring 7, los parámetros validados fuera de un `@RequestBody` lanzan esta excepción y no la anterior), `handleHttpMessageNotReadable` y `handleTypeMismatch`.
- Los fallos de Bean Validation (`@Valid`, `@NotNull`...) los convierte en el mismo `400` de petición mal formada, con un `ResultMessage` por cada campo que falla: `field` es el nombre del campo (con `.` si está anidado) y `code`, uno fijo según la anotación:

  | Anotación | `code` |
  |-----------|--------|
  | `@NotNull`, `@NotBlank`, `@NotEmpty` | `OBLIGATORIO` |
  | `@Size` | `LONGITUD_INVALIDA` |
  | `@Min`, `@Max`, `@Positive`, `@PositiveOrZero`, `@DecimalMin`, `@DecimalMax`, `@Digits` | `FUERA_DE_RANGO` |
  | `@Past`, `@PastOrPresent`, `@Future`, `@FutureOrPresent` | `FECHA_INVALIDA` |
  | `@Pattern`, `@Email` y cualquier otra | `FORMATO_INVALIDO` |

- El `message` de un fallo de Bean Validation es el de la anotación (`@NotBlank(message = "...")`): el `GlobalExceptionHandler` lo copia tal cual, y el `code` sale de la anotación con la tabla anterior.
- Un cuerpo que no se puede leer es un `400` con un mensaje global de `code` `FORMATO_INVALIDO` («El cuerpo de la petición no tiene un formato válido»), y un parámetro de tipo incorrecto (un `id` que no es un número), un `400` con un mensaje en ese campo (`field` es el nombre del parámetro), también `FORMATO_INVALIDO` («El valor no tiene un formato válido»). Un parámetro validado fuera de un `@RequestBody` da su mensaje con `field` el nombre del parámetro. Si la anotación no tiene `message`, el texto es «Valor no válido».
- El resto de excepciones de Spring las responde con su estado y un mensaje global con el texto del estado como `message` (`Not Found`, `Method Not Allowed`...): una ruta que no existe, un `404` con `NO_ENCONTRADO`; un verbo que no admite, un `405` con `METODO_NO_PERMITIDO`; un tipo de contenido que no admite o no puede producir, un `406` o `415` con `TIPO_NO_SOPORTADO`; y cualquier otro estado, `ERROR_HTTP`. Cualquier otra excepción es un `500` con el mismo envoltorio y un único mensaje global de `code` `ERROR_INTERNO` («Ha ocurrido un error inesperado»), que lleva en `stacktrace` la traza de la excepción; además se escribe en el log con `log.error`.
- Los filtros de autenticación no pasan por ese manejador: escriben ellos el mismo envoltorio (`data` a `null`, `Content-Type: application/json`), también en las rutas que llaman otras aplicaciones, con un único mensaje global: `401` con `code` `NO_AUTENTICADO` («Hay que identificarse») si en una ruta que no es pública no hay JWT o `X-API-Key`, o no es válido (`SesionFilter` responde también `401` si el usuario del token ya no existe o su tipo no puede entrar), y `403` con `code` `SIN_PERMISO` si no tienen permiso (ningún filtro lo responde todavía).
- Al cliente no se le mandan trazas ni nombres de clases, salvo la traza del `500` en `stacktrace`.

## Transacciones

La transacción va en el método del **caso de uso**, con `@Transactional` (ADR-04 de [las decisiones](ADR.md)). Todo su flujo, también las llamadas a los servicios y a la API pública de otros módulos, es una sola transacción: si algo lanza una excepción, se deshace todo y un `ERROR` no deja nada guardado. Las excepciones comunes son `RuntimeException`, así que `@Transactional` deshace la transacción sin configurar nada más.

- Los servicios y `<Modulo>ModuleImpl` no llevan `@Transactional`: siempre se les llama desde un caso de uso, el propio o el de otro módulo, y trabajan dentro de su transacción.
- Un `@RabbitListener` tampoco lo lleva: llama a un caso de uso, que abre la transacción como si la llamada viniera de un controller. Si falla, se deshace todo y el mensaje se descarta.
- La transacción solo deshace lo guardado en la base de datos: un mensaje ya publicado en RabbitMQ o una llamada ya hecha a otra aplicación no se deshacen, y se acepta así.

## Quién importa de quién

Entre módulos, de otro módulo de negocio solo se importa su API pública, `<Modulo>Module` y su `dto`, nunca su `internal`, y se llama desde `usecase`; la capa `application` del propio módulo la implementa, y es la otra única capa que conoce las clases `*Module`. `shared` es abierto: se importa cualquiera de sus paquetes, y él no importa nada de los módulos de negocio. No hay ciclos entre módulos.

Dentro de un módulo, en `internal`:

| Paquete | Puede importar de |
|---------|-------------------|
| `controller` | `usecase`, `domain.model`, `shared.exception`, `shared.util`, `shared.security` (`SesionActual`, `SesionCookie`) y `shared.validation` |
| `usecase` | `domain.service`, `domain.model`, `shared.exception`, `shared.util`, `shared.security` (`JwtService`, `SesionActual`) y la API pública de otros módulos. Nunca otro caso de uso. De Spring, solo `@Service` y `@Transactional` |
| `application` | `domain.service`, `domain.model`, `shared.exception`, `shared.util` y la API pública de su módulo |
| `domain` | `domain`, `shared.exception` y `shared.util`. De Spring, solo `@Service` |
| `persistence` | `domain` |

`shared` cuelga de la raíz, así que Spring Modulith lo trata como un módulo: tampoco importa el `internal` de nadie. `controller`, `application` y `persistence` no se importan entre sí. Los requisitos piden **tests de arquitectura** en `mvn package`: ArchUnit comprueba la tabla de dentro de un módulo, y `ApplicationModules.of(<Aplicacion>Application.class).verify()` de Spring Modulith, los límites entre módulos.

### Tests de arquitectura

ArchUnit expresa mejor lo prohibido que lo permitido, así que cada fila de la tabla se traduce a una regla «no debe depender de» lo que la fila no permite:

```java
@AnalyzeClasses(packages = "com.fpmislata.<aplicacion>", importOptions = ImportOption.DoNotIncludeTests.class)
class ArquitecturaTest {
    @ArchTest
    static final ArchRule persistenceSoloImportaDomain = noClasses().that().resideInAPackage("..internal.persistence..")
            .should().dependOnClassesThat().resideInAnyPackage("..internal.controller..", "..internal.usecase..", "..internal.application..")
            .allowEmptyShould(true);
}
```

- Todas las reglas llevan `.allowEmptyShould(true)`: mientras no haya clases en un paquete, ArchUnit falla una regla que se aplica a cero clases.
- Reglas extra: un caso de uso no depende de otro (`haveSimpleNameEndingWith("UseCase")`), solo `usecase` y `application` dependen de clases `*Module`, y `shared` no depende de ningún `internal`. `domain` tampoco depende de la tecnología (`org.springframework.web`, `.http`, `.jdbc`, `.amqp`, `.transaction`, `jakarta.validation`, `jakarta.persistence`), ni `usecase` de la misma lista salvo `org.springframework.transaction`.
- `ApplicationModules.of(...).verify()` va en un test aparte. El módulo `shared` es abierto con `@ApplicationModule(type = ApplicationModule.Type.OPEN)` (`org.springframework.modulith.ApplicationModule`) en su `package-info.java`.
- Un ejemplo completo, con todas las reglas, está en [CRUD en el back](crud/TEMA.md#qué-hay-que-tener-antes) (`ArquitecturaTest` y `BancoApplicationTests`).

## Tests

`mvn test` ejecuta los de arquitectura y, además:

- **Controller**: `@WebMvcTest(<Concepto>Controller.class)` (de `org.springframework.boot.webmvc.test.autoconfigure`, no el de Boot 3), `MockMvc` con `@Autowired` y el caso de uso con `@MockitoBean` (de `org.springframework.test.context.bean.override.mockito`; `@MockBean` ya no existe). El slice carga el `GlobalExceptionHandler` (es un `@RestControllerAdvice`) y no las `@Configuration` ni los filtros, así que no necesita base de datos y prueba de paso el envoltorio y los `400` y `422`. El `422` se comprueba con `status().isUnprocessableContent()` (`isUnprocessableEntity()` está obsoleto). Un ejemplo completo, el de un CRUD, está en [Tests de un CRUD](crud/TEMA.md#tests).
- **Filtro**: con `standaloneSetup(...).addFilters(...)` (ver [Autenticación y sesión](#autenticación-y-sesión)).
- **Servicio**: unitario, sin Spring, con un repositorio en memoria y el `Clock` fijo (ver [Tests de un CRUD](crud/TEMA.md#tests)).
- No hay tests de los DAO: su SQL se prueba con la aplicación arrancada (el smoke test y la prueba a mano con `curl`).
- Tras cambiar código, el orden para probar la aplicación arrancada es `just stop`, `just build` y `just start`: `start` no compila, arranca el jar que dejó el último `build`. Un `404` en todas las rutas de `/api` o un `paths` vacío en `/v3/api-docs` indican un jar viejo.
