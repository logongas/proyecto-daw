---
description: "Arquitectura de Spring Boot de todas las aplicaciones: monolito modular, módulos, módulo shared, capas, árbol de paquetes, nombres, objetos de cada capa, envoltorio de las respuestas, avisos de una operación correcta, mensajes de RabbitMQ, errores, transacciones y quién importa de quién"
---

# Arquitectura del back

Arquitectura **por capas con inversión de dependencias, desplegada como monolito modular** (ADR-01 de [las decisiones](ADR.md)). Sale de [Arquitecturas de software](https://cesguiro.es/doku.php/clase/daw/dws/arquitecturas), que es la «arquitectura limpia» que enlazan los [requisitos no funcionales](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:requisitos-no-funcionales), y de [Monolito modular](https://cesguiro.es/doku.php/clase/daw/dws/modulith), con lo que añaden los requisitos: MariaDB con Flyway, API first con OpenAPI, JWT, API key, validación y RabbitMQ.

## Módulos

La aplicación es un único despliegue (un servidor Java), pero su código se parte en **módulos de negocio**, uno por capacidad (`producto`, `pedido`, `cliente`...). Cada módulo:

- Ofrece a los demás una **API pública**: la interfaz `<Modulo>Module` y los records de su paquete `dto`. Es lo único suyo que pueden importar los otros módulos, y solo desde su capa `usecase`. Una operación de esa API que puede dar avisos devuelve `Resultado<DTO público>` (ver [Avisos de una operación correcta](#avisos-de-una-operación-correcta)).
- Guarda todo lo demás en `internal`, organizado por capas. Nadie de fuera del módulo importa nada de `internal`.
- Tiene sus propios modelos. Un modelo no tiene campos de tipo de un modelo de otro módulo: guarda su identificador (`Pedido` guarda `clienteId`, no un `Cliente`). Si necesita más datos, su caso de uso los pide a la API pública del módulo dueño.
- Solo toca sus propias tablas.

Lo que es de toda la aplicación y no de un módulo de negocio va en el módulo `shared` (ver [El módulo shared](#el-módulo-shared)).

Los límites los comprueban los tests de arquitectura (ver [Quién importa de quién](#quién-importa-de-quién)).

## El módulo shared

`shared` es un módulo abierto (`@ApplicationModule(type = Type.OPEN)` en su `package-info.java`): no tiene `internal` y los demás módulos pueden importar cualquiera de sus paquetes.

| Paquete | Qué tiene |
|---------|-----------|
| `shared.config` | Las clases `@Configuration` de toda la aplicación (`RabbitConfig`...) |
| `shared.filter` | Los filtros de JWT y de `X-API-Key` |
| `shared.security` | La firma de los JWT |
| `shared.exception` | `InvalidRequestException`, `NotFoundException`, `BusinessRuleException` y el `GlobalExceptionHandler` (ver [Validación y errores](#validación-y-errores)) |
| `shared.util` | Los tipos comunes de muy bajo nivel, como `util/` en el front: el envoltorio `ApiResponse`, `ResultMessage`, `Severity` y `Resultado` (ver [Avisos de una operación correcta](#avisos-de-una-operación-correcta)) |
| `shared.validation` | Las validaciones comunes a varios módulos |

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
│  │  │  ├─ config/                  clases @Configuration (RabbitConfig...)
│  │  │  ├─ filter/                  filtros de JWT y X-API-Key
│  │  │  ├─ security/                firma de los JWT
│  │  │  ├─ exception/               excepciones comunes y GlobalExceptionHandler
│  │  │  ├─ util/                    ApiResponse, ResultMessage, Severity y Resultado
│  │  │  └─ validation/              validaciones comunes
│  │  └─ <modulo>/                   un módulo de negocio, en singular
│  │     ├─ <Modulo>Module.java      API pública del módulo
│  │     ├─ dto/                     records públicos de esa API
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
| `ProductoEntity` | `internal.persistence.entity` | Las de JPA, si se usa |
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
- **Autenticación** ([JWT](https://cesguiro.es/doku.php/clase/daw/dws/jwt)): las personas entran con un JWT y las otras aplicaciones, con la cabecera `X-API-Key`. Se comprueban en filtros, antes de llegar al controller. Las rutas públicas que indique la especificación de cada aplicación (como el cálculo de envíos) y la de entrar no piden ninguna de las dos. Entrar con un usuario o una contraseña incorrectos no es un `401` sino una `BusinessRuleException` (`422`) con un único mensaje global de `code` `CREDENCIALES_INCORRECTAS`: el `401` queda solo para cuando en una ruta que no es pública falta la autenticación o no es válida (ver [Validación y errores](#validación-y-errores)).

## Avisos de una operación correcta

Los avisos (`WARNING` o `INFO`) de una operación que sale bien nacen en el servicio de `domain` o en el caso de uso y suben hasta el controller, también si pasan por la API pública de otro módulo, en el record genérico `Resultado<T>(T valor, List<ResultMessage> messages)` de `shared.util`:

- El servicio devuelve `Resultado<T>` **solo si la operación puede dar avisos**; si no, devuelve directamente `T` (o nada).
- La API pública de un módulo (`<Modulo>Module`) devuelve `Resultado<DTO público>` cuando su operación puede dar avisos: `<Modulo>ModuleImpl` convierte el `valor` del servicio en el DTO público y pasa sus `messages` tal cual.
- El caso de uso que llama a esas operaciones devuelve también un `Resultado<T>`, con los avisos de los servicios y de las API públicas de otros módulos a los que llama, y los suyos, juntos en una lista.
- El controller convierte `valor` en el DTO de respuesta y lo pone, con `messages`, en el `ApiResponse`. Si el caso de uso no devuelve un `Resultado`, `messages` va vacía.

Los avisos de una operación que falla no van en un `Resultado`: van en la lista de la excepción, junto al `ERROR` (ver [Validación y errores](#validación-y-errores)).

## Mensajes de RabbitMQ

Las normas de [RabbitMQ](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:rabbitmq). Qué colas lee y en cuáles publica cada aplicación, con el JSON y el record de cada mensaje, está en la especificación de cada una.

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
- Las excepciones comunes están en `shared.exception`, una por estado. Todas son `RuntimeException`, no saben de HTTP y llevan una lista de `ResultMessage` (ADR-02 de [las decisiones comunes](../ADR.md)). Los módulos no tienen excepciones propias:
  - `InvalidRequestException`: la petición está mal formada porque falta un campo o su formato no es correcto. La lanza la capa `controller`, nunca el negocio, y se responde con `400`.
  - `NotFoundException`: no existe lo que se pide. Se responde con `404`.
  - `BusinessRuleException`: la operación incumple una regla de negocio, también si choca con el estado actual de los datos (un duplicado, un estado que no lo permite), o al entrar el usuario o la contraseña son incorrectos (`CREDENCIALES_INCORRECTAS`). La lanza el negocio y se responde con `422`.
- `ResultMessage` es un record con un mensaje sobre el resultado de una operación: `severity`, `field` (el campo de la petición; sin valor si es global), `label` (el nombre del campo que ve el usuario), `code` (fijo, para que el front decida), `message` (texto para el usuario) y `stacktrace` (la traza de la excepción, solo en un `500`). Solo `message` es obligatorio; si falta `severity`, es `ERROR`. Lleva `@JsonInclude(JsonInclude.Include.NON_NULL)`, para no escribir los campos sin valor, como cuenta [la API](../api.md#la-lista-messages). `Severity` es un enumerado: `ERROR` (impide la operación, no se ha guardado nada), `WARNING` (por sí solo no la impediría, pero conviene revisarlo) e `INFO` (solo informa). `ResultMessage` y `Severity` están en `shared.util`. Los mensajes van en la lista de una excepción o, si son `WARNING` o `INFO` de una operación correcta, en un `Resultado` y de ahí en el `messages` de `ApiResponse`; los DTO de respuesta no tienen campo `messages`.
- Un único `GlobalExceptionHandler` (`@RestControllerAdvice`, que extiende `ResponseEntityExceptionHandler`), en `shared.exception`, traduce las excepciones a un estado y un `ApiResponse` con `data` a `null` y, en `messages`, la lista de la excepción: [el formato de error de la API](../api.md#errores). No hay `try-catch` en los controllers.
- Los fallos de Bean Validation (`@Valid`, `@NotNull`...) los convierte en el mismo `400` de petición mal formada, con un `ResultMessage` por cada campo que falla: `field` es el nombre del campo (con `.` si está anidado) y `code`, uno fijo según la anotación:

  | Anotación | `code` |
  |-----------|--------|
  | `@NotNull`, `@NotBlank`, `@NotEmpty` | `OBLIGATORIO` |
  | `@Size` | `LONGITUD_INVALIDA` |
  | `@Min`, `@Max`, `@Positive`, `@PositiveOrZero`, `@DecimalMin`, `@DecimalMax`, `@Digits` | `FUERA_DE_RANGO` |
  | `@Past`, `@PastOrPresent`, `@Future`, `@FutureOrPresent` | `FECHA_INVALIDA` |
  | `@Pattern`, `@Email` y cualquier otra | `FORMATO_INVALIDO` |

- El resto de excepciones de Spring las responde con su estado y un mensaje global: un cuerpo que no se puede leer o un parámetro de tipo incorrecto es un `400` con `code` `FORMATO_INVALIDO`. Cualquier otra excepción es un `500` con el mismo envoltorio y un único mensaje global de `code` `ERROR_INTERNO`, que lleva en `stacktrace` la traza de la excepción.
- Los filtros de JWT y `X-API-Key` no pasan por ese manejador: escriben ellos el mismo envoltorio (`data` a `null`, `Content-Type: application/json`), también en las rutas que llaman otras aplicaciones, con un único mensaje global: `401` con `code` `NO_AUTENTICADO` si en una ruta que no es pública no hay JWT o `X-API-Key`, o no es válido, y `403` con `code` `SIN_PERMISO` si no tienen permiso.
- Al cliente no se le mandan trazas ni nombres de clases, salvo la traza del `500` en `stacktrace`.

## Transacciones

La transacción va en el método del **caso de uso**, con `@Transactional` (ADR-04 de [las decisiones](ADR.md)). Todo su flujo, también las llamadas a los servicios y a la API pública de otros módulos, es una sola transacción: si algo lanza una excepción, se deshace todo y un `ERROR` no deja nada guardado. Las excepciones comunes son `RuntimeException`, así que `@Transactional` deshace la transacción sin configurar nada más.

- Los servicios y `<Modulo>ModuleImpl` no llevan `@Transactional`: siempre se les llama desde un caso de uso, el propio o el de otro módulo, y trabajan dentro de su transacción.
- Un `@RabbitListener` tampoco lo lleva: llama a un caso de uso, que abre la transacción como si la llamada viniera de un controller. Si falla, se deshace todo y el mensaje se descarta.
- La transacción solo deshace lo guardado en la base de datos: un mensaje ya publicado en RabbitMQ o una llamada ya hecha a otra aplicación no se deshacen, y se acepta así.

## Quién importa de quién

Entre módulos, de otro módulo de negocio solo se importa su API pública, `<Modulo>Module` y su `dto`, nunca su `internal`, y solo desde `usecase`. `shared` es abierto: se importa cualquiera de sus paquetes, y él no importa nada de los módulos de negocio. No hay ciclos entre módulos.

Dentro de un módulo, en `internal`:

| Paquete | Puede importar de |
|---------|-------------------|
| `controller` | `usecase`, `domain.model`, `shared.exception`, `shared.util` y `shared.validation` |
| `usecase` | `domain.service`, `domain.model`, `shared.exception`, `shared.util` y la API pública de otros módulos. Nunca otro caso de uso. De Spring, solo `@Service` y `@Transactional` |
| `application` | `domain.service`, `domain.model`, `shared.exception`, `shared.util` y la API pública de su módulo |
| `domain` | `domain`, `shared.exception` y `shared.util`. De Spring, solo `@Service` |
| `persistence` | `domain` |

`shared` cuelga de la raíz, así que Spring Modulith lo trata como un módulo: tampoco importa el `internal` de nadie. `controller`, `application` y `persistence` no se importan entre sí. Los requisitos piden **tests de arquitectura** en `mvn package`: ArchUnit comprueba la tabla de dentro de un módulo, y `ApplicationModules.of(<Aplicacion>Application.class).verify()` de Spring Modulith, los límites entre módulos.
