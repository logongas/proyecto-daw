import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Injectable, Signal } from '@angular/core';

import { ApiResponse } from '../../util/api-response';
import { apiUrl } from '../api';
import { __Entidad__ } from './__entidad__.model';

// __Entidad__Controller
@Injectable({ providedIn: 'root' })
export class __Entidad__Api {
  private readonly http = inject(HttpClient);

  // GET /api/__Entidad__
  get__EntidadesPascal__() {
    return httpResource<ApiResponse<__Entidad__[]>>(() => apiUrl('__Entidad__'));
  }

  // GET /api/__Entidad__/7. Sin id (modo new) no hace ninguna petición.
  get__Entidad__(id: Signal<number | undefined>) {
    return httpResource<ApiResponse<__Entidad__>>(() =>
      id() === undefined ? undefined : apiUrl('__Entidad__', id()),
    );
  }

  // POST /api/__Entidad__
  crear(__entidadCamel__: __Entidad__) {
    return this.http.post<ApiResponse<__Entidad__>>(apiUrl('__Entidad__'), __entidadCamel__);
  }

  // PUT /api/__Entidad__/7
  modificar(id: number, __entidadCamel__: __Entidad__) {
    return this.http.put<ApiResponse<__Entidad__>>(apiUrl('__Entidad__', id), __entidadCamel__);
  }

  // DELETE /api/__Entidad__/7
  borrar(id: number) {
    return this.http.delete<ApiResponse<null>>(apiUrl('__Entidad__', id));
  }
}
