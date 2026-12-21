---
description: "Decisiones del back que valen para todas las aplicaciones: monolito modular, contrato HTTP en interfaces Java, salidas en persistence, transacción en el caso de uso, acceso a datos con JdbcClient y contraseñas y JWT sin Spring Security"
---

# Decisiones comunes del back

## ADR-01 · El back es un monolito modular con capas dentro de cada módulo

**Contexto:** los requisitos no funcionales piden «arquitectura limpia» y enlazan [Arquitecturas de software](https://cesguiro.es/doku.php/clase/daw/dws/arquitecturas), que distingue cómo se organiza el código (capas, hexagonal, cebolla) de cómo se despliega (monolito, monolito modular, microservicios) y toma como referencia las capas desplegadas como monolito modular.
**Decisión:** un solo despliegue con un módulo por capacidad de negocio, como en [Monolito modular](https://cesguiro.es/doku.php/clase/daw/dws/modulith): cada módulo tiene una API pública (`<Modulo>Module` y `dto`) y, en `internal`, las capas `controller`, `usecase`, `application`, `domain` y `persistence`, como cuenta [la arquitectura](arquitectura.md).
**Alternativas descartadas:** las capas colgando directamente del paquete raíz, sin módulos: es más corto, pero no hay límites entre conceptos del negocio y un cambio en uno puede romper otro sin que nada lo avise. Microservicios: cada aplicación es un único servidor Java según los requisitos. Hexagonal o cebolla: no es lo que se sigue en clase.
**Consecuencias:** los modelos de módulos distintos se relacionan por su identificador y los módulos se llaman solo por su API pública y solo desde la capa `usecase`. Lo que es de toda la aplicación, también la configuración, va en el módulo abierto `shared`. Las peticiones de fuera pasan por un caso de uso. Spring Modulith y ArchUnit comprueban los límites en los tests de arquitectura.

## ADR-02 · El contrato HTTP es una interfaz Java

**Contexto:** los requisitos piden API first con OpenAPI, que admite como fuente un fichero YAML o una interfaz Java.
**Decisión:** se escribe `<Concepto>HttpApi` antes que el controller, y springdoc-openapi genera el documento OpenAPI.
**Alternativas descartadas:** un fichero `openapi.yaml` y OpenAPI Generator. Da un contrato independiente del código, pero hay que configurar el generador y los DTO dejan de ser records propios.
**Consecuencias:** el documento OpenAPI sale del código y no se mantiene a mano.

## ADR-03 · Lo que sale a otras aplicaciones va en persistence

**Contexto:** además de la base de datos, el back llama a la API de otras aplicaciones y publica mensajes.
**Decisión:** en cada módulo, `domain.client` y `domain.sender` definen las interfaces y `persistence.client` y `persistence.sender` las implementan.
**Alternativas descartadas:** una capa más, `integration/`, que separa mejor pero añade otra capa a cada módulo; ponerlo en `controller` junto a los listeners, que mezclaría en una capa lo que entra y lo que sale.
**Consecuencias:** `persistence` es toda la salida de la aplicación, no solo la base de datos.

## ADR-04 · La transacción va en el caso de uso

**Contexto:** un caso de uso puede llamar a varios servicios y a la API pública de otros módulos. Si cada servicio abre su propia transacción, cuando falla un paso los anteriores ya se han guardado y un `ERROR` deja datos a medias.
**Decisión:** `@Transactional` va en el método del caso de uso, y todo su flujo es una sola transacción. Los servicios, `<Modulo>ModuleImpl` y los `@RabbitListener` no lo llevan, como cuenta [la arquitectura](arquitectura.md#transacciones).
**Alternativas descartadas:** la transacción en el servicio: cada servicio guarda lo suyo aunque falle después otro paso del mismo flujo. Ponerla también en el servicio, unida a la del caso de uso con la propagación por defecto: es lo mismo con una anotación más que no hace nada.
**Consecuencias:** `domain` no importa `@Transactional` y `usecase` sí. Una excepción en cualquier paso deshace todo el flujo, venga la llamada de un controller o de un mensaje.

## ADR-05 · El acceso a datos es SQL explícito con JdbcClient, sin JPA

**Contexto:** los requisitos piden MariaDB con Flyway pero no dicen cómo se accede a los datos. Un CRUD pequeño no necesita un ORM, y JPA añade configuración, entidades anotadas y comportamientos que no se ven en el código (carga perezosa, caché de primer nivel, `flush`).
**Decisión:** los DAO usan `JdbcClient` de Spring con SQL escrito a mano en `persistence.dao.impl`, y las `*Entity` son `record` sin anotaciones que se rellenan a mano desde el `ResultSet`. El esquema lo crean las migraciones de Flyway.
**Alternativas descartadas:** Spring Data JPA con Hibernate, porque para tablas simples es más configuración y más sorpresas que una consulta explícita. Testcontainers para probar los DAO, porque es lento para `test-offline-fast`.
**Consecuencias:** el SQL de los DAO no tiene tests unitarios: se prueba con la aplicación arrancada (el smoke test y la prueba a mano con `curl`). Un cambio de columna se hace en la migración y en el DAO, sin generar el esquema desde el código. Se aplica en [la arquitectura](arquitectura.md#clases-y-nombres).

## ADR-06 · Contraseñas con BCrypt y JWT con un filtro propio, sin Spring Security

**Contexto:** el back guarda contraseñas y comprueba JWT en cada petición. Spring Security hace las dos cosas, pero con su cadena de filtros, su configuración y sus propios formatos de error.
**Decisión:** se usa solo `spring-security-crypto` (`BCryptPasswordEncoder`, envuelto en `shared.util.ContrasenaUtil`) para el hash de las contraseñas, `jjwt` para firmar y leer los JWT, y un filtro propio en `shared.filter` que deja la `SesionActual` en la petición y responde con el envoltorio de la API cuando no hay sesión.
**Alternativas descartadas:** Spring Security completo (`SecurityFilterChain`, `UserDetailsService`, `JwtDecoder`): para un filtro de JWT y un hash de contraseña es más complejo que el filtro propio, y sus errores no usan el envoltorio `{ data, messages }` sin trabajo extra.
**Consecuencias:** las autorizaciones (quién puede hacer qué) se comprueban en el filtro y en los casos de uso, no con anotaciones de Spring Security. Las rutas públicas las decide `shouldNotFilter` del filtro. Se aplica en [Autenticación y sesión](arquitectura.md#autenticación-y-sesión).
