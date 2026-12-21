import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Producto } from '../../../../api/producto/producto.model';
import { ProductoDetalleService } from '../../dialogos/producto-detalle/producto-detalle-service';
import { ProductoListado } from './producto-listado';

describe('ProductoListado', () => {
  let fixture: ComponentFixture<ProductoListado>;
  let componente: ProductoListado;
  let http: HttpTestingController;
  let detalle: { open: ReturnType<typeof vi.fn> };

  const mesa: Producto = { id: 7, nombre: 'Mesa', descripcion: 'De roble', fechaAlta: '2026-01-05' };

  beforeEach(async () => {
    detalle = { open: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ProductoDetalleService, useValue: detalle },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ProductoListado);
    componente = fixture.componentInstance;
    fixture.detectChanges();

    http.expectOne('/api/Producto').flush({ data: [mesa], messages: [] });
    await fixture.whenStable();
  });

  afterEach(() => {
    http.verify();
  });

  it('«Nuevo producto» abre el detalle sin id', () => {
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
