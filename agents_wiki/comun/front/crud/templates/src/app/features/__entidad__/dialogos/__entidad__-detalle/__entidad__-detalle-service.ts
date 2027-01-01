import { inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';

import { Datos__Entidad__Detalle, __Entidad__Detalle } from './__entidad__-detalle';

/**
 * Única forma de abrir el detalle. Solo recibe el `id` y pone él el título según el modo,
 * porque el título lo fija la regla de pantalla y no quien lo abre.
 * Devuelve `true` si se ha guardado o borrado (el listado tiene que recargarse)
 * y `false` si se ha cancelado o cerrado.
 */
@Injectable({ providedIn: 'root' })
export class __Entidad__DetalleService {
  private readonly dialog = inject(MatDialog);

  async open(id?: number): Promise<boolean> {
    const datos: Datos__Entidad__Detalle = {
      titulo: id === undefined ? '__nueva_entidad__' : '__editar_entidad__',
      id,
    };
    const ref = this.dialog.open<__Entidad__Detalle, Datos__Entidad__Detalle, boolean>(__Entidad__Detalle, {
      data: datos,
      width: 'var(--mlt-sys-max-width-2)',
      maxWidth: '90vw',
    });
    return (await firstValueFrom(ref.afterClosed())) ?? false;
  }
}
