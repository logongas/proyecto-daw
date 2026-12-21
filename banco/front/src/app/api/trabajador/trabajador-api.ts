import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Injectable, Signal } from '@angular/core';

import { ApiResponse } from '../../util/api-response';
import { apiUrl } from '../api';
import { Trabajador } from './trabajador.model';

// TrabajadorController
@Injectable({ providedIn: 'root' })
export class TrabajadorApi {
  private readonly http = inject(HttpClient);

  // GET /api/Trabajador
  getTrabajadores() {
    return httpResource<ApiResponse<Trabajador[]>>(() => apiUrl('Trabajador'));
  }

  // GET /api/Trabajador/7. Sin id (modo new) no hace ninguna petición.
  getTrabajador(id: Signal<number | undefined>) {
    return httpResource<ApiResponse<Trabajador>>(() =>
      id() === undefined ? undefined : apiUrl('Trabajador', id()),
    );
  }

  // POST /api/Trabajador
  crear(trabajador: Trabajador) {
    return this.http.post<ApiResponse<Trabajador>>(apiUrl('Trabajador'), trabajador);
  }

  // PUT /api/Trabajador/7
  modificar(id: number, trabajador: Trabajador) {
    return this.http.put<ApiResponse<Trabajador>>(apiUrl('Trabajador', id), trabajador);
  }

  // DELETE /api/Trabajador/7
  borrar(id: number) {
    return this.http.delete<ApiResponse<null>>(apiUrl('Trabajador', id));
  }
}
