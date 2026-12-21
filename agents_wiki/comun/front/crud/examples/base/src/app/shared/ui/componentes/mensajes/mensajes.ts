import { ChangeDetectionStrategy, Component, computed, input, linkedSignal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

import { ResultMessage } from '../../../../util/result-message';

type Severidad = 'ERROR' | 'WARNING' | 'INFO';

interface Seccion {
  severidad: Severidad;
  icono: string;
  nombre: string;
  mensajes: { indice: number; mensaje: ResultMessage }[];
}

const SECCIONES: { severidad: Severidad; icono: string; nombre: string }[] = [
  { severidad: 'ERROR', icono: 'error', nombre: 'Error' },
  { severidad: 'WARNING', icono: 'warning', nombre: 'Aviso' },
  { severidad: 'INFO', icono: 'info', nombre: 'Información' },
];

/**
 * Muestra mensajes al usuario dentro de la propia página (o diálogo): los `messages` de la API y
 * las validaciones del cliente. Un panel con una sección por `severity` (ERROR, WARNING, INFO).
 * Un `string` suelto es un `ERROR` con ese texto; con la lista vacía, `null` o `undefined` no pinta nada.
 */
@Component({
  selector: 'mlt-mensajes',
  imports: [MatIcon],
  templateUrl: './mensajes.html',
  styleUrl: './mensajes.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Mensajes {
  readonly mensajes = input<readonly (ResultMessage | string)[] | string | null | undefined>();

  // Cuando llega otra lista, aunque traiga los mismos mensajes, el panel vuelve a salir con las trazas plegadas.
  protected readonly cerrado = linkedSignal<unknown, boolean>({ source: this.mensajes, computation: () => false });
  protected readonly trazasAbiertas = linkedSignal<unknown, ReadonlySet<number>>({
    source: this.mensajes,
    computation: () => new Set<number>(),
  });

  protected readonly lista = computed<ResultMessage[]>(() => {
    const entrada = this.mensajes();
    if (entrada === null || entrada === undefined) {
      return [];
    }
    const elementos = typeof entrada === 'string' ? [entrada] : entrada;
    return elementos.map((m) => (typeof m === 'string' ? { severity: 'ERROR', message: m } : m));
  });

  protected readonly secciones = computed<Seccion[]>(() => {
    const lista = this.lista();
    return SECCIONES.map((seccion) => ({
      ...seccion,
      mensajes: lista
        .map((mensaje, indice) => ({ indice, mensaje }))
        .filter(({ mensaje }) => (mensaje.severity ?? 'ERROR') === seccion.severidad),
    })).filter((seccion) => seccion.mensajes.length > 0);
  });

  protected readonly rol = computed(() => (this.secciones().some((s) => s.severidad === 'ERROR') ? 'alert' : 'status'));

  protected cerrar(): void {
    this.cerrado.set(true);
  }

  protected alternarTraza(indice: number): void {
    this.trazasAbiertas.update((abiertas) => {
      const nuevas = new Set(abiertas);
      if (!nuevas.delete(indice)) {
        nuevas.add(indice);
      }
      return nuevas;
    });
  }
}
