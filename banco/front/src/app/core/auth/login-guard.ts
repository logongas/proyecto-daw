import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { SesionService } from './sesion-service';

/** El login: con sesión, fuera de él y al panel. Si aún no se ha preguntado, pregunta. */
export const loginGuard: CanActivateFn = async () => {
  const sesionService = inject(SesionService);
  const router = inject(Router);

  if (!sesionService.cargada()) {
    await sesionService.cargar();
  }
  return sesionService.sesion() ? router.createUrlTree(['/panel']) : true;
};
