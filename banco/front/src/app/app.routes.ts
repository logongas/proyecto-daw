import { Routes } from '@angular/router';

import { authGuard } from './core/auth/auth-guard';
import { loginGuard } from './core/auth/login-guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/portada/paginas/portada/portada').then((m) => m.Portada),
  },
  {
    path: 'entrar',
    canActivate: [loginGuard],
    loadComponent: () => import('./shared/common/login/login').then((m) => m.Login),
  },
  {
    path: 'panel',
    canActivate: [authGuard],
    loadComponent: () => import('./shared/common/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      {
        path: '',
        loadComponent: () => import('./features/inicio/paginas/inicio/inicio').then((m) => m.Inicio),
      },
      {
        path: 'trabajadores',
        loadChildren: () => import('./features/trabajador/paginas/trabajador.routes').then((m) => m.routes),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
