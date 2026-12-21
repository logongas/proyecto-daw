---
description: "Decisiones de un CRUD en el front de Angular: el detalle es un diálogo sobre el listado sin ruta propia, formularios con Signal Forms, un solo modelo por entidad y mensajes de validación del cliente sin label"
---

# Decisiones de un CRUD

## ADR-01 · El detalle de un CRUD es un diálogo sobre el listado, sin ruta propia

**Contexto:** un CRUD necesita una pantalla para dar de alta, ver, modificar y dar de baja cada registro, y hay que decidir si es una página con su ruta o algo que se abre desde el listado.
**Decisión:** el detalle es un diálogo (`features/<entidad>/dialogos/<entidad>-detalle/`) que se abre encima del listado, con dos modos: `new` (sin `id`) y `edit` (con `id`). Sirve a la vez para ver y para modificar, con un solo botón «Guardar». El listado es la única ruta de la funcionalidad.
**Alternativas descartadas:** una ruta `:id` con una página de formulario: se pierde el listado de detrás y hay que volver a él y recargarlo a mano. Un detalle de solo lectura con una pantalla de edición aparte: una pantalla de más para lo mismo.
**Consecuencias:** las URL de la aplicación no llevan a un registro concreto. El servicio del detalle devuelve `true` cuando el listado tiene que recargarse (se ha guardado o dado de baja).

## ADR-02 · Los formularios se hacen con Signal Forms

**Contexto:** el detalle de un CRUD necesita un formulario con validaciones, y el resto del front ya trabaja con señales (`httpResource`, `linkedSignal`).
**Decisión:** los formularios se hacen con Signal Forms (`@angular/forms/signals`): el modelo es una señal, `form()` le pone los validadores, cada uno con su `message`, y los campos se enlazan con `[formField]`, también `mlt-campo-edicion`, que implementa `FormValueControl`.
**Alternativas descartadas:** Reactive Forms: es otro modelo (observables) aparte de las señales del resto del front y obliga a copiar los datos de la API al `FormGroup`. Template-driven (`ngModel`): peor tipado y más difícil de probar.
**Consecuencias:** hace falta Angular 22 o posterior, donde Signal Forms es estable. El modelo del formulario es un `linkedSignal` de lo que devuelve la API.

## ADR-03 · Una entidad tiene un solo modelo en el front, para leer y para guardar

**Contexto:** lo que devuelve la API de una entidad y lo que se le manda al guardarla no son iguales: el `id` y los campos calculados solo vienen de la API, y algunos campos (una contraseña) solo se mandan.
**Decisión:** un solo `interface <Entidad>` en `api/<entidad>/<entidad>.model.ts`, con opcionales el `id`, los campos calculados y los que la API no devuelve. Es también el modelo del formulario.
**Alternativas descartadas:** dos modelos, `<Entidad>` y `<Entidad>Guardar`: el doble de tipos que mantener y copiar de uno a otro para un CRUD que casi no los distingue.
**Consecuencias:** el back ignora en el cuerpo de `POST` y `PUT` el `id` y los campos calculados.

## ADR-04 · Los mensajes de validación del cliente no llevan label

**Contexto:** las validaciones que comprueba Angular se enseñan en `mlt-mensajes` como `ResultMessage`, que admite un `label` que se pinta delante del texto.
**Decisión:** `mensajesFormulario()` de `util/formulario.ts` solo rellena `severity`, `field` y `message`. El `message` de cada validador ya nombra el campo («El nombre es obligatorio»).
**Alternativas descartadas:** una constante de etiquetas por entidad: otro sitio más que mantener. Las etiquetas en los `metadata()` de Signal Forms: más código y más difícil de leer.
**Consecuencias:** todo validador lleva su `message` con el nombre del campo dentro; uno sin `message` saldría como «El valor no es válido».
