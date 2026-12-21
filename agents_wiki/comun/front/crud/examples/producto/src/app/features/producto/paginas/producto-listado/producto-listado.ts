import { Component, inject } from '@angular/core';

import { ProductoApi } from '../../../../api/producto/producto-api';
import { Producto } from '../../../../api/producto/producto.model';
import { Pagina } from '../../../../shared/ui/layout/pagina/pagina';
import { Recurso } from '../../../../shared/ui/componentes/recurso/recurso';
import { Columna } from '../../../../shared/ui/componentes/tabla/columna';
import { Tabla } from '../../../../shared/ui/componentes/tabla/tabla';
import { Titulo } from '../../../../shared/ui/componentes/titulo/titulo';
import { ProductoDetalleService } from '../../dialogos/producto-detalle/producto-detalle-service';

@Component({
  imports: [Pagina, Titulo, Recurso, Tabla, Columna],
  templateUrl: './producto-listado.html',
})
export class ProductoListado {
  private readonly productoApi = inject(ProductoApi);
  private readonly productoDetalle = inject(ProductoDetalleService);

  readonly recursoListado = this.productoApi.getProductos();

  /** Sin producto abre el detalle en modo new; con uno, en modo edit. Recarga solo si el detalle devuelve `true`. */
  async abrir(producto?: Producto): Promise<void> {
    if (await this.productoDetalle.open(producto?.id)) {
      this.recursoListado.reload();
    }
  }
}
