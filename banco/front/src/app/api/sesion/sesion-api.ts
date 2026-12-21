import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { ApiResponse } from '../../util/api-response';
import { apiUrl } from '../api';
import { Credenciales, Sesion } from './sesion.model';

// SesionController
@Injectable({ providedIn: 'root' })
export class SesionApi {
  private readonly http = inject(HttpClient);

  // GET /api/Sesion. El front no puede leer la cookie HttpOnly: pregunta quién está conectado. `data: null` (200) si nadie.
  leer() {
    return this.http.get<ApiResponse<Sesion | null>>(apiUrl('Sesion'));
  }

  // POST /api/Sesion. El back pone la cookie `sesion`.
  entrar(credenciales: Credenciales) {
    return this.http.post<ApiResponse<Sesion>>(apiUrl('Sesion'), credenciales);
  }

  // DELETE /api/Sesion. El back borra la cookie, haya sesión o no.
  salir() {
    return this.http.delete<ApiResponse<null>>(apiUrl('Sesion'));
  }
}
