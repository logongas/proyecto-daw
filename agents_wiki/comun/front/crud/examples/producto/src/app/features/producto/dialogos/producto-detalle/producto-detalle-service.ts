import { inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';

import { DatosProductoDetalle, ProductoDetalle } from './producto-detalle';

/**
 * Única forma de abrir el detalle. Solo recibe el `id` y pone él el título según el modo,
 * porque el título lo fija la regla de pantalla y no quien lo abre.
 * Devuelve `true` si se ha guardado o borrado (el listado tiene que recargarse)
 * y `false` si se ha cancelado o cerrado.
 */
@Injectable({ providedIn: 'root' })
export class ProductoDetalleService {
  private readonly dialog = inject(MatDialog);

  async open(id?: number): Promise<boolean> {
    const datos: DatosProductoDetalle = {
      titulo: id === undefined ? 'Nuevo producto' : 'Editar producto',
      id,
    };
    const ref = this.dialog.open<ProductoDetalle, DatosProductoDetalle, boolean>(ProductoDetalle, {
      data: datos,
      width: 'var(--mlt-sys-max-width-2)',
      maxWidth: '90vw',
    });
    return (await firstValueFrom(ref.afterClosed())) ?? false;
  }
}
