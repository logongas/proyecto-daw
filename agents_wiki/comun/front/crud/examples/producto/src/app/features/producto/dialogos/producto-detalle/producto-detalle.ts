import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, linkedSignal, signal, viewChild } from '@angular/core';
import { form } from '@angular/forms/signals';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { mensajesError } from '../../../../api/api';
import { ProductoApi } from '../../../../api/producto/producto-api';
import { Boton } from '../../../../shared/ui/componentes/boton/boton';
import { Dialogo } from '../../../../shared/ui/componentes/dialogo/dialogo';
import { Mensajes } from '../../../../shared/ui/componentes/mensajes/mensajes';
import { Recurso } from '../../../../shared/ui/componentes/recurso/recurso';
import { ConfirmacionService } from '../../../../shared/ui/dialogos/confirmacion/confirmacion-service';
import { ProductoFormulario, ProductoFormularioValor } from '../../componentes/producto-formulario/producto-formulario';
import { AccionCrud, ModoFormulario, Validable } from '../../../../util/formulario';
import { ResultMessage } from '../../../../util/result-message';

/** Lo que recibe el diálogo. Sin `id` es el modo new; con `id`, el modo edit. */
export interface DatosProductoDetalle {
  titulo: string;
  id?: number;
}

@Component({
  imports: [Boton, Dialogo, Recurso, Mensajes, ProductoFormulario],
  templateUrl: './producto-detalle.html',
})
export class ProductoDetalle {
  protected readonly datos = inject<DatosProductoDetalle>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject<MatDialogRef<ProductoDetalle, boolean>>(MatDialogRef);
  private readonly productoApi = inject(ProductoApi);
  private readonly confirmacion = inject(ConfirmacionService);

  readonly id = signal(this.datos.id);
  readonly modo: ModoFormulario = this.datos.id === undefined ? 'new' : 'edit';
  // La acción de «Guardar»: de ella, y no del modo, dependen las validaciones y la llamada a la API.
  readonly accion: AccionCrud = this.modo === 'new' ? 'crear' : 'modificar';

  // En modo edit se vuelve a leer de la API; en modo new no hace ninguna petición.
  readonly recurso = this.productoApi.getProducto(this.id);
  readonly producto = linkedSignal<ProductoFormularioValor>(
    // Los campos editables vacíos ('', nunca undefined), en el orden de la pantalla (es el orden en que salen los
    // mensajes de validación), y encima lo que dice la API.
    () => ({ nombre: '', descripcion: '', ...this.recurso.value()?.data }),
  );

  // Solo enlaza los campos, sin reglas: se validan dentro de cada acción, con las reglas de esa acción (ADR-07 de
  // crud/ADR.md).
  readonly formulario = form(this.producto);
  // Quien valida: el componente del formulario (ADR-07). No está mientras se carga la entidad ni si la carga falla.
  private readonly validable = viewChild<Validable>(ProductoFormulario);

  readonly mensajes = signal<ResultMessage[]>([]);

  guardar(): void {
    const validable = this.validable();
    if (!validable) {
      // Sin formulario en pantalla no hay nada que guardar.
      return;
    }
    // La validación se hace aquí, con las reglas de la acción, y no con submit(): los errores van en mlt-mensajes,
    // no en los campos.
    const mensajes = validable.validar(this.accion);
    // Se escriben siempre: si la validación pasa, se borran los mensajes de la pulsación anterior.
    this.mensajes.set(mensajes);
    if (mensajes.length > 0) {
      return;
    }
    const producto = this.producto();
    const peticion =
      this.accion === 'crear'
        ? this.productoApi.crear(producto)
        : this.productoApi.modificar(this.id()!, producto);
    peticion.subscribe({
      next: () => this.dialogRef.close(true),
      error: (error: HttpErrorResponse) => this.mensajes.set(mensajesError(error)),
    });
  }

  async borrar(): Promise<void> {
    const producto = this.producto();
    const titulo = `¿Borrar a ${producto.nombre}?`;
    if (
      !(await this.confirmacion.open(
        { titulo, funcion: 'peligrosa' },
        'Se borrará el producto. Esto no se puede deshacer.',
      ))
    ) {
      return;
    }
    this.productoApi.borrar(this.id()!).subscribe({
      next: () => this.dialogRef.close(true),
      error: (error: HttpErrorResponse) => this.mensajes.set(mensajesError(error)),
    });
  }

  cancelar(): void {
    this.dialogRef.close(false);
  }
}
