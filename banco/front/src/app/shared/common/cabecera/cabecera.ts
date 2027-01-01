import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatToolbar } from '@angular/material/toolbar';

import { SesionService } from '../../../core/auth/sesion-service';

/** Cabecera del panel: el logotipo con su título y, a la derecha, el nombre del trabajador conectado (RUI-08). */
@Component({
  selector: 'mlt-cabecera',
  imports: [MatIcon, MatToolbar],
  templateUrl: './cabecera.html',
  styleUrl: './cabecera.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Cabecera {
  protected readonly sesion = inject(SesionService).sesion;
}
