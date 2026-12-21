import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { describe, expect, it } from 'vitest';

import { AccionCrud, ModoFormulario } from '../../../../util/formulario';
import { ResultMessage } from '../../../../util/result-message';
import { TrabajadorFormulario, TrabajadorFormularioValor } from './trabajador-formulario';

// El formulario lo crea quien usa el componente: aquí, un anfitrión de prueba, sin reglas (se validan al hacer la acción).
@Component({
  imports: [TrabajadorFormulario],
  template: '<mlt-trabajador-formulario [formulario]="formulario" [modo]="modo()" />',
})
class Anfitrion {
  readonly modo = signal<ModoFormulario>('new');
  readonly trabajador = signal<TrabajadorFormularioValor>({
    nombre: 'Carmen',
    apellidos: 'Soler',
    dni: '34567890V',
    email: 'carmen@bancomislata.es',
    fechaAlta: '2026-09-15',
    contrasena: '',
  });
  readonly formulario = form(this.trabajador);
  readonly componente = viewChild.required(TrabajadorFormulario);
}

describe('TrabajadorFormulario', () => {
  let fixture: ComponentFixture<Anfitrion>;

  async function crear(modo: ModoFormulario): Promise<void> {
    fixture = TestBed.createComponent(Anfitrion);
    fixture.componentInstance.modo.set(modo);
    await fixture.whenStable();
  }

  function texto(): string {
    return (fixture.nativeElement as HTMLElement).textContent ?? '';
  }

  function inputs(): HTMLInputElement[] {
    return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('input'));
  }

  it('enseña los cinco campos editables enlazados al formulario, con la contraseña de tipo password', async () => {
    await crear('new');

    expect(inputs().map((i) => i.value)).toEqual(['Carmen', 'Soler', '34567890V', 'carmen@bancomislata.es', '']);
    expect(inputs().map((i) => i.type)).toEqual(['text', 'text', 'text', 'email', 'password']);
    expect(inputs()[4].autocomplete).toBe('new-password');
  });

  it('lo que se escribe en un campo llega al modelo del formulario', async () => {
    await crear('new');

    const apellidos = inputs()[1];
    apellidos.value = 'Soler Ruiz';
    apellidos.dispatchEvent(new Event('input'));

    expect(fixture.componentInstance.trabajador().apellidos).toBe('Soler Ruiz');
  });

  it('en new no enseña la fecha de alta ni la nota de la contraseña', async () => {
    await crear('new');

    expect(texto()).not.toContain('Fecha de alta');
    expect(texto()).not.toContain('Déjala vacía para no cambiarla');
  });

  it('en edit enseña la fecha de alta como dd/MM/yyyy y la nota de la contraseña', async () => {
    await crear('edit');

    expect(texto()).toContain('Fecha de alta');
    expect(texto()).toContain('15/09/2026');
    expect(texto()).toContain('Déjala vacía para no cambiarla');
  });
});

// Las reglas van por acción y se evalúan al hacerla: se prueban con validar(), sobre lo que hay en el formulario.
describe('TrabajadorFormulario.validar', () => {
  // Las claves, en el orden de los campos: es el orden en que salen los mensajes.
  const valido: TrabajadorFormularioValor = {
    nombre: 'Carmen',
    apellidos: 'Soler',
    dni: '34567890V',
    email: 'carmen@bancomislata.es',
    contrasena: 'carmen2026',
  };
  const vacio: TrabajadorFormularioValor = { nombre: '', apellidos: '', dni: '', email: '', contrasena: '' };
  const acciones: AccionCrud[] = ['crear', 'modificar'];

  function validar(accion: AccionCrud, valor: TrabajadorFormularioValor): ResultMessage[] {
    const fixture = TestBed.createComponent(Anfitrion);
    fixture.componentInstance.trabajador.set(valor);
    fixture.detectChanges();
    return fixture.componentInstance.componente().validar(accion);
  }

  it.each(acciones)('en %s un trabajador con todos los campos bien no da mensajes', (accion) => {
    expect(validar(accion, valido)).toEqual([]);
  });

  it('en crear, todo vacío da los mensajes en el orden nombre, apellidos, DNI, email y contraseña', () => {
    expect(validar('crear', vacio)).toEqual([
      { severity: 'ERROR', field: 'nombre', message: 'Escribe el nombre' },
      { severity: 'ERROR', field: 'apellidos', message: 'Escribe los apellidos' },
      { severity: 'ERROR', field: 'dni', message: 'Escribe el DNI' },
      { severity: 'ERROR', field: 'email', message: 'Escribe el email' },
      { severity: 'ERROR', field: 'contrasena', message: 'Escribe la contraseña' },
    ]);
  });

  it('en modificar, todo vacío da los mismos mensajes en el mismo orden, sin el de la contraseña', () => {
    expect(validar('modificar', vacio)).toEqual([
      { severity: 'ERROR', field: 'nombre', message: 'Escribe el nombre' },
      { severity: 'ERROR', field: 'apellidos', message: 'Escribe los apellidos' },
      { severity: 'ERROR', field: 'dni', message: 'Escribe el DNI' },
      { severity: 'ERROR', field: 'email', message: 'Escribe el email' },
    ]);
  });

  it('la contraseña vacía es un error en crear', () => {
    expect(validar('crear', { ...valido, contrasena: '' })).toEqual([
      { severity: 'ERROR', field: 'contrasena', message: 'Escribe la contraseña' },
    ]);
  });

  it('la contraseña vacía no es un error en modificar', () => {
    expect(validar('modificar', { ...valido, contrasena: '' })).toEqual([]);
  });

  describe.each(acciones)('en %s', (accion) => {
    it.each<[string, Partial<TrabajadorFormularioValor>, string, string]>([
      ['el nombre vacío', { nombre: '' }, 'nombre', 'Escribe el nombre'],
      ['los apellidos vacíos', { apellidos: '' }, 'apellidos', 'Escribe los apellidos'],
      ['el DNI vacío', { dni: '' }, 'dni', 'Escribe el DNI'],
      ['un DNI con 7 dígitos', { dni: '3456789V' }, 'dni', 'El DNI no es válido'],
      ['un DNI con 9 dígitos', { dni: '345678901V' }, 'dni', 'El DNI no es válido'],
      ['un DNI sin letra', { dni: '34567890' }, 'dni', 'El DNI no es válido'],
      ['un DNI con la letra en minúscula', { dni: '34567890v' }, 'dni', 'El DNI no es válido'],
      ['el email vacío', { email: '' }, 'email', 'Escribe el email'],
      ['un email sin formato de email', { email: 'carmen.bancomislata.es' }, 'email', 'El email no es válido'],
      ['una contraseña de 7 caracteres', { contrasena: 'carmen2' }, 'contrasena', 'La contraseña debe tener al menos 8 caracteres'],
    ])('%s da solo su mensaje', (_caso, cambio, field, message) => {
      expect(validar(accion, { ...valido, ...cambio })).toEqual([{ severity: 'ERROR', field, message }]);
    });

    it('una contraseña de 8 caracteres vale', () => {
      expect(validar(accion, { ...valido, contrasena: 'carmen26' })).toEqual([]);
    });
  });
});
