import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Injectable, Signal } from '@angular/core';

import { ApiResponse } from '../../util/api-response';
import { apiUrl } from '../api';
import { Producto } from './producto.model';

// ProductoController
@Injectable({ providedIn: 'root' })
export class ProductoApi {
  private readonly http = inject(HttpClient);

  // GET /api/Producto
  getProductos() {
    return httpResource<ApiResponse<Producto[]>>(() => apiUrl('Producto'));
  }

  // GET /api/Producto/7. Sin id (modo new) no hace ninguna petición.
  getProducto(id: Signal<number | undefined>) {
    return httpResource<ApiResponse<Producto>>(() =>
      id() === undefined ? undefined : apiUrl('Producto', id()),
    );
  }

  // POST /api/Producto
  crear(producto: Producto) {
    return this.http.post<ApiResponse<Producto>>(apiUrl('Producto'), producto);
  }

  // PUT /api/Producto/7
  modificar(id: number, producto: Producto) {
    return this.http.put<ApiResponse<Producto>>(apiUrl('Producto', id), producto);
  }

  // DELETE /api/Producto/7
  borrar(id: number) {
    return this.http.delete<ApiResponse<null>>(apiUrl('Producto', id));
  }
}
