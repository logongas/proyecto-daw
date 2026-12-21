import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Sesion } from '../../api/sesion/sesion.model';
import { SesionService } from './sesion-service';

describe('SesionService', () => {
  let service: SesionService;
  let http: HttpTestingController;

  const sesion: Sesion = {
    tipoUsuario: 'TRABAJADOR',
    idUsuario: 1,
    nombre: 'Administrador',
    apellidos: 'Banco Mislata',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(SesionService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('empieza sin sesión y sin cargar', () => {
    expect(service.sesion()).toBeNull();
    expect(service.cargada()).toBe(false);
  });

  it('cargar deja la sesión que devuelve GET /api/Sesion', async () => {
    const resultado = service.cargar();
    http.expectOne('/api/Sesion').flush({ data: sesion, messages: [] });

    expect(await resultado).toEqual(sesion);
    expect(service.sesion()).toEqual(sesion);
    expect(service.cargada()).toBe(true);
  });

  it('cargar deja null con un 200 y data null (nadie conectado)', async () => {
    const resultado = service.cargar();
    http.expectOne('/api/Sesion').flush({ data: null, messages: [] });

    expect(await resultado).toBeNull();
    expect(service.sesion()).toBeNull();
    expect(service.cargada()).toBe(true);
  });

  it('cargar deja null con un 401', async () => {
    const resultado = service.cargar();
    http
      .expectOne('/api/Sesion')
      .flush({ data: null, messages: [] }, { status: 401, statusText: 'Unauthorized' });

    expect(await resultado).toBeNull();
    expect(service.sesion()).toBeNull();
    expect(service.cargada()).toBe(true);
  });

  it('entrar deja la sesión que devuelve POST /api/Sesion', () => {
    service.entrar({ email: 'admin@bancomislata.es', contrasena: 'admin1234' }).subscribe();
    http.expectOne('/api/Sesion').flush({ data: sesion, messages: [] });

    expect(service.sesion()).toEqual(sesion);
  });

  it('salir llama a DELETE /api/Sesion, deja null y navega a la portada', async () => {
    service.entrar({ email: 'a@a.es', contrasena: 'x' }).subscribe();
    http.expectOne('/api/Sesion').flush({ data: sesion, messages: [] });
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    const resultado = service.salir();
    const peticion = http.expectOne('/api/Sesion');
    expect(peticion.request.method).toBe('DELETE');
    peticion.flush({ data: null, messages: [] });
    await resultado;

    expect(service.sesion()).toBeNull();
    expect(navegar).toHaveBeenCalledWith('/');
  });
});
