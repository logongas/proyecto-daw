import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatDialogClose, MatDialogRef, MatDialogTitle } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';

/** Lo que recibe un servicio de diálogo para abrirse: el título y, opcionalmente, el tamaño. */
export interface ConfiguracionDialogo {
  titulo: string;
  width?: string;
  maxWidth?: string;
}

/**
 * Marco de todos los diálogos: el título y la × de cerrar (que cierra con `false`), y debajo el contenido.
 * Pulsar fuera del diálogo NO lo cierra (se perdería lo escrito en un formulario); Escape sí lo cierra, con `undefined`.
 * Como `disableClose` de Material quita las dos cosas a la vez, se pone `disableClose` y Escape se atiende a mano.
 */
@Component({
  selector: 'mlt-dialogo',
  imports: [MatDialogTitle, MatDialogClose, MatIconButton, MatIcon],
  templateUrl: './dialogo.html',
  styleUrl: './dialogo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(keydown.escape)': 'cerrarConEscape()' },
})
export class Dialogo {
  readonly titulo = input.required<string>();

  private readonly dialogRef = inject(MatDialogRef);

  constructor() {
    this.dialogRef.disableClose = true;
  }

  /** Escape lo pulsa quien tiene el foco, que está dentro de este diálogo (con dos abiertos, solo cierra el de encima). */
  protected cerrarConEscape(): void {
    this.dialogRef.close();
  }
}
