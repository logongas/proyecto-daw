import { ChangeDetectionStrategy, Component } from '@angular/core';

import { Pagina } from '../../../../shared/ui/layout/pagina/pagina';
import { Texto } from '../../../../shared/ui/componentes/texto/texto';

/** Bienvenida del panel: la zona central cuando no se ha elegido ninguna opción del menú. */
@Component({
  selector: 'mlt-inicio',
  imports: [Pagina, Texto],
  templateUrl: './inicio.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Inicio {}
