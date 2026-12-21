import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogActions, MatDialogClose } from '@angular/material/dialog';

import { Dialogo } from '../../componentes/dialogo/dialogo';

export interface DatosConfirmacion {
  titulo: string;
  texto: string;
}

/**
 * Diálogo de confirmación: solo una pregunta, con «Cancelar» y «Aceptar».
 * No lleva `mlt-mensajes`. Se abre con `ConfirmacionService`.
 */
@Component({
  imports: [Dialogo, MatDialogActions, MatDialogClose],
  templateUrl: './confirmacion.html',
  styles: 'mat-dialog-actions { gap: 1rem; padding: 0; }',
})
export class Confirmacion {
  protected readonly datos = inject<DatosConfirmacion>(MAT_DIALOG_DATA);
}
