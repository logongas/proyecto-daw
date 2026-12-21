import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { SesionService } from './sesion-service';

/** Zona privada: sin sesión, al login (RUI-08). Si aún no se ha preguntado, pregunta. */
export const authGuard: CanActivateFn = async () => {
  const sesionService = inject(SesionService);
  const router = inject(Router);

  if (!sesionService.cargada()) {
    await sesionService.cargar();
  }
  return sesionService.sesion() ? true : router.createUrlTree(['/entrar']);
};
