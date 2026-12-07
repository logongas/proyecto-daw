---
description: "Cómo se compila, se configura y se arranca la aplicación"
---

# Compilar y arrancar

Cómo se compila y se arranca está pendiente de documentar: todavía no hay código.

## Configuración

### Datos propios del banco

El código del banco, su nombre, el BIN de sus tarjetas y la API key de VISA no son propiedades de Spring: van en la fila del banco propio de la tabla de bancos (ADR-05 de [ADR.md](ADR.md)). Los crean los **datos iniciales** que carga Flyway al crear el esquema, junto con el trabajador `admin@bancomislata.es` (ADR-02). Cada grupo pone ahí los suyos:

| Dato | Qué es | Ejemplo |
|------|--------|---------|
| Código | 4 dígitos que no repite otro grupo. Forma los nombres de las colas que lee el banco (`banco.transferencia.orden.{banco}`…), los IBAN de sus cuentas, el FUC de sus comercios y los ids de sus transferencias | `1234` |
| Nombre | El nombre del banco, que se puede cambiar después en el panel | `Banco Mislata` |
| BIN | 6 dígitos que empiezan por 4 y no repite otro banco. Es el principio del número de sus tarjetas | `411111` |
| API key de VISA | La clave con la que VISA llama a `/api/visa/...`. Es la misma en todos los bancos del proyecto y no la elige el grupo (ADR-04) | `FAKE-7f3a-9c21-4b8e-5d06-ad3f-67e3` |

El código y el BIN no se cambian una vez desplegado el banco: con ellos le conocen VISA y los demás bancos. Los nombres de las colas que lee el banco se forman al arrancar con el código leído de esa fila.

### Propiedades de Spring

Lo de RabbitMQ sí va en `application.properties`, o en las variables de entorno del `compose.yaml` en el despliegue, porque cambia entre el ordenador local y el servidor:

| Propiedad | Qué es | Ejemplo |
|-----------|--------|---------|
| `spring.rabbitmq.host` | Servidor de RabbitMQ: `localhost` en local y `rabbitmq.daw.cip.fpmislata.com` en el servidor del instituto (`SPRING_RABBITMQ_HOST`) | `localhost` |
| `spring.rabbitmq.username` y `spring.rabbitmq.password` | Usuario y contraseña de RabbitMQ; los del servidor de la clase los da el profesor (`SPRING_RABBITMQ_USERNAME` y `SPRING_RABBITMQ_PASSWORD`) | `guest` |
| `spring.rabbitmq.listener.simple.default-requeue-rejected` | Siempre `false`: si leer un mensaje falla, se descarta en vez de volver a la cola sin fin | `false` |

La página común de RabbitMQ pone el código del banco en una propiedad `banco.codigo`; aquí no se usa, porque el código está en la fila del banco propio.

En local se usa un RabbitMQ propio en Docker, no el de la clase: si el banco local se conecta al de la clase, le quita mensajes de sus colas al desplegado. Cómo se hace está en la página común de [RabbitMQ](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:rabbitmq).
