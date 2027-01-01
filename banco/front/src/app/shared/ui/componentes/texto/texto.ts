import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Un párrafo de texto. */
@Component({
  selector: 'mlt-texto',
  templateUrl: './texto.html',
  styleUrl: './texto.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Texto {}
