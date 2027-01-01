import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Marco de cada página: coloca uno debajo de otro su título y su contenido. */
@Component({
  selector: 'mlt-pagina',
  templateUrl: './pagina.html',
  styleUrl: './pagina.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Pagina {}
