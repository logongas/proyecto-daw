---
description: "Decisiones de un CRUD en el back de Spring Boot: un DTO de entrada para el alta y otro para la modificación cuando validan distinto, y la unicidad comprobada en el servicio además del índice único de la tabla"
---

# Decisiones de un CRUD en el back

## ADR-01 · El alta y la modificación tienen cada una su DTO de entrada cuando validan distinto

**Contexto:** el alta y la modificación de una entidad casi siempre reciben los mismos campos, pero a veces uno es obligatorio en una y opcional en la otra (una contraseña: se exige al dar de alta y, al modificar, vacía significa «no cambiarla»). Bean Validation valida el DTO sin saber en qué operación está, y cada campo tiene que dar un único mensaje.
**Decisión:** si validan lo mismo, un solo `<Entidad>Request`; si no, `<Entidad>AltaRequest` y `<Entidad>ModificacionRequest`, cada uno con sus anotaciones y los textos de la especificación. El front sigue con un solo modelo (ADR-03 de [`comun/front/crud/ADR.md`](../../front/crud/ADR.md)).
**Alternativas descartadas:** un solo DTO con grupos de validación (`@Validated(Alta.class)`): hay que declarar los grupos, anotar cada restricción con el suyo y llevarlos al `*HttpApi`, y el contrato OpenAPI sigue sin decir qué grupo manda en cada operación. Un solo DTO que valida lo común y el resto en el servicio: el mensaje deja de ser un `400` de formato y se mezcla con las reglas de negocio.
**Consecuencias:** dos `record` casi iguales y un método `toModel` por cada uno. El contrato de la API (`*HttpApi`) dice qué cuerpo lleva cada operación.

## ADR-02 · La unicidad se comprueba en el servicio y, además, con un índice único en la tabla

**Contexto:** un campo que no puede repetirse (email, DNI) tiene que dar un mensaje claro en su campo, y a la vez no puede quedar repetido si dos altas llegan al mismo tiempo. Cuando fallan varios campos a la vez, la especificación quiere todos los mensajes juntos.
**Decisión:** el servicio consulta por cada campo único (`buscarPor<Campo>`) y, si lo encontrado es de otra entidad, acumula un `ResultMessage` en ese campo; lanza una sola `BusinessRuleException` con todos (`422`). Además, la tabla tiene un índice único por cada uno (`uk_<tabla>_<campo>`) como última barrera.
**Alternativas descartadas:** solo el índice único y traducir la excepción de la base de datos (`DuplicateKeyException`) a un mensaje: la excepción dice qué índice falló pero solo uno cada vez, depende del texto de cada motor y la transacción ya está marcada para deshacer. Solo la comprobación del servicio: dos peticiones simultáneas podrían crear un duplicado.
**Consecuencias:** una consulta más por campo único en cada alta y modificación, y una carrera (rara) acaba en un `500` por el índice único en vez de en el mensaje de usuario; en un CRUD de trabajadores internos se acepta. Modificar sin cambiar el campo propio no es un duplicado: se compara el `id` de lo encontrado con el de lo que se modifica.
