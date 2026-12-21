import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatToolbar } from '@angular/material/toolbar';

import { SesionService } from '../../../core/auth/sesion-service';

/** Cabecera del panel: su título y, a la derecha, el nombre del trabajador conectado (RUI-08). */
@Component({
  selector: 'mlt-cabecera',
  imports: [MatToolbar],
  templateUrl: './cabecera.html',
  styleUrl: './cabecera.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Cabecera {
  protected readonly sesion = inject(SesionService).sesion;
}
