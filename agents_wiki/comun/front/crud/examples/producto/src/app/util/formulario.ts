import { FieldTree } from '@angular/forms/signals';

import { ResultMessage } from './result-message';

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
    field: String(error.fieldTree().keyInParent()),
    message: error.message ?? 'El valor no es válido',
  }));
}
