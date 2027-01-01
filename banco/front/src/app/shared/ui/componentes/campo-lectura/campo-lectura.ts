import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { formatearFecha } from '../../../../util/fecha';

/** Un dato de solo lectura con su etiqueta. Si el valor es una fecha `yyyy-MM-dd`, la enseña `dd/MM/yyyy`. */
@Component({
  selector: 'mlt-campo-lectura',
  templateUrl: './campo-lectura.html',
  styleUrl: './campo-lectura.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CampoLectura {
  readonly etiqueta = input.required<string>();
  readonly valor = input<string | number | null | undefined>();

  protected readonly texto = computed(() => formatearFecha(this.valor()));
}
