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
import { __Entidad__FormularioValor } from '../../componentes/__entidad__-formulario/__entidad__-formulario';
import { Datos__Entidad__Detalle, __Entidad__Detalle } from './__entidad__-detalle';

describe('__Entidad__Detalle', () => {
  let fixture: ComponentFixture<__Entidad__Detalle>;
  let componente: __Entidad__Detalle;
  let http: HttpTestingController;
  let api: __Entidad__Api;
  let dialogRef: { close: ReturnType<typeof vi.fn> };
  let confirmacion: { open: ReturnType<typeof vi.fn> };

  // CAMPOS: todos los campos de la entidad tal como los devuelve la API, con sus valores de ejemplo (sin los de solo escritura)
  const mesa: __Entidad__ = { id: 7, nombre: 'Mesa', fechaAlta: '2026-01-05' };
  // CAMPOS: lo que escribe el usuario para dar de alta: los campos editables, también los de solo escritura
  const nueva: __Entidad__FormularioValor = { nombre: 'Mesa' };
  // CAMPOS: todos los campos editables, vacíos
  const vacio: __Entidad__FormularioValor = { nombre: '' };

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
      expect(componente.__entidadCamel__()).toEqual(vacio);
      http.expectNone(() => true);
    });

    it('con una validación que falla rellena mensajes y no llama a la API', () => {
      const crear = vi.spyOn(api, 'crear');

      componente.guardar();

      expect(componente.mensajes()).toEqual([
        // CAMPOS: el mensaje de cada campo obligatorio, en el orden de los campos y con los textos de la especificación
        { severity: 'ERROR', field: 'nombre', message: 'Escribe el nombre' },
      ]);
      expect(crear).not.toHaveBeenCalled();
      expect(dialogRef.close).not.toHaveBeenCalled();
    });

    it('el formulario enlazado no lleva reglas: con todo vacío, antes de «Guardar» es válido y no hay mensajes', () => {
      expect(componente.__entidadCamel__()).toEqual(vacio);
      expect(componente.formulario().valid()).toBe(true);
      expect(componente.formulario().errorSummary()).toEqual([]);
      expect(componente.mensajes()).toEqual([]);
      // CAMPOS: un trozo de texto que lleven los mensajes de validación de la entidad
      expect((fixture.nativeElement as HTMLElement).textContent).not.toContain('Escribe');
    });

    it('validar al guardar no pone reglas en el formulario enlazado: sigue válido aunque haya mensajes', () => {
      componente.guardar();

      // CAMPOS: cuántos campos obligatorios hay
      expect(componente.mensajes()).toHaveLength(1);
      expect(componente.formulario().valid()).toBe(true);
    });

    it('tras corregir los campos, «Guardar» ya no deja los mensajes de validación y hace la petición', () => {
      const crear = vi.spyOn(api, 'crear').mockReturnValue(of({ data: mesa, messages: [] }));
      componente.guardar();
      // CAMPOS: cuántos campos obligatorios hay
      expect(componente.mensajes()).toHaveLength(1);
      expect(crear).not.toHaveBeenCalled();

      componente.__entidadCamel__.set(nueva);
      componente.guardar();

      expect(crear).toHaveBeenCalledTimes(1);
      expect(crear).toHaveBeenCalledWith(nueva);
      expect(dialogRef.close).toHaveBeenCalledWith(true);
      expect(componente.mensajes()).toEqual([]);
    });

    // CAMPOS: un caso por cada otro validador de la entidad (pattern, email, minLength...), que no deja guardar y no llama a la API:
    // it.each<[string, Partial<__Entidad__FormularioValor>, string, string]>([
    //   ['un email sin formato de email', { email: 'sin-arroba' }, 'email', 'El email no es válido'],
    // ])('con %s no deja guardar y no llama a la API', (_caso, cambio, field, message) => {
    //   const crear = vi.spyOn(api, 'crear');
    //   componente.__entidadCamel__.set({ ...nueva, ...cambio });
    //
    //   componente.guardar();
    //
    //   expect(componente.mensajes()).toEqual([{ severity: 'ERROR', field, message }]);
    //   expect(crear).not.toHaveBeenCalled();
    // });

    it('«Guardar» llama a crear y, si va bien, cierra con true', () => {
      const crear = vi.spyOn(api, 'crear').mockReturnValue(of({ data: mesa, messages: [] }));
      componente.__entidadCamel__.set(nueva);

      componente.guardar();

      expect(crear).toHaveBeenCalledWith(nueva);
      expect(dialogRef.close).toHaveBeenCalledWith(true);
    });

    it('si la API falla, muestra sus mensajes, no cierra y conserva lo escrito', () => {
      // CAMPOS: un mensaje de una regla de negocio del back, con su campo y el texto de la especificación
      const mensajes: ResultMessage[] = [
        { severity: 'ERROR', field: 'nombre', message: 'Ya hay un __entidadCamel__ con ese nombre' },
      ];
      vi.spyOn(api, 'crear').mockReturnValue(throwError(() => peticionFallida(mensajes)));
      componente.__entidadCamel__.set(nueva);

      componente.guardar();

      expect(componente.mensajes()).toEqual(mensajes);
      expect(dialogRef.close).not.toHaveBeenCalled();
      expect(componente.__entidadCamel__()).toEqual(nueva);
    });

    it('«Cancelar» cierra con false', () => {
      componente.cancelar();

      expect(dialogRef.close).toHaveBeenCalledWith(false);
    });
  });

  describe('modo edit', () => {
    beforeEach(async () => abrirEdit());

    it('tiene el título «__editar_entidad__» y los botones «Borrar», «Cancelar» y «Guardar»', () => {
      expect((fixture.nativeElement as HTMLElement).textContent).toContain('__editar_entidad__');
      expect(botones()).toEqual(['Borrar', 'Cancelar', 'Guardar']);
    });

    it('carga la entidad de la API, también el campo calculado', () => {
      // CAMPOS: lo que devuelve la API y, si hay campos de solo escritura, vacíos: `{ ...mesa, contrasena: '' }`
      expect(componente.__entidadCamel__()).toEqual({ ...mesa });
      // CAMPOS: la etiqueta de cada campo calculado (se repite) y, si no es texto, cómo se ve (dd/MM/yyyy)
      expect((fixture.nativeElement as HTMLElement).textContent).toContain('Fecha de alta');
    });

    it('con una validación que falla rellena mensajes y no llama a la API', () => {
      const modificar = vi.spyOn(api, 'modificar');
      // CAMPOS: un campo que no pasa la validación; con campos de solo escritura, añadir `contrasena: ''`
      componente.__entidadCamel__.set({ ...mesa, nombre: '' });

      componente.guardar();

      expect(componente.mensajes()).toEqual([
        // CAMPOS: el mensaje de ese validador, con el texto de la especificación
        { severity: 'ERROR', field: 'nombre', message: 'Escribe el nombre' },
      ]);
      expect(modificar).not.toHaveBeenCalled();
    });

    it('el formulario enlazado no lleva reglas: con los campos vacíos es válido y no hay mensajes hasta «Guardar»', () => {
      componente.__entidadCamel__.set({ ...vacio, id: 7 });

      expect(componente.formulario().valid()).toBe(true);
      expect(componente.mensajes()).toEqual([]);
    });

    it('tras corregir los campos, «Guardar» ya no deja los mensajes de validación y hace la petición', () => {
      const modificar = vi.spyOn(api, 'modificar').mockReturnValue(of({ data: mesa, messages: [] }));
      // CAMPOS: el mismo campo que no pasa la validación y su mensaje (con campos de solo escritura, añadir `contrasena: ''`)
      componente.__entidadCamel__.set({ ...mesa, nombre: '' });
      componente.guardar();
      expect(componente.mensajes()).toEqual([{ severity: 'ERROR', field: 'nombre', message: 'Escribe el nombre' }]);
      expect(modificar).not.toHaveBeenCalled();

      // CAMPOS: con campos de solo escritura, `{ ...mesa, contrasena: '' }`, aquí y en lo que se espera de modificar
      componente.__entidadCamel__.set({ ...mesa });
      componente.guardar();

      expect(modificar).toHaveBeenCalledTimes(1);
      expect(modificar).toHaveBeenCalledWith(7, { ...mesa });
      expect(dialogRef.close).toHaveBeenCalledWith(true);
      expect(componente.mensajes()).toEqual([]);
    });

    // CAMPOS: las reglas que solo son de la acción modificar, y cómo se comportan los campos de solo escritura
    // (vacíos: sí guarda y los manda a ''; con un valor corto: no deja guardar) (se repite)

    it('«Guardar» llama a modificar y, si va bien, cierra con true', () => {
      const modificar = vi.spyOn(api, 'modificar').mockReturnValue(of({ data: mesa, messages: [] }));
      // CAMPOS: un campo modificado (con campos de solo escritura, añadir `contrasena: ''` o un valor nuevo)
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

    it('«Borrar» pide confirmación y, si da false, no borra', async () => {
      confirmacion.open.mockResolvedValue(false);
      const borrar = vi.spyOn(api, 'borrar');

      await componente.borrar();

      // CAMPOS: la pregunta y su texto, los de la especificación
      expect(confirmacion.open).toHaveBeenCalledWith({ titulo: '¿Borrar a Mesa?', funcion: 'peligrosa' }, 'Esto no se puede deshacer.');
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

    // CAMPOS: una regla de negocio del borrado que falla, con el mensaje de la especificación (si el borrado no puede fallar, quitar el test)
    it('si el borrado falla, muestra sus mensajes en el detalle y no cierra', async () => {
      const mensajes: ResultMessage[] = [{ severity: 'ERROR', message: 'El __entidadCamel__ tiene pedidos' }];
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
