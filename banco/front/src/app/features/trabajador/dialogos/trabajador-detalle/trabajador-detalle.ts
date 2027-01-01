import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, linkedSignal, signal, viewChild } from '@angular/core';
import { form } from '@angular/forms/signals';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { mensajesError } from '../../../../api/api';
import { TrabajadorApi } from '../../../../api/trabajador/trabajador-api';
import { Boton } from '../../../../shared/ui/componentes/boton/boton';
import { Dialogo } from '../../../../shared/ui/componentes/dialogo/dialogo';
import { Mensajes } from '../../../../shared/ui/componentes/mensajes/mensajes';
import { Recurso } from '../../../../shared/ui/componentes/recurso/recurso';
import { ConfirmacionService } from '../../../../shared/ui/dialogos/confirmacion/confirmacion-service';
import { TrabajadorFormulario, TrabajadorFormularioValor } from '../../componentes/trabajador-formulario/trabajador-formulario';
import { AccionCrud, ModoFormulario, Validable } from '../../../../util/formulario';
import { ResultMessage } from '../../../../util/result-message';

/** Lo que recibe el diálogo. Sin `id` es el modo new; con `id`, el modo edit. */
export interface DatosTrabajadorDetalle {
  titulo: string;
  id?: number;
}

@Component({
  imports: [Boton, Dialogo, Recurso, Mensajes, TrabajadorFormulario],
  templateUrl: './trabajador-detalle.html',
})
export class TrabajadorDetalle {
  protected readonly datos = inject<DatosTrabajadorDetalle>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject<MatDialogRef<TrabajadorDetalle, boolean>>(MatDialogRef);
  private readonly trabajadorApi = inject(TrabajadorApi);
  private readonly confirmacion = inject(ConfirmacionService);

  readonly id = signal(this.datos.id);
  readonly modo: ModoFormulario = this.datos.id === undefined ? 'new' : 'edit';
  // La acción de «Guardar»: de ella, y no del modo, dependen las validaciones y la llamada a la API.
  readonly accion: AccionCrud = this.modo === 'new' ? 'crear' : 'modificar';

  // En modo edit se vuelve a leer de la API; en modo new no hace ninguna petición.
  readonly recurso = this.trabajadorApi.getTrabajador(this.id);
  readonly trabajador = linkedSignal<TrabajadorFormularioValor>(
    // La contraseña sale siempre vacía, también en edit: la API no la devuelve (RUI-12).
    () => ({ nombre: '', apellidos: '', dni: '', email: '', ...this.recurso.value()?.data, contrasena: '' }),
  );

  // Solo enlaza los campos, sin reglas: se validan dentro de cada acción, con las reglas de esa acción.
  readonly formulario = form(this.trabajador);
  // Quien valida: el componente del formulario. No está mientras se carga el trabajador ni si la carga falla.
  private readonly validable = viewChild<Validable>(TrabajadorFormulario);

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
    const trabajador = this.trabajador();
    const peticion = this.accion === 'crear'
      ? this.trabajadorApi.crear(trabajador)
      : this.trabajadorApi.modificar(this.id()!, trabajador);
    peticion.subscribe({
      next: () => this.dialogRef.close(true),
      error: (error: HttpErrorResponse) => this.mensajes.set(mensajesError(error)),
    });
  }

  async borrar(): Promise<void> {
    const trabajador = this.trabajador();
    const titulo = `¿Borrar a ${trabajador.nombre} ${trabajador.apellidos}?`;
    if (!(await this.confirmacion.open({ titulo, funcion: 'peligrosa' }, 'Se borrará el trabajador. Esto no se puede deshacer.'))) {
      return;
    }
    this.trabajadorApi.borrar(this.id()!).subscribe({
      next: () => this.dialogRef.close(true),
      error: (error: HttpErrorResponse) => this.mensajes.set(mensajesError(error)),
    });
  }

  cancelar(): void {
    this.dialogRef.close(false);
  }
}
