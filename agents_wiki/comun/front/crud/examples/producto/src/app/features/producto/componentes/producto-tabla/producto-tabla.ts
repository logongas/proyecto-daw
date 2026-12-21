import { booleanAttribute, Component, input, output } from '@angular/core';

import { Producto } from '../../../../api/producto/producto.model';
import { Columna } from '../../../../shared/ui/componentes/tabla/columna';
import { Tabla } from '../../../../shared/ui/componentes/tabla/tabla';

/**
 * La tabla de productos. Como `mlt-tabla`, toma las filas del `mlt-recurso` en el que está o de `datos`,
 * y con `pulsable` emite `filaPulsada` con el producto de la fila.
 */
@Component({
  selector: 'mlt-producto-tabla',
  imports: [Tabla, Columna],
  templateUrl: './producto-tabla.html',
})
export class ProductoTabla {
  readonly datos = input<Producto[] | null | undefined>();
  readonly pulsable = input(false, { transform: booleanAttribute });
  readonly filaPulsada = output<Producto>();
}
