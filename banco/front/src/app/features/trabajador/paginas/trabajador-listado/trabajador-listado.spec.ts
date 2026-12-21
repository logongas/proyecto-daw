import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Trabajador } from '../../../../api/trabajador/trabajador.model';
import { TrabajadorDetalleService } from '../../dialogos/trabajador-detalle/trabajador-detalle-service';
import { TrabajadorListado } from './trabajador-listado';

describe('TrabajadorListado', () => {
  let fixture: ComponentFixture<TrabajadorListado>;
  let componente: TrabajadorListado;
  let http: HttpTestingController;
  let detalle: { open: ReturnType<typeof vi.fn> };

  const carmen: Trabajador = {
    id: 7,
    nombre: 'Carmen',
    apellidos: 'Soler',
    dni: '34567890V',
    email: 'carmen@bancomislata.es',
    fechaAlta: '2026-09-15',
  };

  beforeEach(async () => {
    detalle = { open: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: TrabajadorDetalleService, useValue: detalle },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(TrabajadorListado);
    componente = fixture.componentInstance;
    fixture.detectChanges();

    http.expectOne('/api/Trabajador').flush({ data: [carmen], messages: [] });
    await fixture.whenStable();
  });

  afterEach(() => {
    http.verify();
  });

  // Las columnas las prueba trabajador-tabla.spec.ts; aquí, que la tabla recibe las filas del recurso.
  it('enseña en la tabla los trabajadores que devuelve la API', () => {
    const filas = (fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr');

    expect(filas.length).toBe(1);
    expect(filas[0].textContent).toContain('carmen@bancomislata.es');
  });

  it('pulsar una fila de la tabla abre el detalle con su id', () => {
    detalle.open.mockResolvedValue(false);

    const fila = fixture.nativeElement.querySelector('tbody tr') as HTMLElement;
    fila.click();

    expect(detalle.open).toHaveBeenCalledWith(7);
  });

  it('«Nuevo trabajador» abre el detalle sin id', () => {
    detalle.open.mockResolvedValue(false);

    const nuevo = fixture.nativeElement.querySelector('button[boton]') as HTMLButtonElement;
    nuevo.click();

    expect(detalle.open).toHaveBeenCalledWith(undefined);
  });

  it('recarga el listado si el detalle devuelve true', async () => {
    detalle.open.mockResolvedValue(true);
    const recargar = vi.spyOn(componente.recursoListado, 'reload').mockReturnValue(true);

    await componente.abrir(carmen);

    expect(recargar).toHaveBeenCalledTimes(1);
  });

  it('no recarga el listado si el detalle devuelve false', async () => {
    detalle.open.mockResolvedValue(false);
    const recargar = vi.spyOn(componente.recursoListado, 'reload').mockReturnValue(true);

    await componente.abrir(carmen);

    expect(recargar).not.toHaveBeenCalled();
  });
});
