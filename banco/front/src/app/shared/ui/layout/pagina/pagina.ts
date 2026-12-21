import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Marco de cada página: coloca uno debajo de otro su título y su contenido. */
@Component({
  selector: 'mlt-pagina',
  template: '<ng-content />',
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 1rem;
      padding: 1.5rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Pagina {}
