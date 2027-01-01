import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, linkedSignal, signal, viewChild } from '@angular/core';
import { form } from '@angular/forms/signals';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { mensajesError } from '../../../../api/api';
import { __Entidad__Api } from '../../../../api/__entidad__/__entidad__-api';
import { Boton } from '../../../../shared/ui/componentes/boton/boton';
import { Dialogo } from '../../../../shared/ui/componentes/dialogo/dialogo';
import { Mensajes } from '../../../../shared/ui/componentes/mensajes/mensajes';
import { Recurso } from '../../../../shared/ui/componentes/recurso/recurso';
import { ConfirmacionService } from '../../../../shared/ui/dialogos/confirmacion/confirmacion-service';
import { __Entidad__Formulario, __Entidad__FormularioValor } from '../../componentes/__entidad__-formulario/__entidad__-formulario';
import { AccionCrud, ModoFormulario, Validable } from '../../../../util/formulario';
import { ResultMessage } from '../../../../util/result-message';

/** Lo que recibe el diálogo. Sin `id` es el modo new; con `id`, el modo edit. */
export interface Datos__Entidad__Detalle {
  titulo: string;
  id?: number;
}

@Component({
  imports: [Boton, Dialogo, Recurso, Mensajes, __Entidad__Formulario],
  templateUrl: './__entidad__-detalle.html',
})
export class __Entidad__Detalle {
  protected readonly datos = inject<Datos__Entidad__Detalle>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject<MatDialogRef<__Entidad__Detalle, boolean>>(MatDialogRef);
  private readonly __entidadCamel__Api = inject(__Entidad__Api);
  private readonly confirmacion = inject(ConfirmacionService);

  readonly id = signal(this.datos.id);
  readonly modo: ModoFormulario = this.datos.id === undefined ? 'new' : 'edit';
  // La acción de «Guardar»: de ella, y no del modo, dependen las validaciones y la llamada a la API.
  readonly accion: AccionCrud = this.modo === 'new' ? 'crear' : 'modificar';

  // En modo edit se vuelve a leer de la API; en modo new no hace ninguna petición.
  readonly recurso = this.__entidadCamel__Api.get__Entidad__(this.id);
  readonly __entidadCamel__ = linkedSignal<__Entidad__FormularioValor>(
    // CAMPOS: primero todos los campos editables, vacíos ('', nunca undefined) y en el orden de la pantalla (es el
    // orden en que salen los mensajes de validación); luego lo que dice la API; y al final los campos de solo
    // escritura, forzados a '' porque la API no los devuelve: `contrasena: ''`
    () => ({ nombre: '', ...this.recurso.value()?.data }),
  );

  // Solo enlaza los campos, sin reglas: se validan dentro de cada acción, con las reglas de esa acción (ADR-07 de
  // crud/ADR.md).
  readonly formulario = form(this.__entidadCamel__);
  // Quien valida: el componente del formulario (ADR-07). No está mientras se carga la entidad ni si la carga falla.
  private readonly validable = viewChild<Validable>(__Entidad__Formulario);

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
    const __entidadCamel__ = this.__entidadCamel__();
    const peticion = this.accion === 'crear'
      ? this.__entidadCamel__Api.crear(__entidadCamel__)
      : this.__entidadCamel__Api.modificar(this.id()!, __entidadCamel__);
    peticion.subscribe({
      next: () => this.dialogRef.close(true),
      error: (error: HttpErrorResponse) => this.mensajes.set(mensajesError(error)),
    });
  }

  async borrar(): Promise<void> {
    const __entidadCamel__ = this.__entidadCamel__();
    // CAMPOS: la pregunta y su texto los fija la especificación, con el campo que identifica la entidad
    const titulo = `¿Borrar a ${__entidadCamel__.nombre}?`;
    if (!(await this.confirmacion.open({ titulo, funcion: 'peligrosa' }, 'Esto no se puede deshacer.'))) {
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
