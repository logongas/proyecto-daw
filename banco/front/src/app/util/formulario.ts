import { Injector, WritableSignal } from '@angular/core';
import { FieldTree, form, Schema } from '@angular/forms/signals';

import { ResultMessage } from './result-message';

/**
 * El modo de un formulario de una entidad: `new` si la entidad aún no existe (no tiene `id`) y `edit` si ya existe.
 * Es el estado de la pantalla: decide qué se carga, qué se enseña y qué acciones se ofrecen. No decide las
 * validaciones: esas dependen de la acción que se va a hacer (`ReglasFormulario`).
 * Es una unión de literales y no un `enum` (ADR-08 de crud/ADR.md): en las plantillas se compara con el texto
 * (`modo() === 'edit'`) y, con `strictTemplates`, un valor que no es del tipo no compila.
 */
export type ModoFormulario = 'new' | 'edit';

/** Las acciones de un CRUD que validan el formulario antes de llamar a la API. */
export type AccionCrud = 'crear' | 'modificar';

/** Las reglas de validación de un formulario: un esquema por cada acción que se puede hacer con él. */
export type ReglasFormulario<T, A extends string = AccionCrud> = Record<A, Schema<T>>;

/**
 * Lo que implementa un componente que sabe validar lo que edita: quien lo usa le pide `validar(accion)` y recibe los
 * mensajes que se enseñan en `mlt-mensajes` (ninguno si es válido), sin saber qué reglas tiene ni dónde están.
 */
export interface Validable<A extends string = AccionCrud> {
  validar(accion: A): ResultMessage[];
}

/**
 * Traduce los errores de un formulario de Signal Forms a la lista de `ResultMessage`
 * que se enseña en `mlt-mensajes`, igual que `mensajesError()` de `api/api.ts` hace
 * con los de la API.
 *
 * Sin `label`: el `message` de cada validador ya nombra el campo («El nombre es obligatorio»).
 * Por eso todo validador lleva su `message`.
 */
export function mensajesFormulario(formulario: FieldTree<unknown>): ResultMessage[] {
  return formulario().errorSummary().map((error): ResultMessage => ({
    severity: 'ERROR',
    // Un error puesto sobre el formulario entero (una validación cruzada) no es de ningún campo: la raíz no tiene padre.
    ...(error.fieldTree === formulario ? {} : { field: String(error.fieldTree().keyInParent()) }),
    message: error.message ?? 'El valor no es válido',
  }));
}

/**
 * Valida el modelo de un formulario con el esquema de una acción y devuelve los mensajes que se enseñan en
 * `mlt-mensajes` (ninguno si es válido). Con ella implementa `validar()` un componente `Validable`. Se llama dentro
 * de la acción, al pulsar el botón, cuando ya se sabe qué se va a hacer; ahí no hay contexto de inyección y por eso
 * recibe el `Injector`.
 */
export function validarFormulario<T>(modelo: WritableSignal<T>, esquema: Schema<T>, injector: Injector): ResultMessage[] {
  return mensajesFormulario(form(modelo, esquema, { injector }));
}
