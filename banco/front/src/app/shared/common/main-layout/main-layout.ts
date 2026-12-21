import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MatSidenav, MatSidenavContainer, MatSidenavContent } from '@angular/material/sidenav';
import { RouterOutlet } from '@angular/router';

import { ResultMessage } from '../../../util/result-message';
import { Mensajes } from '../../ui/componentes/mensajes/mensajes';
import { Cabecera } from '../cabecera/cabecera';
import { MenuLateral } from '../menu-lateral/menu-lateral';

/** P-03 · Marco del panel: cabecera, menú lateral fijo y, en la zona central, la pantalla de la opción elegida. */
@Component({
  selector: 'mlt-main-layout',
  imports: [MatSidenavContainer, MatSidenav, MatSidenavContent, RouterOutlet, Cabecera, MenuLateral, Mensajes],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayout {
  readonly mensajes = signal<ResultMessage[]>([]);
}
