import { Component, computed, inject, Injector, input } from '@angular/core';
import { FieldTree, FormField, maxLength, required, schema } from '@angular/forms/signals';

import { Producto } from '../../../../api/producto/producto.model';
import { CampoEdicion } from '../../../../shared/ui/componentes/campo-edicion/campo-edicion';
import { CampoLectura } from '../../../../shared/ui/componentes/campo-lectura/campo-lectura';
import { AccionCrud, ModoFormulario, ReglasFormulario, Validable, validarFormulario } from '../../../../util/formulario';
import { ResultMessage } from '../../../../util/result-message';

/**
 * El valor del formulario: el modelo de `api/` con obligatorios los campos de solo escritura, que en el modelo son
 * opcionales y así `[formField]` no puede enlazarlos (ADR-05 de crud/ADR.md). Producto no tiene ninguno.
 */
export type ProductoFormularioValor = Producto;

/** Las validaciones comunes a todas las acciones. */
const comunes = schema<ProductoFormularioValor>((p) => {
  required(p.nombre, { message: 'Escribe el nombre' });
  maxLength(p.descripcion, 200, {
    message: 'La descripción no puede tener más de 200 caracteres',
  });
});

/**
 * Las validaciones de `mlt-producto-formulario`, un esquema por acción (ADR-07 de crud/ADR.md). Son privadas del
 * componente: quien hace la acción se las pide con `validar(accion)`. Todo validador lleva su message, con el nombre
 * del campo dentro (ADR-04 de crud/ADR.md).
 */
const reglas: ReglasFormulario<ProductoFormularioValor> = {
  // Producto no tiene ninguna regla que sea solo de una acción: las dos usan las comunes. Una que solo es de una
  // acción va en el esquema de esa acción: `crear: schema((p) => { apply(p, comunes); required(p.contrasena, ...); })`.
  crear: comunes,
  modificar: comunes,
};

/**
 * Los campos para editar un producto, enlazados a un formulario de Signal Forms que crea quien lo usa (sin reglas).
 * Es `Validable`: quien lo usa valida lo escrito al hacer la acción, con `validar(accion)` (ADR-07 de crud/ADR.md).
 * En edit enseña además los campos calculados, de solo lectura.
 */
@Component({
  selector: 'mlt-producto-formulario',
  imports: [FormField, CampoEdicion, CampoLectura],
  templateUrl: './producto-formulario.html',
  styles: ':host { display: flex; flex-direction: column; gap: 1rem; }',
})
export class ProductoFormulario implements Validable {
  private readonly injector = inject(Injector);

  readonly formulario = input.required<FieldTree<ProductoFormularioValor>>();
  readonly modo = input.required<ModoFormulario>();

  // Un campo calculado es opcional en el modelo y no tiene un FieldTree seguro: se lee del valor.
  protected readonly valor = computed(() => this.formulario()().value());

  validar(accion: AccionCrud): ResultMessage[] {
    return validarFormulario(this.formulario()().value, reglas[accion], this.injector);
  }
}
