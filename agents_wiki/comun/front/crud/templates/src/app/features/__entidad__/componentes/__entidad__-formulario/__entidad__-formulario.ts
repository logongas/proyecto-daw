import { Component, computed, inject, Injector, input } from '@angular/core';
// CAMPOS: importar también los validadores que se usen (email, maxLength, minLength, pattern...) y `apply` si alguna
// acción tiene reglas propias
import { FieldTree, FormField, required, schema } from '@angular/forms/signals';

import { __Entidad__ } from '../../../../api/__entidad__/__entidad__.model';
import { CampoEdicion } from '../../../../shared/ui/componentes/campo-edicion/campo-edicion';
import { CampoLectura } from '../../../../shared/ui/componentes/campo-lectura/campo-lectura';
import { AccionCrud, ModoFormulario, ReglasFormulario, Validable, validarFormulario } from '../../../../util/formulario';
import { ResultMessage } from '../../../../util/result-message';

/**
 * El valor del formulario: el modelo de `api/` con obligatorios los campos de solo escritura, que en el modelo son
 * opcionales y así `[formField]` no puede enlazarlos (ADR-05 de crud/ADR.md).
 */
// CAMPOS: los campos de solo escritura, obligatorios: `__Entidad__ & { contrasena: string }`. Sin ninguno, queda como está.
export type __Entidad__FormularioValor = __Entidad__;

/** Las validaciones comunes a todas las acciones. */
const comunes = schema<__Entidad__FormularioValor>((p) => {
  // CAMPOS: los validadores de cada campo que valen en todas las acciones (se repite), cada uno con su message, con
  // los textos de la especificación. Solo `required` falla con el valor vacío: `pattern`, `email`, `minLength`... lo
  // dan por bueno, así que un campo vacío da un único mensaje.
  required(p.nombre, { message: 'Escribe el nombre' });
});

/**
 * Las validaciones de `mlt-__entidad__-formulario`, un esquema por acción (ADR-07 de crud/ADR.md). Son privadas del
 * componente: quien hace la acción se las pide con `validar(accion)`. Todo validador lleva su message, con el nombre
 * del campo dentro (ADR-04 de crud/ADR.md).
 */
const reglas: ReglasFormulario<__Entidad__FormularioValor> = {
  // CAMPOS: una regla que solo es de una acción va en el esquema de esa acción, que incluye las comunes con `apply`:
  // `crear: schema<__Entidad__FormularioValor>((p) => { apply(p, comunes); required(p.contrasena, { message: 'Escribe la contraseña' }); }),`
  // Una validación cruzada (entre varios campos) va sobre la raíz, `validate(p, ...)`, y su mensaje sale sin `field`.
  // Si ninguna acción tiene reglas propias, queda como está.
  crear: comunes,
  modificar: comunes,
};

/**
 * Los campos para editar un __entidadCamel__, enlazados a un formulario de Signal Forms que crea quien lo usa (sin reglas).
 * Es `Validable`: quien lo usa valida lo escrito al hacer la acción, con `validar(accion)` (ADR-07 de crud/ADR.md).
 * En edit enseña además los campos calculados, de solo lectura.
 */
@Component({
  selector: 'mlt-__entidad__-formulario',
  imports: [FormField, CampoEdicion, CampoLectura],
  templateUrl: './__entidad__-formulario.html',
  // CAMPOS: si hay una nota bajo un campo, añadir
  // `.nota { margin: 0; font: var(--mat-sys-body-small); color: var(--mat-sys-on-surface-variant); }`
  styles: ':host { display: flex; flex-direction: column; gap: 1rem; }',
})
export class __Entidad__Formulario implements Validable {
  private readonly injector = inject(Injector);

  readonly formulario = input.required<FieldTree<__Entidad__FormularioValor>>();
  readonly modo = input.required<ModoFormulario>();

  // Un campo calculado es opcional en el modelo y no tiene un FieldTree seguro: se lee del valor.
  protected readonly valor = computed(() => this.formulario()().value());

  validar(accion: AccionCrud): ResultMessage[] {
    return validarFormulario(this.formulario()().value, reglas[accion], this.injector);
  }
}
