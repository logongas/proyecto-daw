import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { describe, expect, it } from 'vitest';

import { AccionCrud, ModoFormulario } from '../../../../util/formulario';
import { ResultMessage } from '../../../../util/result-message';
import { __Entidad__Formulario, __Entidad__FormularioValor } from './__entidad__-formulario';

// El formulario lo crea quien usa el componente: aquí, un anfitrión de prueba, sin reglas (se validan al hacer la acción).
@Component({
  imports: [__Entidad__Formulario],
  template: '<mlt-__entidad__-formulario [formulario]="formulario" [modo]="modo()" />',
})
class Anfitrion {
  readonly modo = signal<ModoFormulario>('new');
  // CAMPOS: todos los campos de la entidad con valores de ejemplo, también los calculados; los de solo escritura, ''
  readonly __entidadCamel__ = signal<__Entidad__FormularioValor>({ nombre: 'Mesa', fechaAlta: '2026-01-05' });
  readonly formulario = form(this.__entidadCamel__);
  readonly componente = viewChild.required(__Entidad__Formulario);
}

describe('__Entidad__Formulario', () => {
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

  it('enseña los campos editables enlazados al formulario', async () => {
    await crear('new');

    // CAMPOS: el valor de cada campo editable, en el orden del formulario (los de solo escritura, ''); si hay
    // campos de solo escritura o de email, comprobar también su `type` y que la contraseña lleva `new-password`
    expect(inputs().map((i) => i.value)).toEqual(['Mesa']);
  });

  it('lo que se escribe en un campo llega al modelo del formulario', async () => {
    await crear('new');

    // CAMPOS: un campo editable cualquiera, por su posición, y su nombre en el modelo
    const campo = inputs()[0];
    campo.value = 'Silla';
    campo.dispatchEvent(new Event('input'));

    expect(fixture.componentInstance.__entidadCamel__().nombre).toBe('Silla');
  });

  it('en new no enseña los campos calculados', async () => {
    await crear('new');

    // CAMPOS: la etiqueta de cada campo calculado (se repite) y de cada nota que solo sale en edit
    expect(texto()).not.toContain('Fecha de alta');
  });

  it('en edit enseña los campos calculados', async () => {
    await crear('edit');

    // CAMPOS: la etiqueta y el valor de cada campo calculado (se repite; las fechas, dd/MM/yyyy) y cada nota de edit
    expect(texto()).toContain('Fecha de alta');
    expect(texto()).toContain('05/01/2026');
  });
});

// Las reglas van por acción y se evalúan al hacerla: se prueban con validar(), sobre lo que hay en el formulario.
describe('__Entidad__Formulario.validar', () => {
  // CAMPOS: los campos editables con valores que pasan todas las validaciones, también los de solo escritura. Las
  // claves, en el orden de los campos de la pantalla: es el orden en que salen los mensajes.
  const valido: __Entidad__FormularioValor = { nombre: 'Mesa' };
  // CAMPOS: todos los campos editables, vacíos, en el mismo orden
  const vacio: __Entidad__FormularioValor = { nombre: '' };
  const acciones: AccionCrud[] = ['crear', 'modificar'];

  function validar(accion: AccionCrud, valor: __Entidad__FormularioValor): ResultMessage[] {
    const fixture = TestBed.createComponent(Anfitrion);
    fixture.componentInstance.__entidadCamel__.set(valor);
    fixture.detectChanges();
    return fixture.componentInstance.componente().validar(accion);
  }

  // CAMPOS: una regla que solo es de una acción se prueba fuera de este `describe.each`, en las dos acciones: en la
  // suya da su mensaje y en la otra no (`validar('crear', { ...valido, contrasena: '' })` y lo mismo con 'modificar').
  // Entonces «todo vacío» tampoco da lo mismo en las dos y se escribe un test por acción.

  describe.each(acciones)('en %s', (accion) => {
    it('un __entidadCamel__ con todos los campos bien no da mensajes', () => {
      expect(validar(accion, valido)).toEqual([]);
    });

    it('todo vacío da el mensaje de cada campo obligatorio, en el orden de los campos', () => {
      expect(validar(accion, vacio)).toEqual([
        // CAMPOS: el mensaje de cada campo obligatorio (se repite), en el orden de los campos
        { severity: 'ERROR', field: 'nombre', message: 'Escribe el nombre' },
      ]);
    });

    it.each<[string, Partial<__Entidad__FormularioValor>, string, string]>([
      // CAMPOS: un caso por cada validador común (se repite), también los valores justo fuera del límite:
      // ['un email sin formato de email', { email: 'sin-arroba' }, 'email', 'El email no es válido'],
      ['el nombre vacío', { nombre: '' }, 'nombre', 'Escribe el nombre'],
    ])('%s da solo su mensaje', (_caso, cambio, field, message) => {
      expect(validar(accion, { ...valido, ...cambio })).toEqual([{ severity: 'ERROR', field, message }]);
    });
  });
});
