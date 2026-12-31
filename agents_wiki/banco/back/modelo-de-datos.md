---
description: "Tablas de la base de datos del banco y sus migraciones de Flyway: tabla trabajador sin borrado lógico, índices únicos y trabajador inicial"
---

# Modelo de datos

Las tablas las crea Flyway al arrancar el back, con las migraciones de `banco/back/src/main/resources/db/migration/` (`V<n>__<nombre>.sql`). Es el único sitio donde se define el esquema: ni JPA ni Hibernate lo generan (ADR-05 de [`comun/back/ADR.md`](../../comun/back/ADR.md)). Cada tabla de un módulo es solo de ese módulo ([módulos](../../comun/back/arquitectura.md#módulos)). Hoy solo existe la de los trabajadores; el resto del banco (clientes, cuentas, tarjetas, bancos...) está pendiente de hacer.

## trabajador

Una fila por trabajador del panel (módulo `trabajador`). Migración `V1__trabajador.sql`.

| Columna | Tipo | Notas |
|---------|------|-------|
| `id` | `BIGINT`, clave primaria | `AUTO_INCREMENT`. Lo da la base de datos |
| `nombre` | `VARCHAR(100)`, obligatoria | |
| `apellidos` | `VARCHAR(100)`, obligatoria | |
| `dni` | `VARCHAR(9)`, obligatoria | 8 dígitos y la letra que le corresponde |
| `email` | `VARCHAR(100)`, obligatoria | |
| `contrasena` | `VARCHAR(100)`, obligatoria | El hash BCrypt, nunca la contraseña en claro (un hash BCrypt son 60 caracteres) |
| `fecha_alta` | `DATE`, obligatoria | El día del alta, que no cambia nunca |

- **Sin borrado lógico**: no hay columna de «borrado». Borrar un trabajador borra su fila (`DELETE`), y su email y su DNI se pueden volver a usar.
- **Índices únicos** `uk_trabajador_email` y `uk_trabajador_dni`: no hay dos trabajadores con el mismo email ni con el mismo DNI. El servicio ya lo comprueba y responde `422` con un mensaje por campo; el índice es la última barrera si dos altas coinciden a la vez.
- Los nombres de columna son `snake_case` (`fecha_alta`); los de los campos Java, `camelCase` (`fechaAlta`). La conversión se hace a mano en el DAO (`TrabajadorDaoImpl`).

### Trabajador inicial

La migración `V2__trabajador_inicial.sql` inserta el único trabajador con el que se instala el banco (ADR-02 de [`comun/ADR.md`](../comun/ADR.md)): Administrador Banco Mislata, DNI `12345678Z`, email `admin@bancomislata.es`, contraseña `admin1234` y `fecha_alta` el día de la instalación (`CURRENT_DATE`).

La contraseña va en la migración como el hash BCrypt de `admin1234` (`$2a$10$...`). Para otra contraseña se genera un hash nuevo y se copia al SQL, como cuenta [Contraseñas, fechas y migraciones](../../comun/back/arquitectura.md#contraseñas-fechas-y-migraciones).

## Cómo se cambia el esquema

Una migración que ya se ha aplicado no se edita: se añade una nueva con el número siguiente. Para empezar de cero en local se lanza `just reset-database-develop` (ver [compilar y arrancar](../comun/compilar-y-arrancar.md#vaciar-la-base-de-datos)).
