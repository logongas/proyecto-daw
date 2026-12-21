import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { SesionApi } from './sesion-api';
import { Sesion } from './sesion.model';

describe('SesionApi', () => {
  let api: SesionApi;
  let http: HttpTestingController;

  const sesion: Sesion = {
    tipoUsuario: 'TRABAJADOR',
    idUsuario: 1,
    nombre: 'Administrador',
    apellidos: 'Banco Mislata',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(SesionApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('leer pide GET /api/Sesion', () => {
    let respuesta: unknown;
    api.leer().subscribe((r) => (respuesta = r));

    const peticion = http.expectOne('/api/Sesion');
    expect(peticion.request.method).toBe('GET');
    peticion.flush({ data: sesion, messages: [] });

    expect(respuesta).toEqual({ data: sesion, messages: [] });
  });

  it('entrar pide POST /api/Sesion con las credenciales en el cuerpo', () => {
    const credenciales = { email: 'admin@bancomislata.es', contrasena: 'admin1234' };
    api.entrar(credenciales).subscribe();

    const peticion = http.expectOne('/api/Sesion');
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual(credenciales);
    peticion.flush({ data: sesion, messages: [] });
  });

  it('salir pide DELETE /api/Sesion', () => {
    api.salir().subscribe();

    const peticion = http.expectOne('/api/Sesion');
    expect(peticion.request.method).toBe('DELETE');
    peticion.flush({ data: null, messages: [] });
  });
});
