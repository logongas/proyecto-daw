import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogActions, MatDialogClose } from '@angular/material/dialog';

import { Boton } from '../../componentes/boton/boton';
import { Dialogo } from '../../componentes/dialogo/dialogo';

export interface DatosConfirmacion {
  titulo: string;
  texto: string;
  /** La función de «Aceptar». */
  funcion: 'normal' | 'peligrosa';
}

/**
 * Diálogo de confirmación: solo una pregunta, con «Cancelar» y «Aceptar».
 * No lleva `mlt-mensajes`. Se abre con `ConfirmacionService`.
 */
@Component({
  imports: [Boton, Dialogo, MatDialogActions, MatDialogClose],
  templateUrl: './confirmacion.html',
})
export class Confirmacion {
  protected readonly datos = inject<DatosConfirmacion>(MAT_DIALOG_DATA);
}
