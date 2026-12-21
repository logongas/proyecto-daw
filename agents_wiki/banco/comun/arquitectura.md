---
description: "Qué partes hay y cómo se comunican"
---

# Arquitectura

El banco es una aplicación independiente con un front en **Angular** (`banco/front`) y un back en **Spring Boot** (`banco/back`), con su base de datos MariaDB. El front llama a la API REST del back en `/api` desde el mismo origen (en desarrollo, con el proxy de `banco/front/proxy.conf.mjs`), y la sesión del panel va en una cookie `HttpOnly` ([API](api.md), [compilar y arrancar](compilar-y-arrancar.md#el-front-en-desarrollo), [seguridad](../back/seguridad.md#la-sesión-del-trabajador)).

Con el resto del proyecto se comunicará así (**pendiente**: todavía no hay API para VISA ni para las empresas, ni RabbitMQ en el código):

| Con | Cómo |
|-----|------|
| VISA | VISA llama a la API HTTP del banco y le manda mensajes por RabbitMQ |
| Otros bancos de la clase | Mensajes por RabbitMQ, en los dos sentidos y sin claves |
| Empresas (tienda, fábrica, proveedores, transporte) | Llaman a la API HTTP del banco y reciben mensajes por RabbitMQ |

El detalle del contrato está en [integraciones](integraciones/TEMA.md).

La aplicación se despliega en `http://<alumno>.daw.cip.fpmislata.com`: esa es la URL de su API que se le da a VISA al darse de alta. La dirección `banco.daw.cip.fpmislata.com` de los diagramas y wireframes es solo de ejemplo. RabbitMQ está en `rabbitmq.daw.cip.fpmislata.com`. VISA está en `http://visa.daw.cip.fpmislata.com`.

Los requisitos de contenedores, tecnologías, tests y despliegue son los comunes a todas las aplicaciones: [requisitos no funcionales](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:requisitos-no-funcionales). Además, la especificación de [VISA](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:visa) le pide al banco:

- Integrarse con VISA es **obligatorio**: la API de retenciones y comercios y las colas de cargos y abonos. Sin ellas, VISA no puede cobrar con sus tarjetas ni en sus comercios.
- El banco es el único que guarda el CVV de las tarjetas.
- No retiene, carga ni abona dos veces la misma operación de VISA.

El código de banco, el nombre, el BIN y la API key de VISA irán en la fila del banco propio de la tabla de bancos, que crearán los datos iniciales (ADR-05 de [ADR.md](ADR.md)); esa tabla todavía no existe. Ver [compilar y arrancar](compilar-y-arrancar.md#configuración).
