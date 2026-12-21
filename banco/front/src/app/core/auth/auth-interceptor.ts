import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { apiUrl } from '../../api/api';
import { SesionService } from './sesion-service';

/**
 * Un `401` de cualquier ruta que no sea `/api/Sesion` es una sesión caducada: al login.
 * `/api/Sesion` se salta porque su `401` ya lo gestiona `SesionService.cargar()`.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const sesionService = inject(SesionService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        !req.url.startsWith(apiUrl('Sesion'))
      ) {
        sesionService.olvidar();
        void router.navigateByUrl('/entrar');
      }
      return throwError(() => error);
    }),
  );
};
