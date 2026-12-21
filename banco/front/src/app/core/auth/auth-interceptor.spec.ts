import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { authInterceptor } from './auth-interceptor';
import { SesionService } from './sesion-service';

describe('authInterceptor', () => {
  let client: HttpClient;
  let http: HttpTestingController;
  let navegar: ReturnType<typeof vi.spyOn>;
  const olvidar = vi.fn();

  beforeEach(() => {
    olvidar.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: SesionService, useValue: { olvidar } },
      ],
    });
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
    navegar = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
  });

  afterEach(() => {
    http.verify();
  });

  it('un 401 de una ruta de la API olvida la sesión y manda a /entrar, y el error sigue llegando', () => {
    let fallo: unknown;
    client.get('/api/Trabajador').subscribe({ error: (e) => (fallo = e) });
    http.expectOne('/api/Trabajador').flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(olvidar).toHaveBeenCalled();
    expect(navegar).toHaveBeenCalledWith('/entrar');
    expect(fallo).toBeDefined();
  });

  it('un 401 de /api/Sesion no hace nada', () => {
    client.get('/api/Sesion').subscribe({ error: () => undefined });
    http.expectOne('/api/Sesion').flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(olvidar).not.toHaveBeenCalled();
    expect(navegar).not.toHaveBeenCalled();
  });

  it('otros errores no hacen nada', () => {
    client.get('/api/Trabajador').subscribe({ error: () => undefined });
    http.expectOne('/api/Trabajador').flush({}, { status: 500, statusText: 'Error' });

    expect(navegar).not.toHaveBeenCalled();
  });
});
