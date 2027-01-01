import { inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';

import { ConfiguracionDialogo } from '../../componentes/dialogo/dialogo';
import { Confirmacion, DatosConfirmacion } from './confirmacion';

/** Genérico: sirve para cualquier acción que haya que confirmar, no solo para borrar. */
@Injectable({ providedIn: 'root' })
export class ConfirmacionService {
  private readonly dialog = inject(MatDialog);

  /** `true` solo con «Aceptar»; «Cancelar», × o Escape dan `false` (pulsar fuera no cierra). */
  async open(
    config: ConfiguracionDialogo & { funcion?: DatosConfirmacion['funcion'] },
    texto: string,
  ): Promise<boolean> {
    const datos: DatosConfirmacion = { titulo: config.titulo, texto, funcion: config.funcion ?? 'normal' };
    const ref = this.dialog.open<Confirmacion, DatosConfirmacion, boolean>(Confirmacion, {
      data: datos,
      width: config.width ?? 'var(--mlt-sys-max-width-1)',
      maxWidth: config.maxWidth ?? '90vw',
      ariaLabel: config.titulo,
      role: 'alertdialog',
      autoFocus: 'dialog',
    });
    return (await firstValueFrom(ref.afterClosed())) === true;
  }
}
