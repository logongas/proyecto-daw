import { NgTemplateOutlet } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, linkedSignal, signal } from '@angular/core';
import { form, FormField, maxLength, required } from '@angular/forms/signals';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { mensajesError } from '../../../../api/api';
import { __Entidad__Api } from '../../../../api/__entidad__/__entidad__-api';
import { __Entidad__ } from '../../../../api/__entidad__/__entidad__.model';
import { CampoEdicion } from '../../../../shared/ui/componentes/campo-edicion/campo-edicion';
import { CampoLectura } from '../../../../shared/ui/componentes/campo-lectura/campo-lectura';
import { Dialogo } from '../../../../shared/ui/componentes/dialogo/dialogo';
import { Mensajes } from '../../../../shared/ui/componentes/mensajes/mensajes';
import { Recurso } from '../../../../shared/ui/componentes/recurso/recurso';
import { ConfirmacionService } from '../../../../shared/ui/dialogos/confirmacion/confirmacion-service';
import { mensajesFormulario } from '../../../../util/formulario';
import { ResultMessage } from '../../../../util/result-message';

/** Lo que recibe el diálogo. Sin `id` es el modo new; con `id`, el modo edit. */
export interface Datos__Entidad__Detalle {
  titulo: string;
  id?: number;
}

@Component({
  imports: [NgTemplateOutlet, FormField, Dialogo, Recurso, CampoEdicion, CampoLectura, Mensajes],
  templateUrl: './__entidad__-detalle.html',
})
export class __Entidad__Detalle {
  protected readonly datos = inject<Datos__Entidad__Detalle>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject<MatDialogRef<__Entidad__Detalle, boolean>>(MatDialogRef);
  private readonly __entidadCamel__Api = inject(__Entidad__Api);
  private readonly confirmacion = inject(ConfirmacionService);

  readonly id = signal(this.datos.id);
  readonly modo: 'new' | 'edit' = this.datos.id === undefined ? 'new' : 'edit';

  // En modo edit se vuelve a leer de la API; en modo new no hace ninguna petición.
  readonly recurso = this.__entidadCamel__Api.get__Entidad__(this.id);
  readonly __entidadCamel__ = linkedSignal<__Entidad__>(
    // CAMPOS: todos los campos editables de la entidad, vacíos
    () => this.recurso.value()?.data ?? { nombre: '' },
  );

  // Todo validador lleva su message, con el nombre del campo dentro (ADR-04 de crud/ADR.md).
  readonly formulario = form(this.__entidadCamel__, (p) => {
    // CAMPOS: los validadores de cada campo (se repite), cada uno con su message
    required(p.nombre, { message: 'El nombre es obligatorio' });
    maxLength(p.nombre, 100, { message: 'El nombre no puede tener más de 100 caracteres' });
  });

  readonly mensajes = signal<ResultMessage[]>([]);

  guardar(): void {
    // La validación se comprueba a mano y no con submit(): los errores van en mlt-mensajes, no en los campos.
    if (this.formulario().invalid()) {
      this.mensajes.set(mensajesFormulario(this.formulario));
      return;
    }
    const __entidadCamel__ = this.__entidadCamel__();
    const peticion = this.modo === 'new'
      ? this.__entidadCamel__Api.crear(__entidadCamel__)
      : this.__entidadCamel__Api.modificar(this.id()!, __entidadCamel__);
    peticion.subscribe({
      next: () => this.dialogRef.close(true),
      error: (error: HttpErrorResponse) => this.mensajes.set(mensajesError(error)),
    });
  }

  async darDeBaja(): Promise<void> {
    const __entidadCamel__ = this.__entidadCamel__();
    // CAMPOS: el campo que identifica la entidad en la pregunta
    if (!(await this.confirmacion.open({ titulo: `¿Dar de baja ${__entidadCamel__.nombre}?` }, 'Esto no se puede deshacer.'))) {
      return;
    }
    this.__entidadCamel__Api.borrar(this.id()!).subscribe({
      next: () => this.dialogRef.close(true),
      error: (error: HttpErrorResponse) => this.mensajes.set(mensajesError(error)),
    });
  }

  cancelar(): void {
    this.dialogRef.close(false);
  }
}
