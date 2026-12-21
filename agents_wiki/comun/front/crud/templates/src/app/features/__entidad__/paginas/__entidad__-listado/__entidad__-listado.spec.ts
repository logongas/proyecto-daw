import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { __Entidad__ } from '../../../../api/__entidad__/__entidad__.model';
import { __Entidad__DetalleService } from '../../dialogos/__entidad__-detalle/__entidad__-detalle-service';
import { __Entidad__Listado } from './__entidad__-listado';

describe('__Entidad__Listado', () => {
  let fixture: ComponentFixture<__Entidad__Listado>;
  let componente: __Entidad__Listado;
  let http: HttpTestingController;
  let detalle: { open: ReturnType<typeof vi.fn> };

  // CAMPOS: todos los campos de la entidad, con sus valores de ejemplo
  const mesa: __Entidad__ = { id: 7, nombre: 'Mesa', fechaAlta: '2026-01-05' };

  beforeEach(async () => {
    detalle = { open: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: __Entidad__DetalleService, useValue: detalle },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(__Entidad__Listado);
    componente = fixture.componentInstance;
    fixture.detectChanges();

    http.expectOne('/api/__Entidad__').flush({ data: [mesa], messages: [] });
    await fixture.whenStable();
  });

  afterEach(() => {
    http.verify();
  });

  it('«__nueva_entidad__» abre el detalle sin id', () => {
    detalle.open.mockResolvedValue(false);

    const nuevo = fixture.nativeElement.querySelector('button[boton]') as HTMLButtonElement;
    nuevo.click();

    expect(detalle.open).toHaveBeenCalledWith(undefined);
  });

  it('pulsar una fila abre el detalle con su id', async () => {
    detalle.open.mockResolvedValue(false);

    await componente.abrir(mesa);

    expect(detalle.open).toHaveBeenCalledWith(7);
  });

  it('recarga el listado si el detalle devuelve true', async () => {
    detalle.open.mockResolvedValue(true);
    const recargar = vi.spyOn(componente.recursoListado, 'reload').mockReturnValue(true);

    await componente.abrir(mesa);

    expect(recargar).toHaveBeenCalledTimes(1);
  });

  it('no recarga el listado si el detalle devuelve false', async () => {
    detalle.open.mockResolvedValue(false);
    const recargar = vi.spyOn(componente.recursoListado, 'reload').mockReturnValue(true);

    await componente.abrir(mesa);

    expect(recargar).not.toHaveBeenCalled();
  });
});
