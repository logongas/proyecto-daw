import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { ProductoApi } from './producto-api';
import { Producto } from './producto.model';

describe('ProductoApi', () => {
  let api: ProductoApi;
  let http: HttpTestingController;

  const producto: Producto = {
    id: 7,
    nombre: 'Mesa',
    descripcion: 'Mesa de comedor',
    fechaAlta: '2026-01-05',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(ProductoApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('getProductos pide GET /api/Producto', async () => {
    const recurso = TestBed.runInInjectionContext(() => api.getProductos());
    TestBed.tick();

    const peticion = http.expectOne('/api/Producto');
    expect(peticion.request.method).toBe('GET');
    peticion.flush({ data: [producto], messages: [] });
    await TestBed.inject(ApplicationRef).whenStable();

    expect(recurso.value()?.data).toEqual([producto]);
  });

  it('getProducto pide GET /api/Producto/7', async () => {
    const recurso = TestBed.runInInjectionContext(() => api.getProducto(signal(7)));
    TestBed.tick();

    const peticion = http.expectOne('/api/Producto/7');
    expect(peticion.request.method).toBe('GET');
    peticion.flush({ data: producto, messages: [] });
    await TestBed.inject(ApplicationRef).whenStable();

    expect(recurso.value()?.data).toEqual(producto);
  });

  it('getProducto sin id no hace ninguna petición', () => {
    TestBed.runInInjectionContext(() => api.getProducto(signal(undefined)));
    TestBed.tick();

    http.expectNone(() => true);
  });

  it('crear pide POST /api/Producto con el producto en el cuerpo', () => {
    const nuevo: Producto = { nombre: 'Mesa', descripcion: 'Mesa de comedor' };

    let respuesta: unknown;
    api.crear(nuevo).subscribe((r) => (respuesta = r));

    const peticion = http.expectOne('/api/Producto');
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual(nuevo);
    peticion.flush({ data: producto, messages: [] });

    expect(respuesta).toEqual({ data: producto, messages: [] });
  });

  it('modificar pide PUT /api/Producto/7 con el producto en el cuerpo', () => {
    api.modificar(7, producto).subscribe();

    const peticion = http.expectOne('/api/Producto/7');
    expect(peticion.request.method).toBe('PUT');
    expect(peticion.request.body).toEqual(producto);
    peticion.flush({ data: producto, messages: [] });
  });

  it('borrar pide DELETE /api/Producto/7', () => {
    api.borrar(7).subscribe();

    const peticion = http.expectOne('/api/Producto/7');
    expect(peticion.request.method).toBe('DELETE');
    peticion.flush({ data: null, messages: [] });
  });
});
