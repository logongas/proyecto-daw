---
description: "Lo propio del back del banco: versiones y dependencias, paquete raíz, los módulos shared, trabajador y sesion, acceso a datos con JdbcClient, OpenAPI y tests"
---

# Arquitectura del back

Las capas, el árbol de paquetes y las reglas de dependencia son los [comunes a todas las aplicaciones](../../comun/back/arquitectura.md). Esta página cuenta solo lo propio del banco. El código está en `banco/back` (ver [compilar y arrancar](../comun/compilar-y-arrancar.md)).

## Versiones y dependencias

Las fija `banco/back/pom.xml`: Spring Boot 4.2, Java 21, Spring Modulith 2.2 y las demás de la [lista común de dependencias](../../comun/back/arquitectura.md#dependencias-de-un-back-nuevo). Además de ellas, el banco usa:

- `spring-security-crypto` (solo esa librería, **sin Spring Security**) para guardar las contraseñas con BCrypt, y `jjwt` para firmar y leer los JWT de la sesión. El filtro que los comprueba es propio y va en `shared.filter`.
- `mariadb-java-client`, `spring-boot-starter-flyway` y `flyway-mysql`: las migraciones están en `src/main/resources/db/migration/`.
- `springdoc-openapi-starter-webmvc-ui`: el OpenAPI de la API queda en `/v3/api-docs` (con las rutas de `Trabajador` y `Sesion`), y `just start` lo usa para saber que el back ha arrancado.

## Paquete raíz y módulos

El paquete raíz es `com.fpmislata.banco` y la clase principal, `BancoApplication`. Cada paquete hijo suyo es un módulo (ver [módulos](../../comun/back/arquitectura.md#módulos)). Existen tres módulos:

- `shared`, módulo abierto (`@ApplicationModule(type = OPEN)` en su `package-info.java`), con `config` (`ClockConfig`, el `Clock` del sistema, y `SesionFilterConfig`, que registra el filtro), `exception` (`InvalidRequestException`, `NotFoundException`, `BusinessRuleException` y el `GlobalExceptionHandler`), `filter` (`SesionFilter`), `security` (`JwtService`, `SesionActual`, `SesionCookie`, `TipoUsuario` y `ComprobadorUsuario`) y `util` (`ApiResponse`, `ResultMessage`, `Severity`, `Resultado`, `ContrasenaUtil` con BCrypt y `DniUtil`, la comprobación de la letra del DNI). Los demás paquetes de `shared` de la arquitectura común se crean cuando hacen falta. Cómo funciona la sesión está en [seguridad](seguridad.md#la-sesión-del-trabajador).
- `trabajador`: el CRUD de trabajadores (tabla en el [modelo de datos](modelo-de-datos.md)), hecho como cuenta [CRUD en el back](../../comun/back/crud/TEMA.md), que lo usa como ejemplo; un CRUD nuevo del banco (clientes, bancos...) se hace igual. Su API pública, `TrabajadorModule`, comprueba credenciales y lee un `TrabajadorResumen` (sin contraseña, en el paquete `trabajador.dto`, expuesto con `@NamedInterface("dto")`), y `TrabajadorModuleImpl` implementa además `ComprobadorUsuario` para el filtro.
- `sesion`: entrar, leer y salir. Su caso de uso usa la API pública de `trabajador`, así que es el ejemplo de un módulo que llama a otro. Tiene `controller` (con su `dto` y `mapper`), `usecase` (`SesionUseCase` y `SesionIniciada`, la sesión con su token) y `domain.model` (`Sesion`); no tiene `domain.service`, `domain.repository` ni `persistence`: la sesión no se guarda.

## Acceso a datos

Se usa `JdbcClient` de Spring, con SQL explícito en `persistence.dao.impl` y las `*Entity` como `record` sin anotaciones de JPA: no hay JPA ni Hibernate (ADR-05 de [`comun/back/ADR.md`](../../comun/back/ADR.md)). El esquema lo crea Flyway.

## Tests

`mvn test` (lo que lanza `just test-offline-fast`) ejecuta los tests unitarios y los de arquitectura:

- `ArquitecturaTest` (ArchUnit): la tabla «Quién importa de quién» de la [arquitectura común](../../comun/back/arquitectura.md#quién-importa-de-quién), traducida a reglas.
- `BancoApplicationTests`: `ApplicationModules.of(BancoApplication.class).verify()` de Spring Modulith, que comprueba los límites entre módulos.
- Tests unitarios de las clases de `shared` con lógica: `ApiResponseTest`, `DniUtilTest`, `GlobalExceptionHandlerTest`, `JwtServiceTest` y `SesionFilterTest` (`ContrasenaUtil` no tiene).
- Los de cada módulo, como cuenta [la arquitectura común](../../comun/back/arquitectura.md#tests): en `trabajador`, `TrabajadorControllerTest` (`@WebMvcTest`), `TrabajadorServiceImplTest` (con un repositorio falso) y `TrabajadorModuleImplTest`; en `sesion`, `SesionControllerTest` (`@WebMvcTest`) y `SesionUseCaseTest`. `TrabajadorUseCase` no tiene test propio: solo delega en el servicio.
- Los DAO no tienen tests: no hay tests contra la base de datos. `just test-online-fast` solo pasa por las consultas de leer (listar, buscar por email al entrar y por id en el filtro); el alta, la modificación y el borrado solo se han probado en el navegador ([e2e](../comun/e2e.md)).
