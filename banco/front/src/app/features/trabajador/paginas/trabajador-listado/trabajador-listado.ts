import { Component, inject } from '@angular/core';

import { TrabajadorApi } from '../../../../api/trabajador/trabajador-api';
import { Trabajador } from '../../../../api/trabajador/trabajador.model';
import { Pagina } from '../../../../shared/ui/layout/pagina/pagina';
import { Boton } from '../../../../shared/ui/componentes/boton/boton';
import { Recurso } from '../../../../shared/ui/componentes/recurso/recurso';
import { Titulo } from '../../../../shared/ui/componentes/titulo/titulo';
import { TrabajadorTabla } from '../../componentes/trabajador-tabla/trabajador-tabla';
import { TrabajadorDetalleService } from '../../dialogos/trabajador-detalle/trabajador-detalle-service';

@Component({
  imports: [Boton, Pagina, Titulo, Recurso, TrabajadorTabla],
  templateUrl: './trabajador-listado.html',
})
export class TrabajadorListado {
  private readonly trabajadorApi = inject(TrabajadorApi);
  private readonly trabajadorDetalle = inject(TrabajadorDetalleService);

  readonly recursoListado = this.trabajadorApi.getTrabajadores();

  /** Sin trabajador abre el detalle en modo new; con uno, en modo edit. Recarga solo si el detalle devuelve `true`. */
  async abrir(trabajador?: Trabajador): Promise<void> {
    if (await this.trabajadorDetalle.open(trabajador?.id)) {
      this.recursoListado.reload();
    }
  }
}
