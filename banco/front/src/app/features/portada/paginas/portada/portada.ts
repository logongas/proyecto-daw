import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Boton } from '../../../../shared/ui/componentes/boton/boton';
import { Mensajes } from '../../../../shared/ui/componentes/mensajes/mensajes';
import { Texto } from '../../../../shared/ui/componentes/texto/texto';
import { Titulo } from '../../../../shared/ui/componentes/titulo/titulo';
import { Pagina } from '../../../../shared/ui/layout/pagina/pagina';
import { ResultMessage } from '../../../../util/result-message';

/** P-01 · Portada pública del banco. «Hazte cliente» y «Entrar» están desactivados (RUI-01). */
@Component({
  selector: 'mlt-portada',
  imports: [RouterLink, Boton, Pagina, Titulo, Texto, Mensajes],
  templateUrl: './portada.html',
  styleUrl: './portada.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Portada {
  readonly mensajes = signal<ResultMessage[]>([]);
}
