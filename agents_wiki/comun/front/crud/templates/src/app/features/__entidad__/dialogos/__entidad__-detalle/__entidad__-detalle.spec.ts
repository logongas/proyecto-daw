import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { of, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { __Entidad__Api } from '../../../../api/__entidad__/__entidad__-api';
import { __Entidad__ } from '../../../../api/__entidad__/__entidad__.model';
import { ConfirmacionService } from '../../../../shared/ui/dialogos/confirmacion/confirmacion-service';
import { ResultMessage } from '../../../../util/result-message';
import { Datos__Entidad__Detalle, __Entidad__Detalle } from './__entidad__-detalle';

describe('__Entidad__Detalle', () => {
  let fixture: ComponentFixture<__Entidad__Detalle>;
  let componente: __Entidad__Detalle;
  let http: HttpTestingController;
  let api: __Entidad__Api;
  let dialogRef: { close: ReturnType<typeof vi.fn> };
  let confirmacion: { open: ReturnType<typeof vi.fn> };

  // CAMPOS: todos los campos de la entidad, con sus valores de ejemplo
  const mesa: __Entidad__ = { id: 7, nombre: 'Mesa', fechaAlta: '2026-01-05' };

  function configurar(datos: Datos__Entidad__Detalle): void {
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
    api = TestBed.inject(__Entidad__Api);
    fixture = TestBed.createComponent(__Entidad__Detalle);
    componente = fixture.componentInstance;
    fixture.detectChanges();
  }

  // En modo edit se vuelve a leer la entidad de la API al abrirse.
  async function abrirEdit(): Promise<void> {
    configurar({ titulo: '__editar_entidad__', id: 7 });
    http.expectOne('/api/__Entidad__/7').flush({ data: mesa, messages: [] });
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function abrirNew(): void {
    configurar({ titulo: '__nueva_entidad__' });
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

    it('tiene el título «__nueva_entidad__» y los botones «Cancelar» y «Guardar»', () => {
      expect((fixture.nativeElement as HTMLElement).textContent).toContain('__nueva_entidad__');
      expect(botones()).toEqual(['Cancelar', 'Guardar']);
    });

    it('empieza con los campos vacíos y no hace ninguna petición', () => {
      // CAMPOS: todos los campos editables de la entidad, vacíos
      expect(componente.__entidadCamel__()).toEqual({ nombre: '' });
      http.expectNone(() => true);
    });

    it('con una validación que falla rellena mensajes y no llama a la API', () => {
      const crear = vi.spyOn(api, 'crear');

      componente.guardar();

      expect(componente.mensajes()).toEqual([
        // CAMPOS: el mensaje de cada validador que falla, con el nombre del campo
        { severity: 'ERROR', field: 'nombre', message: 'El nombre es obligatorio' },
      ]);
      expect(crear).not.toHaveBeenCalled();
      expect(dialogRef.close).not.toHaveBeenCalled();
    });

    // CAMPOS: un test por cada otro validador de la entidad, que no deja guardar y no llama a la API (se repite)

    it('«Guardar» llama a crear y, si va bien, cierra con true', () => {
      const crear = vi.spyOn(api, 'crear').mockReturnValue(of({ data: mesa, messages: [] }));
      // CAMPOS: los campos editables de la entidad, con sus valores de ejemplo
      componente.__entidadCamel__.set({ nombre: 'Mesa' });

      componente.guardar();

      // CAMPOS: los campos editables de la entidad, con sus valores de ejemplo
      expect(crear).toHaveBeenCalledWith({ nombre: 'Mesa' });
      expect(dialogRef.close).toHaveBeenCalledWith(true);
    });

    it('si la API falla, muestra sus mensajes, no cierra y conserva lo escrito', () => {
      const mensajes: ResultMessage[] = [{ severity: 'ERROR', message: 'Ya existe un __entidadCamel__ con ese nombre' }];
      vi.spyOn(api, 'crear').mockReturnValue(throwError(() => peticionFallida(mensajes)));
      // CAMPOS: los campos editables de la entidad, con sus valores de ejemplo
      componente.__entidadCamel__.set({ nombre: 'Mesa' });

      componente.guardar();

      expect(componente.mensajes()).toEqual(mensajes);
      expect(dialogRef.close).not.toHaveBeenCalled();
      // CAMPOS: los campos editables de la entidad, con sus valores de ejemplo
      expect(componente.__entidadCamel__()).toEqual({ nombre: 'Mesa' });
    });

    it('«Cancelar» cierra con false', () => {
      componente.cancelar();

      expect(dialogRef.close).toHaveBeenCalledWith(false);
    });
  });

  describe('modo edit', () => {
    beforeEach(async () => abrirEdit());

    it('tiene el título «__editar_entidad__» y los botones «Cancelar», «Guardar» y «Dar de baja»', () => {
      expect((fixture.nativeElement as HTMLElement).textContent).toContain('__editar_entidad__');
      expect(botones()).toEqual(['Cancelar', 'Guardar', 'Dar de baja']);
    });

    it('carga la entidad de la API, también el campo calculado', () => {
      expect(componente.__entidadCamel__()).toEqual(mesa);
      // CAMPOS: la etiqueta de cada campo calculado (se repite)
      expect((fixture.nativeElement as HTMLElement).textContent).toContain('Fecha de alta');
    });

    it('con una validación que falla rellena mensajes y no llama a la API', () => {
      const modificar = vi.spyOn(api, 'modificar');
      // CAMPOS: un campo que no pasa la validación
      componente.__entidadCamel__.set({ ...mesa, nombre: '' });

      componente.guardar();

      expect(componente.mensajes()).toEqual([
        // CAMPOS: el mensaje de cada validador que falla, con el nombre del campo
        { severity: 'ERROR', field: 'nombre', message: 'El nombre es obligatorio' },
      ]);
      expect(modificar).not.toHaveBeenCalled();
    });

    it('«Guardar» llama a modificar y, si va bien, cierra con true', () => {
      const modificar = vi.spyOn(api, 'modificar').mockReturnValue(of({ data: mesa, messages: [] }));
      // CAMPOS: un campo modificado
      componente.__entidadCamel__.set({ ...mesa, nombre: 'Mesa grande' });

      componente.guardar();

      // CAMPOS: el mismo campo modificado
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

      // CAMPOS: el valor del campo que identifica la entidad en la pregunta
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
      const mensajes: ResultMessage[] = [{ severity: 'ERROR', message: 'El __entidadCamel__ tiene pedidos' }];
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
