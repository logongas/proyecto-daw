import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatListItem, MatListItemIcon, MatNavList } from '@angular/material/list';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { SesionService } from '../../../core/auth/sesion-service';

/** Opciones sin funcionalidad todavía: se ven en gris y no hacen nada (RUI-03). */
const DESACTIVADAS_ANTES = [
  { texto: 'Clientes', icono: 'groups' },
  { texto: 'Bloqueados', icono: 'block' },
  { texto: 'Límites', icono: 'speed' },
  { texto: 'Bancos', icono: 'account_balance' },
];
const DESACTIVADAS_DESPUES = [{ texto: 'Mis datos', icono: 'person' }];

/** Menú lateral del panel: solo «Trabajadores» y «Salir» funcionan. */
@Component({
  selector: 'mlt-menu-lateral',
  imports: [MatNavList, MatListItem, MatListItemIcon, MatIcon, RouterLink, RouterLinkActive],
  templateUrl: './menu-lateral.html',
  styleUrl: './menu-lateral.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuLateral {
  private readonly sesionService = inject(SesionService);

  protected readonly antes = DESACTIVADAS_ANTES;
  protected readonly despues = DESACTIVADAS_DESPUES;

  protected salir(): void {
    void this.sesionService.salir();
  }
}
