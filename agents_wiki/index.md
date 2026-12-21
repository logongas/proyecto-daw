# Wiki de proyecto-daw

Aplicaciones del proyecto de 2º de DAW, un negocio formado por una cadena de empresas del mueble. Cada aplicación es independiente, se hace con Angular y Spring Boot y se comunica con las demás por RabbitMQ.

Esta wiki cuenta qué hace cada aplicación, cómo está construida y por qué. Cada aplicación tiene su carpeta con su propio `index.md`: sus páginas se listan en él, no en este. Lo técnico que vale para todas las aplicaciones está en `comun/` y se lista aquí.

- [Cómo funciona esta wiki](wiki.md) — Carpetas por aplicación, estructura común, nombres reservados y formato de cada fichero

## Común a todas las aplicaciones

- [API](comun/api.md) — Contrato entre front y back de todas las aplicaciones: rutas REST con el nombre de la clase que devuelven, todas las respuestas, también las de error, con data y messages, verbos y respuestas de un CRUD, y estado y excepción de cada error
- [Decisiones comunes](comun/ADR.md) — Decisiones de front y back que valen para todas las aplicaciones: excepciones comunes con un estado cada una, rutas de la API con el nombre de la clase que devuelven y todas las respuestas, también las de error, en un envoltorio con datos y mensajes
- [Arquitectura del front](comun/front/arquitectura.md) — Arquitectura de Angular de todas las aplicaciones: carpetas, nombres, tipos de util, cómo se leen las respuestas de la API, cómo se muestran sus mensajes en la página con mlt-mensajes y se validan los formularios con Signal Forms, rutas, uso de Angular Material y quién importa de quién
- [CRUD del front](comun/front/crud/TEMA.md) — Cómo se hace un CRUD (mantenimiento) en el front de Angular de todas las aplicaciones: ficheros, reglas de pantalla, servicio y modelo de api/, validación con Signal Forms, listado, detalle en diálogo con modos new y edit, baja con confirmación, tests, y las plantillas y el ejemplo para generar uno nuevo
- [Arquitectura del back](comun/back/arquitectura.md) — Arquitectura de Spring Boot de todas las aplicaciones: monolito modular, módulos, módulo shared, capas, árbol de paquetes, nombres, objetos de cada capa, envoltorio de las respuestas, avisos de una operación correcta, mensajes de RabbitMQ, errores, transacciones y quién importa de quién
- [Decisiones comunes del back](comun/back/ADR.md) — Decisiones del back que valen para todas las aplicaciones: monolito modular, contrato HTTP en interfaces Java, salidas en persistence y transacción en el caso de uso

## Aplicaciones

- [Banco](banco/index.md) — Cuentas, tarjetas y transferencias
