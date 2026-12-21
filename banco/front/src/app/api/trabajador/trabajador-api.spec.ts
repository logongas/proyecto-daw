import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { TrabajadorApi } from './trabajador-api';
import { Trabajador } from './trabajador.model';

describe('TrabajadorApi', () => {
  let api: TrabajadorApi;
  let http: HttpTestingController;

  const trabajador: Trabajador = {
    id: 7,
    nombre: 'Carmen',
    apellidos: 'Soler',
    dni: '12345678Z',
    email: 'carmen@bancomislata.es',
    fechaAlta: '2026-01-05',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(TrabajadorApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('getTrabajadores pide GET /api/Trabajador', async () => {
    const recurso = TestBed.runInInjectionContext(() => api.getTrabajadores());
    TestBed.tick();

    const peticion = http.expectOne('/api/Trabajador');
    expect(peticion.request.method).toBe('GET');
    peticion.flush({ data: [trabajador], messages: [] });
    await TestBed.inject(ApplicationRef).whenStable();

    expect(recurso.value()?.data).toEqual([trabajador]);
  });

  it('getTrabajador pide GET /api/Trabajador/7', async () => {
    const recurso = TestBed.runInInjectionContext(() => api.getTrabajador(signal(7)));
    TestBed.tick();

    const peticion = http.expectOne('/api/Trabajador/7');
    expect(peticion.request.method).toBe('GET');
    peticion.flush({ data: trabajador, messages: [] });
    await TestBed.inject(ApplicationRef).whenStable();

    expect(recurso.value()?.data).toEqual(trabajador);
  });

  it('getTrabajador sin id no hace ninguna petición', () => {
    TestBed.runInInjectionContext(() => api.getTrabajador(signal(undefined)));
    TestBed.tick();

    http.expectNone(() => true);
  });

  it('crear pide POST /api/Trabajador con el trabajador en el cuerpo', () => {
    const nuevo: Trabajador = {
      nombre: 'Carmen',
      apellidos: 'Soler',
      dni: '12345678Z',
      email: 'carmen@bancomislata.es',
      contrasena: 'secreto123',
    };

    let respuesta: unknown;
    api.crear(nuevo).subscribe((r) => (respuesta = r));

    const peticion = http.expectOne('/api/Trabajador');
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual(nuevo);
    peticion.flush({ data: trabajador, messages: [] });

    expect(respuesta).toEqual({ data: trabajador, messages: [] });
  });

  it('modificar pide PUT /api/Trabajador/7 con el trabajador en el cuerpo', () => {
    api.modificar(7, trabajador).subscribe();

    const peticion = http.expectOne('/api/Trabajador/7');
    expect(peticion.request.method).toBe('PUT');
    expect(peticion.request.body).toEqual(trabajador);
    peticion.flush({ data: trabajador, messages: [] });
  });

  it('borrar pide DELETE /api/Trabajador/7', () => {
    api.borrar(7).subscribe();

    const peticion = http.expectOne('/api/Trabajador/7');
    expect(peticion.request.method).toBe('DELETE');
    peticion.flush({ data: null, messages: [] });
  });
});
