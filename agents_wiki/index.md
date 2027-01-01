# Wiki de proyecto-daw

Aplicaciones del proyecto de 2º de DAW, un negocio formado por una cadena de empresas del mueble. Cada aplicación es independiente, se hace con Angular y Spring Boot y se comunica con las demás por RabbitMQ.

Esta wiki cuenta qué hace cada aplicación, cómo está construida y por qué. Cada aplicación tiene su carpeta con su propio `index.md`: sus páginas se listan en él, no en este. Lo técnico que vale para todas las aplicaciones está en `comun/` y se lista aquí.

- [Cómo funciona esta wiki](wiki.md) — Carpetas por aplicación, estructura común, nombres reservados y formato de cada fichero

## Común a todas las aplicaciones

- [API](comun/api.md) — Contrato entre front y back de todas las aplicaciones: rutas REST con el nombre de la clase que devuelven, todas las respuestas, también las de error, con data y messages, verbos y respuestas de un CRUD, y estado y excepción de cada error
- [Tests e2e](comun/e2e.md) — Dónde van los tests e2e (de Playwright) de todas las aplicaciones: la carpeta front/e2e/ fuera de src/, el config, seed.spec.ts y fixtures.ts, una subcarpeta por fichero de escenarios y el nombre test-NNN-<slug> del guion y del test
- [Decisiones comunes](comun/ADR.md) — Decisiones de front y back que valen para todas las aplicaciones: excepciones comunes con un estado cada una, rutas de la API con el nombre de la clase que devuelven y todas las respuestas, también las de error, en un envoltorio con datos y mensajes
- [Arquitectura del front](comun/front/arquitectura.md) — Arquitectura de Angular de todas las aplicaciones: carpetas, nombres, tipos de util, cómo se leen las respuestas de la API, cómo se muestran sus mensajes en la página con mlt-mensajes y se validan los formularios con Signal Forms, core/auth con la sesión en una cookie HttpOnly (guards, interceptor, GET /api/Sesion con 200 y data null sin sesión), marcos y login de common/, componentes de una entidad en features (tabla, formulario y ficha, y cómo se nombran sus variantes), rutas, uso de Angular Material, quién importa de quién y cómo se crea el proyecto con ng new
- [Diseño gráfico](comun/front/diseno-grafico/TEMA.md) — Cómo se tienen que ver las pantallas de cualquier aplicación y qué valor se usa en cada caso: el carácter, qué cambia cada aplicación, cómo se diseña una pantalla, jerarquía, espaciado, tipografía, color, profundidad, botones, formularios, tablas, diálogos, estados, iconos e imágenes, y el repaso final de una pantalla
- [Estilos](comun/front/estilos/TEMA.md) — Cómo se escribe el SASS/CSS de cualquier aplicación: dónde va cada estilo, las carpetas de src/styles, styles.scss, el reset, qué vigila stylelint y cómo se monta en una aplicación nueva
- [CRUD del front](comun/front/crud/TEMA.md) — Cómo se hace un CRUD (mantenimiento) en el front de Angular de todas las aplicaciones: qué hay que tener antes, ficheros, reglas de pantalla, servicio y modelo de api/, validación con Signal Forms (textos de la especificación, validaciones por acción en el componente del formulario (`Validable`), campos de solo escritura), listado con su componente tabla, detalle en diálogo con modos new y edit y su componente formulario, borrado con confirmación, tests, y el script, las plantillas y los ejemplos para generar uno nuevo que compile y pase sus tests a la primera
- [CRUD del back](comun/back/crud/TEMA.md) — Cómo se hace un CRUD (mantenimiento) en el back de Spring Boot de todas las aplicaciones: qué hay que tener antes, los ficheros de cada capa de un módulo, la migración de Flyway, DTO de entrada con Bean Validation y sus mensajes, reglas de negocio y unicidad con BusinessRuleException, JdbcClient, caso de uso transaccional, HttpApi y controller, los tests de servicio, de controller y de arquitectura, y cómo probarlo con la aplicación arrancada; con el módulo trabajador como ejemplo
- [Arquitectura del back](comun/back/arquitectura.md) — Arquitectura de Spring Boot de todas las aplicaciones: monolito modular, módulos, módulo shared, capas, árbol de paquetes, nombres, objetos de cada capa, envoltorio de las respuestas, avisos de una operación correcta, mensajes de RabbitMQ, errores y validación, autenticación y sesión, contraseñas, transacciones, quién importa de quién, tests, versiones y dependencias de un back nuevo, y el tema del CRUD en el back
- [Decisiones comunes del back](comun/back/ADR.md) — Decisiones del back que valen para todas las aplicaciones: monolito modular, contrato HTTP en interfaces Java, salidas en persistence, transacción en el caso de uso, acceso a datos con JdbcClient y contraseñas y JWT sin Spring Security

## Aplicaciones

- [Banco](banco/index.md) — Cuentas, tarjetas y transferencias
