import { NgTemplateOutlet } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, linkedSignal, signal } from '@angular/core';
import { form, FormField, maxLength, required } from '@angular/forms/signals';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { mensajesError } from '../../../../api/api';
import { ProductoApi } from '../../../../api/producto/producto-api';
import { Producto } from '../../../../api/producto/producto.model';
import { CampoEdicion } from '../../../../shared/ui/componentes/campo-edicion/campo-edicion';
import { CampoLectura } from '../../../../shared/ui/componentes/campo-lectura/campo-lectura';
import { Dialogo } from '../../../../shared/ui/componentes/dialogo/dialogo';
import { Mensajes } from '../../../../shared/ui/componentes/mensajes/mensajes';
import { Recurso } from '../../../../shared/ui/componentes/recurso/recurso';
import { ConfirmacionService } from '../../../../shared/ui/dialogos/confirmacion/confirmacion-service';
import { mensajesFormulario } from '../../../../util/formulario';
import { ResultMessage } from '../../../../util/result-message';

/** Lo que recibe el diálogo. Sin `id` es el modo new; con `id`, el modo edit. */
export interface DatosProductoDetalle {
  titulo: string;
  id?: number;
}

@Component({
  imports: [NgTemplateOutlet, FormField, Dialogo, Recurso, CampoEdicion, CampoLectura, Mensajes],
  templateUrl: './producto-detalle.html',
})
export class ProductoDetalle {
  protected readonly datos = inject<DatosProductoDetalle>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject<MatDialogRef<ProductoDetalle, boolean>>(MatDialogRef);
  private readonly productoApi = inject(ProductoApi);
  private readonly confirmacion = inject(ConfirmacionService);

  readonly id = signal(this.datos.id);
  readonly modo: 'new' | 'edit' = this.datos.id === undefined ? 'new' : 'edit';

  // En modo edit se vuelve a leer de la API; en modo new no hace ninguna petición.
  readonly recurso = this.productoApi.getProducto(this.id);
  readonly producto = linkedSignal<Producto>(
    () => this.recurso.value()?.data ?? { nombre: '', descripcion: '' },
  );

  // Todo validador lleva su message, con el nombre del campo dentro (ADR-04 de crud/ADR.md).
  readonly formulario = form(this.producto, (p) => {
    required(p.nombre, { message: 'El nombre es obligatorio' });
    maxLength(p.nombre, 100, { message: 'El nombre no puede tener más de 100 caracteres' });
    maxLength(p.descripcion, 500, { message: 'La descripción no puede tener más de 500 caracteres' });
  });

  readonly mensajes = signal<ResultMessage[]>([]);

  guardar(): void {
    // La validación se comprueba a mano y no con submit(): los errores van en mlt-mensajes, no en los campos.
    if (this.formulario().invalid()) {
      this.mensajes.set(mensajesFormulario(this.formulario));
      return;
    }
    const producto = this.producto();
    const peticion = this.modo === 'new'
      ? this.productoApi.crear(producto)
      : this.productoApi.modificar(this.id()!, producto);
    peticion.subscribe({
      next: () => this.dialogRef.close(true),
      error: (error: HttpErrorResponse) => this.mensajes.set(mensajesError(error)),
    });
  }

  async darDeBaja(): Promise<void> {
    const producto = this.producto();
    if (!(await this.confirmacion.open({ titulo: `¿Dar de baja ${producto.nombre}?` }, 'Esto no se puede deshacer.'))) {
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
