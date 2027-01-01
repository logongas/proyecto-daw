import { Component, inject } from '@angular/core';

import { __Entidad__Api } from '../../../../api/__entidad__/__entidad__-api';
import { __Entidad__ } from '../../../../api/__entidad__/__entidad__.model';
import { Pagina } from '../../../../shared/ui/layout/pagina/pagina';
import { Boton } from '../../../../shared/ui/componentes/boton/boton';
import { Recurso } from '../../../../shared/ui/componentes/recurso/recurso';
import { Titulo } from '../../../../shared/ui/componentes/titulo/titulo';
import { __Entidad__Tabla } from '../../componentes/__entidad__-tabla/__entidad__-tabla';
import { __Entidad__DetalleService } from '../../dialogos/__entidad__-detalle/__entidad__-detalle-service';

@Component({
  imports: [Boton, Pagina, Titulo, Recurso, __Entidad__Tabla],
  templateUrl: './__entidad__-listado.html',
})
export class __Entidad__Listado {
  private readonly __entidadCamel__Api = inject(__Entidad__Api);
  private readonly __entidadCamel__Detalle = inject(__Entidad__DetalleService);

  readonly recursoListado = this.__entidadCamel__Api.get__EntidadesPascal__();

  /** Sin __entidadCamel__ abre el detalle en modo new; con uno, en modo edit. Recarga solo si el detalle devuelve `true`. */
  async abrir(__entidadCamel__?: __Entidad__): Promise<void> {
    if (await this.__entidadCamel__Detalle.open(__entidadCamel__?.id)) {
      this.recursoListado.reload();
    }
  }
}
