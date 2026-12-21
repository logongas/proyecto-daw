import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { of, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ProductoApi } from '../../../../api/producto/producto-api';
import { Producto } from '../../../../api/producto/producto.model';
import { ConfirmacionService } from '../../../../shared/ui/dialogos/confirmacion/confirmacion-service';
import { ResultMessage } from '../../../../util/result-message';
import { DatosProductoDetalle, ProductoDetalle } from './producto-detalle';

describe('ProductoDetalle', () => {
  let fixture: ComponentFixture<ProductoDetalle>;
  let componente: ProductoDetalle;
  let http: HttpTestingController;
  let api: ProductoApi;
  let dialogRef: { close: ReturnType<typeof vi.fn> };
  let confirmacion: { open: ReturnType<typeof vi.fn> };

  const mesa: Producto = { id: 7, nombre: 'Mesa', descripcion: 'De roble', fechaAlta: '2026-01-05' };

  function configurar(datos: DatosProductoDetalle): void {
    dialogRef = { close: vi.fn() };
    confirmacion = { open: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MAT_DIALOG_DATA, useValue: datos },
        { provide: MatDialogRef, useValue: dialogRef },
        { provide: ConfirmacionService, useValue: confirmacion },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    api = TestBed.inject(ProductoApi);
    fixture = TestBed.createComponent(ProductoDetalle);
    componente = fixture.componentInstance;
    fixture.detectChanges();
  }

  // En modo edit se vuelve a leer la entidad de la API al abrirse.
  async function abrirEdit(): Promise<void> {
    configurar({ titulo: 'Editar producto', id: 7 });
    http.expectOne('/api/Producto/7').flush({ data: mesa, messages: [] });
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function abrirNew(): void {
    configurar({ titulo: 'Nuevo producto' });
  }

  function botones(): string[] {
    const elementos = fixture.nativeElement.querySelectorAll('button[boton]') as NodeListOf<HTMLButtonElement>;
    return Array.from(elementos).map((b) => b.textContent?.trim() ?? '');
  }

  function peticionFallida(messages: ResultMessage[]): HttpErrorResponse {
    return new HttpErrorResponse({ status: 422, error: { data: null, messages } });
  }

  afterEach(() => {
    http.verify();
  });

  describe('modo new', () => {
    beforeEach(() => abrirNew());

    it('tiene el título «Nuevo producto» y los botones «Cancelar» y «Guardar»', () => {
      expect((fixture.nativeElement as HTMLElement).textContent).toContain('Nuevo producto');
      expect(botones()).toEqual(['Cancelar', 'Guardar']);
    });

    it('empieza con los campos vacíos y no hace ninguna petición', () => {
      expect(componente.producto()).toEqual({ nombre: '', descripcion: '' });
      http.expectNone(() => true);
    });

    it('con una validación que falla rellena mensajes y no llama a la API', () => {
      const crear = vi.spyOn(api, 'crear');

      componente.guardar();

      expect(componente.mensajes()).toEqual([
        { severity: 'ERROR', field: 'nombre', message: 'El nombre es obligatorio' },
      ]);
      expect(crear).not.toHaveBeenCalled();
      expect(dialogRef.close).not.toHaveBeenCalled();
    });

    it('valida también el máximo de la descripción', () => {
      const crear = vi.spyOn(api, 'crear');
      componente.producto.set({ nombre: 'Mesa', descripcion: 'x'.repeat(501) });

      componente.guardar();

      expect(componente.mensajes()).toEqual([
        { severity: 'ERROR', field: 'descripcion', message: 'La descripción no puede tener más de 500 caracteres' },
      ]);
      expect(crear).not.toHaveBeenCalled();
    });

    it('«Guardar» llama a crear y, si va bien, cierra con true', () => {
      const crear = vi.spyOn(api, 'crear').mockReturnValue(of({ data: mesa, messages: [] }));
      componente.producto.set({ nombre: 'Mesa', descripcion: 'De roble' });

      componente.guardar();

      expect(crear).toHaveBeenCalledWith({ nombre: 'Mesa', descripcion: 'De roble' });
      expect(dialogRef.close).toHaveBeenCalledWith(true);
    });

    it('si la API falla, muestra sus mensajes, no cierra y conserva lo escrito', () => {
      const mensajes: ResultMessage[] = [{ severity: 'ERROR', message: 'Ya existe un producto con ese nombre' }];
      vi.spyOn(api, 'crear').mockReturnValue(throwError(() => peticionFallida(mensajes)));
      componente.producto.set({ nombre: 'Mesa', descripcion: 'De roble' });

      componente.guardar();

      expect(componente.mensajes()).toEqual(mensajes);
      expect(dialogRef.close).not.toHaveBeenCalled();
      expect(componente.producto()).toEqual({ nombre: 'Mesa', descripcion: 'De roble' });
    });

    it('«Cancelar» cierra con false', () => {
      componente.cancelar();

      expect(dialogRef.close).toHaveBeenCalledWith(false);
    });
  });

  describe('modo edit', () => {
    beforeEach(async () => abrirEdit());

    it('tiene el título «Editar producto» y los botones «Cancelar», «Guardar» y «Dar de baja»', () => {
      expect((fixture.nativeElement as HTMLElement).textContent).toContain('Editar producto');
      expect(botones()).toEqual(['Cancelar', 'Guardar', 'Dar de baja']);
    });

    it('carga la entidad de la API, también el campo calculado', () => {
      expect(componente.producto()).toEqual(mesa);
      expect((fixture.nativeElement as HTMLElement).textContent).toContain('Fecha de alta');
    });

    it('con una validación que falla rellena mensajes y no llama a la API', () => {
      const modificar = vi.spyOn(api, 'modificar');
      componente.producto.set({ ...mesa, nombre: '' });

      componente.guardar();

      expect(componente.mensajes()).toEqual([
        { severity: 'ERROR', field: 'nombre', message: 'El nombre es obligatorio' },
      ]);
      expect(modificar).not.toHaveBeenCalled();
    });

    it('«Guardar» llama a modificar y, si va bien, cierra con true', () => {
      const modificar = vi.spyOn(api, 'modificar').mockReturnValue(of({ data: mesa, messages: [] }));
      componente.producto.set({ ...mesa, nombre: 'Mesa grande' });

      componente.guardar();

      expect(modificar).toHaveBeenCalledWith(7, { ...mesa, nombre: 'Mesa grande' });
      expect(dialogRef.close).toHaveBeenCalledWith(true);
    });

    it('si la API falla al guardar, muestra sus mensajes y no cierra', () => {
      const mensajes: ResultMessage[] = [{ severity: 'ERROR', message: 'No se ha podido guardar' }];
      vi.spyOn(api, 'modificar').mockReturnValue(throwError(() => peticionFallida(mensajes)));

      componente.guardar();

      expect(componente.mensajes()).toEqual(mensajes);
      expect(dialogRef.close).not.toHaveBeenCalled();
    });

    it('«Dar de baja» pide confirmación y, si da false, no borra', async () => {
      confirmacion.open.mockResolvedValue(false);
      const borrar = vi.spyOn(api, 'borrar');

      await componente.darDeBaja();

      expect(confirmacion.open).toHaveBeenCalledWith({ titulo: '¿Dar de baja Mesa?' }, 'Esto no se puede deshacer.');
      expect(borrar).not.toHaveBeenCalled();
      expect(dialogRef.close).not.toHaveBeenCalled();
    });

    it('«Dar de baja», si la confirmación da true, borra y cierra con true', async () => {
      confirmacion.open.mockResolvedValue(true);
      const borrar = vi.spyOn(api, 'borrar').mockReturnValue(of({ data: null, messages: [] }));

      await componente.darDeBaja();

      expect(borrar).toHaveBeenCalledWith(7);
      expect(dialogRef.close).toHaveBeenCalledWith(true);
    });

    it('si la baja falla, muestra sus mensajes en el detalle y no cierra', async () => {
      const mensajes: ResultMessage[] = [{ severity: 'ERROR', message: 'El producto tiene pedidos' }];
      confirmacion.open.mockResolvedValue(true);
      vi.spyOn(api, 'borrar').mockReturnValue(throwError(() => peticionFallida(mensajes)));

      await componente.darDeBaja();

      expect(componente.mensajes()).toEqual(mensajes);
      expect(dialogRef.close).not.toHaveBeenCalled();
    });

    it('«Cancelar» cierra con false', () => {
      componente.cancelar();

      expect(dialogRef.close).toHaveBeenCalledWith(false);
    });
  });
});
