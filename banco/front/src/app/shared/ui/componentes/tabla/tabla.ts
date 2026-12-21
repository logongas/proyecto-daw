import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  inject,
  input,
  output,
} from '@angular/core';
import { MatCard } from '@angular/material/card';
import {
  MatCell,
  MatCellDef,
  MatColumnDef,
  MatHeaderCell,
  MatHeaderCellDef,
  MatHeaderRow,
  MatHeaderRowDef,
  MatRow,
  MatRowDef,
  MatTable,
} from '@angular/material/table';

import { formatearFecha } from '../../../../util/fecha';
import { Recurso } from '../recurso/recurso';
import { Columna } from './columna';

/**
 * Tabla de `mat-card` y `mat-table`, con una línea por columna (`<mlt-columna>`).
 * Las filas llegan por `datos` o, si no se usa, del `data` del `mlt-recurso` en el que está.
 * Con `pulsable`, cada fila se puede pulsar (también con teclado) y emite `filaPulsada` con la fila.
 */
@Component({
  selector: 'mlt-tabla',
  imports: [
    MatCard,
    MatTable,
    MatColumnDef,
    MatHeaderCellDef,
    MatHeaderCell,
    MatCellDef,
    MatCell,
    MatHeaderRowDef,
    MatHeaderRow,
    MatRowDef,
    MatRow,
  ],
  templateUrl: './tabla.html',
  styleUrl: './tabla.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Tabla {
  private readonly recurso = inject(Recurso, { optional: true });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly datos = input<any[] | null | undefined>();
  readonly pulsable = input(false, { transform: booleanAttribute });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly filaPulsada = output<any>();

  protected readonly columnas = contentChildren(Columna);
  protected readonly campos = computed(() => this.columnas().map((c) => c.campo()));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  protected readonly filas = computed<any[]>(() => this.datos() ?? this.recurso?.data() ?? []);

  protected valor(fila: unknown, columna: Columna): string {
    const dato = (fila as Record<string, unknown>)[columna.campo()];
    if (columna.fecha()) {
      return formatearFecha(dato);
    }
    return dato === null || dato === undefined ? '' : String(dato);
  }

  protected pulsar(fila: unknown): void {
    if (this.pulsable()) {
      this.filaPulsada.emit(fila);
    }
  }
}
