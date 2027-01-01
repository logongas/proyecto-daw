import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatProgressBar } from '@angular/material/progress-bar';

/** Barra de progreso indeterminada mientras algo carga. */
@Component({
  selector: 'mlt-cargando',
  imports: [MatProgressBar],
  templateUrl: './cargando.html',
  styleUrl: './cargando.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Cargando {}
