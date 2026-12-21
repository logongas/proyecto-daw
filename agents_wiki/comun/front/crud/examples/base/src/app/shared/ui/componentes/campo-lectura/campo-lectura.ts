import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { formatearFecha } from '../../../../util/fecha';

/** Un dato de solo lectura con su etiqueta. Si el valor es una fecha `yyyy-MM-dd`, la enseña `dd/MM/yyyy`. */
@Component({
  selector: 'mlt-campo-lectura',
  template: `
    <dl class="campo-lectura">
      <dt class="campo-lectura__etiqueta">{{ etiqueta() }}</dt>
      <dd class="campo-lectura__valor">{{ texto() }}</dd>
    </dl>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    .campo-lectura {
      margin: 0;

      &__etiqueta {
        font: var(--mat-sys-body-small);
        color: var(--mat-sys-on-surface-variant);
      }

      &__valor {
        margin: 0;
        font: var(--mat-sys-body-large);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CampoLectura {
  readonly etiqueta = input.required<string>();
  readonly valor = input<string | number | null | undefined>();

  protected readonly texto = computed(() => formatearFecha(this.valor()));
}
