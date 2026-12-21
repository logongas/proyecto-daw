import { HttpResourceRef } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { mensajesError } from '../../../../api/api';
import { ApiResponse } from '../../../../util/api-response';
import { ResultMessage } from '../../../../util/result-message';
import { Cargando } from '../cargando/cargando';
import { Mensajes } from '../mensajes/mensajes';

/**
 * Recibe un `httpResource` de un `ApiResponse`: enseña la barra mientras carga, los `messages`
 * (y los errores, con `mensajesError`) en un `mlt-mensajes` y el contenido al terminar.
 * Los hijos que lo necesiten (`mlt-tabla`) inyectan este componente para leer `data`.
 */
@Component({
  selector: 'mlt-recurso',
  imports: [Cargando, Mensajes],
  templateUrl: './recurso.html',
  styles: ':host { display: block; width: 100%; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Recurso {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly recurso = input.required<HttpResourceRef<ApiResponse<any> | undefined>>();

  /** El `data` de la respuesta, o `undefined` si todavía no hay o ha fallado. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly data = computed<any>(() => (this.recurso().hasValue() ? this.recurso().value()?.data : undefined));

  protected readonly cargando = computed(() => this.recurso().isLoading());
  protected readonly listo = computed(() => this.recurso().hasValue());

  protected readonly mensajes = computed<ResultMessage[]>(() => {
    const recurso = this.recurso();
    const error = recurso.error();
    if (error) {
      return mensajesError(error as { error?: unknown });
    }
    return recurso.hasValue() ? (recurso.value()?.messages ?? []) : [];
  });
}
