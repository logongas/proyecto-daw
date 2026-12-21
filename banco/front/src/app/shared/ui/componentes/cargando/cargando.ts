import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatProgressBar } from '@angular/material/progress-bar';

/** Barra de progreso indeterminada mientras algo carga. */
@Component({
  selector: 'mlt-cargando',
  imports: [MatProgressBar],
  template: '<mat-progress-bar mode="indeterminate" aria-label="Cargando" />',
  styles: ':host { display: block; width: 100%; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Cargando {}
