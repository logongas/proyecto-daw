import { booleanAttribute, Component, input, output } from '@angular/core';

import { __Entidad__ } from '../../../../api/__entidad__/__entidad__.model';
import { Columna } from '../../../../shared/ui/componentes/tabla/columna';
import { Tabla } from '../../../../shared/ui/componentes/tabla/tabla';

/**
 * La tabla de __Entidades__. Como `mlt-tabla`, toma las filas del `mlt-recurso` en el que está o de `datos`,
 * y con `pulsable` emite `filaPulsada` con el __entidadCamel__ de la fila.
 */
@Component({
  selector: 'mlt-__entidad__-tabla',
  imports: [Tabla, Columna],
  templateUrl: './__entidad__-tabla.html',
})
export class __Entidad__Tabla {
  readonly datos = input<__Entidad__[] | null | undefined>();
  readonly pulsable = input(false, { transform: booleanAttribute });
  readonly filaPulsada = output<__Entidad__>();
}
