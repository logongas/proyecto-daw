import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Una columna de `mlt-tabla`: no pinta nada, solo describe la columna.
 * `fecha` formatea un `yyyy-MM-dd` como `dd/MM/yyyy`; `numerico` alinea a la derecha;
 * `destacada` la pone en negrita.
 */
@Component({
  selector: 'mlt-columna',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Columna {
  readonly campo = input.required<string>();
  readonly titulo = input.required<string>();
  readonly destacada = input(false, { transform: booleanAttribute });
  readonly numerico = input(false, { transform: booleanAttribute });
  readonly fecha = input(false, { transform: booleanAttribute });
}
