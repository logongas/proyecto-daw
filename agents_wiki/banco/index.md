# Wiki del Banco

Banco Mislata guarda el dinero de particulares y empresas en cuentas, les da tarjetas para pagar y mueve el dinero con transferencias. Se hace con Angular (front) y Spring Boot (back), y se comunica con VISA, con otros bancos y con las empresas. Es la única aplicación que no vende nada físico: vende cuentas, y su «tienda» es la banca online. No emite facturas ni cobra comisiones: no lleva facturas emitidas ni recibidas, ni IVA.

El código está en `banco/back` y `banco/front`; lo que todavía no está hecho sale de la especificación y las páginas lo marcan como pendiente. Hoy están hechos el panel de los trabajadores (portada, entrada, menú y CRUD de trabajadores) y su sesión.

[Especificación del banco](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:banco)

## Dominio

- [Glosario del dominio](dominio/glosario.md) — Las palabras del negocio del banco que ya están hechas (trabajador, panel, sesión, borrar, borrado propio, trabajador inicial) y qué significan
- [Usuarios](dominio/usuarios.md) — Quién usa el panel del banco hoy, el trabajador, con qué datos se guarda, qué puede hacer, quién gestiona a quién, que nadie se borra a sí mismo y cuál es el trabajador inicial
- [Pantallas](dominio/pantallas/TEMA.md) — Las pantallas del banco que están hechas, qué enseña cada una y qué pasa al usar sus botones, desde la portada hasta el CRUD de trabajadores, y cómo se enseñan los mensajes en todas

## Común

- [Decisiones comunes](comun/ADR.md) — Decisiones que afectan a front y back
- [Arquitectura](comun/arquitectura.md) — Qué partes hay y cómo se comunican
- [API](comun/api.md) — Contrato entre front y back: rutas, cuerpos, respuestas y errores de Trabajador y Sesion (entrar, leer y salir), y qué usan VISA y las empresas
- [Integraciones](comun/integraciones/TEMA.md) — Contrato con VISA, otros bancos y empresas: API HTTP, colas de RabbitMQ, mensajes y escenarios
- [Compilar y arrancar](comun/compilar-y-arrancar.md) — Carpetas del código, recetas de just, puertos y .env, MariaDB en Docker, cómo se lanzan y se paran los servicios, y la configuración: propiedades de Spring, datos propios del banco y RabbitMQ
- [Despliegue](comun/despliegue.md) — Cómo se despliega la aplicación
- [Tests e2e](comun/e2e.md) — Los tests e2e automáticos del banco (Playwright en banco/front/e2e, config, seed y fixture de errores, cómo se lanzan con just test-online-slow o sueltos) y cómo se prueba en el navegador con playwright-cli (arranque con just, datos de partida por la propia app y por SQL, qué escenarios se recorrieron a mano y cómo)
- [Git](comun/git.md) — Commits, ramas e issues

## Front

- [Decisiones del front](front/ADR.md) — Decisiones que afectan solo al front
- [Arquitectura del front](front/arquitectura.md) — Lo propio del front del banco: versiones y cómo se creó el proyecto, proxy de /api, cómo están repartidos sus estilos, componentes de shared/ui que existen, árbol de rutas con sus zonas públicas y privadas, core/auth con GET /api/Sesion, marco del panel, menú lateral y login
- [Diseño gráfico](front/diseno-grafico.md) — El color principal del banco (cian) y la disposición de sus pantallas: portada, entrada al panel, marco del panel, listado, detalle y confirmación
- [Glosario del front](front/glosario.md) — Las palabras propias del front del banco y qué significan: marco, panel, zona pública y privada, opción desactivada y sesión
- [Componentes](front/componente/TEMA.md) — Cómo se crea un componente y sus plantillas
- [Diálogos](front/dialogo/TEMA.md) — Cómo se crea un diálogo y sus ejemplos

## Back

- [Decisiones del back](back/ADR.md) — Decisiones que afectan solo al back: la sesión en una cookie HttpOnly con un JWT sin caducidad y GET /api/Sesion, que sin sesión responde 200 con data null, para saber quién está conectado
- [Arquitectura del back](back/arquitectura.md) — Lo propio del back del banco: versiones y dependencias, paquete raíz, los módulos shared, trabajador y sesion, acceso a datos con JdbcClient, OpenAPI y tests
- [Modelo de datos](back/modelo-de-datos.md) — Tablas de la base de datos del banco y sus migraciones de Flyway: tabla trabajador sin borrado lógico, índices únicos y trabajador inicial
- [Glosario del back](back/glosario.md) — Las palabras propias del back y qué significan: sesión, sesión actual y trabajador conectado
- [Seguridad](back/seguridad.md) — Autenticación, permisos y API key: cómo es la sesión del trabajador (cookie sesion con un JWT HS256 sin caducidad, filtro de /api, rutas públicas, BCrypt, clave del servidor) y qué exige la especificación para clientes, empresas y VISA, que todavía no está hecho
- [Repositorios](back/repository/TEMA.md) — Cómo se crea un repositorio y sus plantillas
- [Servicios](back/servicio/TEMA.md) — Cómo se crea un servicio y sus ejemplos
