import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Un párrafo de texto. */
@Component({
  selector: 'mlt-texto',
  template: '<p class="texto"><ng-content /></p>',
  styles: `
    .texto {
      margin: 0;
      font: var(--mat-sys-body-large);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Texto {}
