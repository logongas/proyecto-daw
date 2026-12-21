import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { __Entidad__Api } from './__entidad__-api';
import { __Entidad__ } from './__entidad__.model';

describe('__Entidad__Api', () => {
  let api: __Entidad__Api;
  let http: HttpTestingController;

  // CAMPOS: todos los campos de la entidad, con sus valores de ejemplo
  const __entidadCamel__: __Entidad__ = { id: 7, nombre: 'Mesa', fechaAlta: '2026-01-05' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(__Entidad__Api);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('get__EntidadesPascal__ pide GET /api/__Entidad__', async () => {
    const recurso = TestBed.runInInjectionContext(() => api.get__EntidadesPascal__());
    TestBed.tick();

    const peticion = http.expectOne('/api/__Entidad__');
    expect(peticion.request.method).toBe('GET');
    peticion.flush({ data: [__entidadCamel__], messages: [] });
    await TestBed.inject(ApplicationRef).whenStable();

    expect(recurso.value()?.data).toEqual([__entidadCamel__]);
  });

  it('get__Entidad__ pide GET /api/__Entidad__/7', async () => {
    const recurso = TestBed.runInInjectionContext(() => api.get__Entidad__(signal(7)));
    TestBed.tick();

    const peticion = http.expectOne('/api/__Entidad__/7');
    expect(peticion.request.method).toBe('GET');
    peticion.flush({ data: __entidadCamel__, messages: [] });
    await TestBed.inject(ApplicationRef).whenStable();

    expect(recurso.value()?.data).toEqual(__entidadCamel__);
  });

  it('get__Entidad__ sin id no hace ninguna petición', () => {
    TestBed.runInInjectionContext(() => api.get__Entidad__(signal(undefined)));
    TestBed.tick();

    http.expectNone(() => true);
  });

  it('crear pide POST /api/__Entidad__ con el __entidadCamel__ en el cuerpo', () => {
    // CAMPOS: los campos editables de la entidad, sin id ni campos calculados
    const nuevo: __Entidad__ = { nombre: 'Mesa' };

    let respuesta: unknown;
    api.crear(nuevo).subscribe((r) => (respuesta = r));

    const peticion = http.expectOne('/api/__Entidad__');
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual(nuevo);
    peticion.flush({ data: __entidadCamel__, messages: [] });

    expect(respuesta).toEqual({ data: __entidadCamel__, messages: [] });
  });

  it('modificar pide PUT /api/__Entidad__/7 con el __entidadCamel__ en el cuerpo', () => {
    api.modificar(7, __entidadCamel__).subscribe();

    const peticion = http.expectOne('/api/__Entidad__/7');
    expect(peticion.request.method).toBe('PUT');
    expect(peticion.request.body).toEqual(__entidadCamel__);
    peticion.flush({ data: __entidadCamel__, messages: [] });
  });

  it('borrar pide DELETE /api/__Entidad__/7', () => {
    api.borrar(7).subscribe();

    const peticion = http.expectOne('/api/__Entidad__/7');
    expect(peticion.request.method).toBe('DELETE');
    peticion.flush({ data: null, messages: [] });
  });
});
