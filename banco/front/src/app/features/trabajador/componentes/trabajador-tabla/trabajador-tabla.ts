import { booleanAttribute, Component, input, output } from '@angular/core';

import { Trabajador } from '../../../../api/trabajador/trabajador.model';
import { Columna } from '../../../../shared/ui/componentes/tabla/columna';
import { Tabla } from '../../../../shared/ui/componentes/tabla/tabla';

/**
 * La tabla de trabajadores. Como `mlt-tabla`, toma las filas del `mlt-recurso` en el que está o de `datos`,
 * y con `pulsable` emite `filaPulsada` con el trabajador de la fila.
 */
@Component({
  selector: 'mlt-trabajador-tabla',
  imports: [Tabla, Columna],
  templateUrl: './trabajador-tabla.html',
})
export class TrabajadorTabla {
  readonly datos = input<Trabajador[] | null | undefined>();
  readonly pulsable = input(false, { transform: booleanAttribute });
  readonly filaPulsada = output<Trabajador>();
}
