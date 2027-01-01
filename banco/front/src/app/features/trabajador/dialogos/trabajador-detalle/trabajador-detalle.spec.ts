import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { of, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TrabajadorApi } from '../../../../api/trabajador/trabajador-api';
import { Trabajador } from '../../../../api/trabajador/trabajador.model';
import { ConfirmacionService } from '../../../../shared/ui/dialogos/confirmacion/confirmacion-service';
import { ResultMessage } from '../../../../util/result-message';
import { TrabajadorFormularioValor } from '../../componentes/trabajador-formulario/trabajador-formulario';
import { DatosTrabajadorDetalle, TrabajadorDetalle } from './trabajador-detalle';

describe('TrabajadorDetalle', () => {
  let fixture: ComponentFixture<TrabajadorDetalle>;
  let componente: TrabajadorDetalle;
  let http: HttpTestingController;
  let api: TrabajadorApi;
  let dialogRef: { close: ReturnType<typeof vi.fn> };
  let confirmacion: { open: ReturnType<typeof vi.fn> };

  // Lo que devuelve la API: nunca lleva la contraseña.
  const carmen: Trabajador = {
    id: 7,
    nombre: 'Carmen',
    apellidos: 'Soler',
    dni: '34567890V',
    email: 'carmen@bancomislata.es',
    fechaAlta: '2026-09-15',
  };
  // Lo que escribe el usuario para dar de alta.
  const nueva: TrabajadorFormularioValor = {
    nombre: 'Carmen',
    apellidos: 'Soler',
    dni: '34567890V',
    email: 'carmen@bancomislata.es',
    contrasena: 'carmen2026',
  };
  const vacio: TrabajadorFormularioValor = { nombre: '', apellidos: '', dni: '', email: '', contrasena: '' };

  function configurar(datos: DatosTrabajadorDetalle): void {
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
    api = TestBed.inject(TrabajadorApi);
    fixture = TestBed.createComponent(TrabajadorDetalle);
    componente = fixture.componentInstance;
    fixture.detectChanges();
  }

  // En modo edit se vuelve a leer la entidad de la API al abrirse.
  async function abrirEdit(): Promise<void> {
    configurar({ titulo: 'Editar trabajador', id: 7 });
    http.expectOne('/api/Trabajador/7').flush({ data: carmen, messages: [] });
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function abrirNew(): void {
    configurar({ titulo: 'Nuevo trabajador' });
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

    it('tiene el título «Nuevo trabajador» y los botones «Cancelar» y «Guardar»', () => {
      expect((fixture.nativeElement as HTMLElement).textContent).toContain('Nuevo trabajador');
      expect(botones()).toEqual(['Cancelar', 'Guardar']);
    });

    it('empieza con los campos vacíos y no hace ninguna petición', () => {
      expect(componente.trabajador()).toEqual(vacio);
      http.expectNone(() => true);
    });

    it('con una validación que falla rellena mensajes y no llama a la API', () => {
      const crear = vi.spyOn(api, 'crear');

      componente.guardar();

      expect(componente.mensajes()).toEqual([
        { severity: 'ERROR', field: 'nombre', message: 'Escribe el nombre' },
        { severity: 'ERROR', field: 'apellidos', message: 'Escribe los apellidos' },
        { severity: 'ERROR', field: 'dni', message: 'Escribe el DNI' },
        { severity: 'ERROR', field: 'email', message: 'Escribe el email' },
        { severity: 'ERROR', field: 'contrasena', message: 'Escribe la contraseña' },
      ]);
      expect(crear).not.toHaveBeenCalled();
      expect(dialogRef.close).not.toHaveBeenCalled();
    });

    it('el formulario enlazado no lleva reglas: con todo vacío, antes de «Guardar» es válido y no hay mensajes', () => {
      expect(componente.trabajador()).toEqual(vacio);
      expect(componente.formulario().valid()).toBe(true);
      expect(componente.formulario().errorSummary()).toEqual([]);
      expect(componente.mensajes()).toEqual([]);
      expect((fixture.nativeElement as HTMLElement).textContent).not.toContain('Escribe');
    });

    it('validar al guardar no pone reglas en el formulario enlazado: sigue válido aunque haya mensajes', () => {
      componente.guardar();

      expect(componente.mensajes()).toHaveLength(5);
      expect(componente.formulario().valid()).toBe(true);
    });

    it('tras corregir los campos, «Guardar» ya no deja los mensajes de validación y hace la petición', () => {
      const crear = vi.spyOn(api, 'crear').mockReturnValue(of({ data: carmen, messages: [] }));
      componente.guardar();
      expect(componente.mensajes()).toHaveLength(5);
      expect(crear).not.toHaveBeenCalled();

      componente.trabajador.set(nueva);
      componente.guardar();

      expect(crear).toHaveBeenCalledTimes(1);
      expect(crear).toHaveBeenCalledWith(nueva);
      expect(dialogRef.close).toHaveBeenCalledWith(true);
      expect(componente.mensajes()).toEqual([]);
    });

    it.each<[string, Partial<TrabajadorFormularioValor>, string, string]>([
      ['un DNI sin la forma 8 dígitos y letra', { dni: '3456789V' }, 'dni', 'El DNI no es válido'],
      ['un email sin formato de email', { email: 'carmen.bancomislata.es' }, 'email', 'El email no es válido'],
      ['una contraseña de menos de 8 caracteres', { contrasena: 'carmen' }, 'contrasena', 'La contraseña debe tener al menos 8 caracteres'],
    ])('con %s no deja guardar y no llama a la API', (_caso, cambio, field, message) => {
      const crear = vi.spyOn(api, 'crear');
      componente.trabajador.set({ ...nueva, ...cambio });

      componente.guardar();

      expect(componente.mensajes()).toEqual([{ severity: 'ERROR', field, message }]);
      expect(crear).not.toHaveBeenCalled();
    });

    it('«Guardar» llama a crear y, si va bien, cierra con true', () => {
      const crear = vi.spyOn(api, 'crear').mockReturnValue(of({ data: carmen, messages: [] }));
      componente.trabajador.set(nueva);

      componente.guardar();

      expect(crear).toHaveBeenCalledWith(nueva);
      expect(dialogRef.close).toHaveBeenCalledWith(true);
    });

    it('si la API falla, muestra sus mensajes, no cierra y conserva lo escrito', () => {
      const mensajes: ResultMessage[] = [
        { severity: 'ERROR', field: 'email', message: 'Ya hay un trabajador con ese email' },
      ];
      vi.spyOn(api, 'crear').mockReturnValue(throwError(() => peticionFallida(mensajes)));
      componente.trabajador.set(nueva);

      componente.guardar();

      expect(componente.mensajes()).toEqual(mensajes);
      expect(dialogRef.close).not.toHaveBeenCalled();
      expect(componente.trabajador()).toEqual(nueva);
    });

    it('«Cancelar» cierra con false', () => {
      componente.cancelar();

      expect(dialogRef.close).toHaveBeenCalledWith(false);
    });
  });

  describe('modo edit', () => {
    beforeEach(async () => abrirEdit());

    it('tiene el título «Editar trabajador» y los botones «Borrar», «Cancelar» y «Guardar»', () => {
      expect((fixture.nativeElement as HTMLElement).textContent).toContain('Editar trabajador');
      expect(botones()).toEqual(['Borrar', 'Cancelar', 'Guardar']);
    });

    it('carga el trabajador de la API, también la fecha de alta, y la contraseña sale vacía', () => {
      expect(componente.trabajador()).toEqual({ ...carmen, contrasena: '' });
      const texto = (fixture.nativeElement as HTMLElement).textContent;
      expect(texto).toContain('Fecha de alta');
      expect(texto).toContain('15/09/2026');
      expect(texto).toContain('Déjala vacía para no cambiarla');
      const contrasena = fixture.nativeElement.querySelector('input[type="password"]') as HTMLInputElement;
      expect(contrasena.value).toBe('');
    });

    it('con una validación que falla rellena mensajes y no llama a la API', () => {
      const modificar = vi.spyOn(api, 'modificar');
      componente.trabajador.set({ ...carmen, contrasena: '', nombre: '' });

      componente.guardar();

      expect(componente.mensajes()).toEqual([{ severity: 'ERROR', field: 'nombre', message: 'Escribe el nombre' }]);
      expect(modificar).not.toHaveBeenCalled();
    });

    it('con una contraseña corta no deja guardar y no llama a la API', () => {
      const modificar = vi.spyOn(api, 'modificar');
      componente.trabajador.set({ ...carmen, contrasena: 'corta' });

      componente.guardar();

      expect(componente.mensajes()).toEqual([
        { severity: 'ERROR', field: 'contrasena', message: 'La contraseña debe tener al menos 8 caracteres' },
      ]);
      expect(modificar).not.toHaveBeenCalled();
    });

    it('el formulario enlazado no lleva reglas: con los campos vacíos es válido y no hay mensajes hasta «Guardar»', () => {
      componente.trabajador.set({ ...vacio, id: 7 });

      expect(componente.formulario().valid()).toBe(true);
      expect(componente.mensajes()).toEqual([]);
    });

    it('tras corregir los campos, «Guardar» ya no deja los mensajes de validación y hace la petición', () => {
      const modificar = vi.spyOn(api, 'modificar').mockReturnValue(of({ data: carmen, messages: [] }));
      componente.trabajador.set({ ...carmen, contrasena: '', nombre: '' });
      componente.guardar();
      expect(componente.mensajes()).toEqual([{ severity: 'ERROR', field: 'nombre', message: 'Escribe el nombre' }]);
      expect(modificar).not.toHaveBeenCalled();

      componente.trabajador.set({ ...carmen, contrasena: '' });
      componente.guardar();

      expect(modificar).toHaveBeenCalledTimes(1);
      expect(modificar).toHaveBeenCalledWith(7, { ...carmen, contrasena: '' });
      expect(dialogRef.close).toHaveBeenCalledWith(true);
      expect(componente.mensajes()).toEqual([]);
    });

    it('con la contraseña vacía sí guarda (conserva la anterior)', () => {
      const modificar = vi.spyOn(api, 'modificar').mockReturnValue(of({ data: carmen, messages: [] }));

      componente.guardar();

      expect(componente.mensajes()).toEqual([]);
      expect(modificar).toHaveBeenCalledWith(7, { ...carmen, contrasena: '' });
      expect(dialogRef.close).toHaveBeenCalledWith(true);
    });

    it('«Guardar» llama a modificar y, si va bien, cierra con true', () => {
      const modificar = vi.spyOn(api, 'modificar').mockReturnValue(of({ data: carmen, messages: [] }));
      componente.trabajador.set({ ...carmen, apellidos: 'Soler Ruiz', contrasena: 'nuevaclave26' });

      componente.guardar();

      expect(modificar).toHaveBeenCalledWith(7, { ...carmen, apellidos: 'Soler Ruiz', contrasena: 'nuevaclave26' });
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
        { titulo: '¿Borrar a Carmen Soler?', funcion: 'peligrosa' },
        'Se borrará el trabajador. Esto no se puede deshacer.',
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

    it('si el borrado falla (VAL-12: borrado propio), muestra sus mensajes en el detalle y no cierra', async () => {
      const mensajes: ResultMessage[] = [{ severity: 'ERROR', message: 'No puedes borrarte a ti mismo' }];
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
