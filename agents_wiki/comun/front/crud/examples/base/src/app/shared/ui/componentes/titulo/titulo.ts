import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

/**
 * Título de una página: `<mlt-titulo tamanyo-xl titulo="Productos" icono="inventory_2" descripcion="..." />`.
 * Lo que se ponga dentro (un botón, un enlace) sale en la línea del título, a la derecha.
 */
@Component({
  selector: 'mlt-titulo',
  imports: [MatIcon],
  templateUrl: './titulo.html',
  styleUrl: './titulo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Titulo {
  readonly titulo = input.required<string>();
  readonly icono = input<string>();
  readonly descripcion = input<string>();
  readonly tamanyoXl = input(false, { alias: 'tamanyo-xl', transform: booleanAttribute });
}
