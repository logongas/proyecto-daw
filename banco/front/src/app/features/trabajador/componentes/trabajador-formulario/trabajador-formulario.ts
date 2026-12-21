import { Component, computed, inject, Injector, input } from '@angular/core';
import { apply, email, FieldTree, FormField, minLength, pattern, required, schema } from '@angular/forms/signals';

import { Trabajador } from '../../../../api/trabajador/trabajador.model';
import { CampoEdicion } from '../../../../shared/ui/componentes/campo-edicion/campo-edicion';
import { CampoLectura } from '../../../../shared/ui/componentes/campo-lectura/campo-lectura';
import { AccionCrud, ModoFormulario, ReglasFormulario, Validable, validarFormulario } from '../../../../util/formulario';
import { ResultMessage } from '../../../../util/result-message';

/**
 * El valor del formulario: `contrasena` es obligatorio (en `Trabajador` es opcional) para que `formulario.contrasena`
 * exista (ADR-05 de crud/ADR.md).
 */
export type TrabajadorFormularioValor = Trabajador & { contrasena: string };

/** Las validaciones comunes a todas las acciones. */
const comunes = schema<TrabajadorFormularioValor>((p) => {
  required(p.nombre, { message: 'Escribe el nombre' });
  required(p.apellidos, { message: 'Escribe los apellidos' });
  required(p.dni, { message: 'Escribe el DNI' });
  // La letra la comprueba el back con DniUtil (RES-04); aquí solo el formato.
  pattern(p.dni, /^\d{8}[A-Z]$/, { message: 'El DNI no es válido' });
  required(p.email, { message: 'Escribe el email' });
  email(p.email, { message: 'El email no es válido' });
  minLength(p.contrasena, 8, { message: 'La contraseña debe tener al menos 8 caracteres' });
});

/**
 * Las validaciones de `mlt-trabajador-formulario`, un esquema por acción. Son privadas del componente: quien hace la
 * acción se las pide con `validar(accion)`. Todo validador lleva su message, con el nombre del campo dentro
 * (ADR-04 de crud/ADR.md).
 */
const reglas: ReglasFormulario<TrabajadorFormularioValor> = {
  crear: schema<TrabajadorFormularioValor>((p) => {
    apply(p, comunes);
    required(p.contrasena, { message: 'Escribe la contraseña' });
  }),
  // Al modificar, la contraseña vacía se permite y conserva la anterior (VAL-11, RN-02).
  modificar: comunes,
};

/**
 * Los campos para editar un trabajador, enlazados a un formulario de Signal Forms que crea quien lo usa
 * (sin reglas). Es `Validable`: quien lo usa valida lo escrito al hacer la acción, con `validar(accion)` (ADR-07 de
 * crud/ADR.md). En edit enseña además la fecha de alta y la nota de la contraseña.
 */
@Component({
  selector: 'mlt-trabajador-formulario',
  imports: [FormField, CampoEdicion, CampoLectura],
  templateUrl: './trabajador-formulario.html',
  styles: `
    :host { display: flex; flex-direction: column; gap: 1rem; }
    .nota { margin: 0; font: var(--mat-sys-body-small); color: var(--mat-sys-on-surface-variant); }
  `,
})
export class TrabajadorFormulario implements Validable {
  private readonly injector = inject(Injector);

  readonly formulario = input.required<FieldTree<TrabajadorFormularioValor>>();
  readonly modo = input.required<ModoFormulario>();

  // Un campo calculado es opcional en el modelo y no tiene un FieldTree seguro: se lee del valor.
  protected readonly valor = computed(() => this.formulario()().value());

  validar(accion: AccionCrud): ResultMessage[] {
    return validarFormulario(this.formulario()().value, reglas[accion], this.injector);
  }
}
