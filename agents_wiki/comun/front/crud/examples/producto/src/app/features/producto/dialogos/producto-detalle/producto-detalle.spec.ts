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
import { ProductoFormularioValor } from '../../componentes/producto-formulario/producto-formulario';
import { DatosProductoDetalle, ProductoDetalle } from './producto-detalle';

describe('ProductoDetalle', () => {
  let fixture: ComponentFixture<ProductoDetalle>;
  let componente: ProductoDetalle;
  let http: HttpTestingController;
  let api: ProductoApi;
  let dialogRef: { close: ReturnType<typeof vi.fn> };
  let confirmacion: { open: ReturnType<typeof vi.fn> };

  // Lo que devuelve la API.
  const mesa: Producto = {
    id: 7,
    nombre: 'Mesa',
    descripcion: 'Mesa de comedor',
    fechaAlta: '2026-01-05',
  };
  // Lo que escribe el usuario para dar de alta.
  const nueva: ProductoFormularioValor = { nombre: 'Mesa', descripcion: 'Mesa de comedor' };
  const vacio: ProductoFormularioValor = { nombre: '', descripcion: '' };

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
    const elementos = fixture.nativeElement.querySelectorAll(
      'button[boton]',
    ) as NodeListOf<HTMLButtonElement>;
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
      expect(componente.producto()).toEqual(vacio);
      http.expectNone(() => true);
    });

    it('con una validación que falla rellena mensajes y no llama a la API', () => {
      const crear = vi.spyOn(api, 'crear');

      componente.guardar();

      expect(componente.mensajes()).toEqual([
        { severity: 'ERROR', field: 'nombre', message: 'Escribe el nombre' },
      ]);
      expect(crear).not.toHaveBeenCalled();
      expect(dialogRef.close).not.toHaveBeenCalled();
    });

    it('el formulario enlazado no lleva reglas: con todo vacío, antes de «Guardar» es válido y no hay mensajes', () => {
      expect(componente.producto()).toEqual(vacio);
      expect(componente.formulario().valid()).toBe(true);
      expect(componente.formulario().errorSummary()).toEqual([]);
      expect(componente.mensajes()).toEqual([]);
      expect((fixture.nativeElement as HTMLElement).textContent).not.toContain('Escribe');
    });

    it('validar al guardar no pone reglas en el formulario enlazado: sigue válido aunque haya mensajes', () => {
      componente.guardar();

      expect(componente.mensajes()).toHaveLength(1);
      expect(componente.formulario().valid()).toBe(true);
    });

    it('tras corregir los campos, «Guardar» ya no deja los mensajes de validación y hace la petición', () => {
      const crear = vi.spyOn(api, 'crear').mockReturnValue(of({ data: mesa, messages: [] }));
      componente.guardar();
      expect(componente.mensajes()).toHaveLength(1);
      expect(crear).not.toHaveBeenCalled();

      componente.producto.set(nueva);
      componente.guardar();

      expect(crear).toHaveBeenCalledTimes(1);
      expect(crear).toHaveBeenCalledWith(nueva);
      expect(dialogRef.close).toHaveBeenCalledWith(true);
      expect(componente.mensajes()).toEqual([]);
    });

    it.each<[string, Partial<ProductoFormularioValor>, string, string]>([
      [
        'una descripción de más de 200 caracteres',
        { descripcion: 'x'.repeat(201) },
        'descripcion',
        'La descripción no puede tener más de 200 caracteres',
      ],
    ])('con %s no deja guardar y no llama a la API', (_caso, cambio, field, message) => {
      const crear = vi.spyOn(api, 'crear');
      componente.producto.set({ ...nueva, ...cambio });

      componente.guardar();

      expect(componente.mensajes()).toEqual([{ severity: 'ERROR', field, message }]);
      expect(crear).not.toHaveBeenCalled();
    });

    it('«Guardar» llama a crear y, si va bien, cierra con true', () => {
      const crear = vi.spyOn(api, 'crear').mockReturnValue(of({ data: mesa, messages: [] }));
      componente.producto.set(nueva);

      componente.guardar();

      expect(crear).toHaveBeenCalledWith(nueva);
      expect(dialogRef.close).toHaveBeenCalledWith(true);
    });

    it('si la API falla, muestra sus mensajes, no cierra y conserva lo escrito', () => {
      const mensajes: ResultMessage[] = [
        { severity: 'ERROR', field: 'nombre', message: 'Ya hay un producto con ese nombre' },
      ];
      vi.spyOn(api, 'crear').mockReturnValue(throwError(() => peticionFallida(mensajes)));
      componente.producto.set(nueva);

      componente.guardar();

      expect(componente.mensajes()).toEqual(mensajes);
      expect(dialogRef.close).not.toHaveBeenCalled();
      expect(componente.producto()).toEqual(nueva);
    });

    it('«Cancelar» cierra con false', () => {
      componente.cancelar();

      expect(dialogRef.close).toHaveBeenCalledWith(false);
    });
  });

  describe('modo edit', () => {
    beforeEach(async () => abrirEdit());

    it('tiene el título «Editar producto» y los botones «Borrar», «Cancelar» y «Guardar»', () => {
      expect((fixture.nativeElement as HTMLElement).textContent).toContain('Editar producto');
      expect(botones()).toEqual(['Borrar', 'Cancelar', 'Guardar']);
    });

    it('carga la entidad de la API, también el campo calculado', () => {
      expect(componente.producto()).toEqual(mesa);
      const texto = (fixture.nativeElement as HTMLElement).textContent;
      expect(texto).toContain('Fecha de alta');
      expect(texto).toContain('05/01/2026');
    });

    it('con una validación que falla rellena mensajes y no llama a la API', () => {
      const modificar = vi.spyOn(api, 'modificar');
      componente.producto.set({ ...mesa, nombre: '' });

      componente.guardar();

      expect(componente.mensajes()).toEqual([
        { severity: 'ERROR', field: 'nombre', message: 'Escribe el nombre' },
      ]);
      expect(modificar).not.toHaveBeenCalled();
    });

    it('el formulario enlazado no lleva reglas: con los campos vacíos es válido y no hay mensajes hasta «Guardar»', () => {
      componente.producto.set({ ...vacio, id: 7 });

      expect(componente.formulario().valid()).toBe(true);
      expect(componente.mensajes()).toEqual([]);
    });

    it('tras corregir los campos, «Guardar» ya no deja los mensajes de validación y hace la petición', () => {
      const modificar = vi
        .spyOn(api, 'modificar')
        .mockReturnValue(of({ data: mesa, messages: [] }));
      componente.producto.set({ ...mesa, nombre: '' });
      componente.guardar();
      expect(componente.mensajes()).toEqual([
        { severity: 'ERROR', field: 'nombre', message: 'Escribe el nombre' },
      ]);
      expect(modificar).not.toHaveBeenCalled();

      componente.producto.set(mesa);
      componente.guardar();

      expect(modificar).toHaveBeenCalledTimes(1);
      expect(modificar).toHaveBeenCalledWith(7, mesa);
      expect(dialogRef.close).toHaveBeenCalledWith(true);
      expect(componente.mensajes()).toEqual([]);
    });

    it('«Guardar» llama a modificar y, si va bien, cierra con true', () => {
      const modificar = vi
        .spyOn(api, 'modificar')
        .mockReturnValue(of({ data: mesa, messages: [] }));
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

    it('«Borrar» pide confirmación y, si da false, no borra', async () => {
      confirmacion.open.mockResolvedValue(false);
      const borrar = vi.spyOn(api, 'borrar');

      await componente.borrar();

      expect(confirmacion.open).toHaveBeenCalledWith(
        { titulo: '¿Borrar a Mesa?', funcion: 'peligrosa' },
        'Se borrará el producto. Esto no se puede deshacer.',
      );
      expect(borrar).not.toHaveBeenCalled();
      expect(dialogRef.close).not.toHaveBeenCalled();
    });

    it('«Borrar», si la confirmación da true, borra y cierra con true', async () => {
      confirmacion.open.mockResolvedValue(true);
      const borrar = vi.spyOn(api, 'borrar').mockReturnValue(of({ data: null, messages: [] }));

      await componente.borrar();

      expect(borrar).toHaveBeenCalledWith(7);
      expect(dialogRef.close).toHaveBeenCalledWith(true);
    });

    it('si el borrado falla, muestra sus mensajes en el detalle y no cierra', async () => {
      const mensajes: ResultMessage[] = [
        { severity: 'ERROR', message: 'El producto tiene pedidos' },
      ];
      confirmacion.open.mockResolvedValue(true);
      vi.spyOn(api, 'borrar').mockReturnValue(throwError(() => peticionFallida(mensajes)));

      await componente.borrar();

      expect(componente.mensajes()).toEqual(mensajes);
      expect(dialogRef.close).not.toHaveBeenCalled();
    });

    it('«Cancelar» cierra con false', () => {
      componente.cancelar();

      expect(dialogRef.close).toHaveBeenCalledWith(false);
    });
  });
});
