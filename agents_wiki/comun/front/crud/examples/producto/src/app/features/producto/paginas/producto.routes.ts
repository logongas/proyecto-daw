import { Routes } from '@angular/router';

// El detalle no tiene ruta: es un diálogo sobre el listado (ADR-01 de crud/ADR.md).
export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./producto-listado/producto-listado').then((m) => m.ProductoListado),
  },
];
