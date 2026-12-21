import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { describe, expect, it } from 'vitest';

import { AccionCrud, ModoFormulario } from '../../../../util/formulario';
import { ResultMessage } from '../../../../util/result-message';
import { ProductoFormulario, ProductoFormularioValor } from './producto-formulario';

// El formulario lo crea quien usa el componente: aquí, un anfitrión de prueba, sin reglas (se validan al hacer la acción).
@Component({
  imports: [ProductoFormulario],
  template: '<mlt-producto-formulario [formulario]="formulario" [modo]="modo()" />',
})
class Anfitrion {
  readonly modo = signal<ModoFormulario>('new');
  readonly producto = signal<ProductoFormularioValor>({
    nombre: 'Mesa',
    descripcion: 'Mesa de comedor',
    fechaAlta: '2026-01-05',
  });
  readonly formulario = form(this.producto);
  readonly componente = viewChild.required(ProductoFormulario);
}

describe('ProductoFormulario', () => {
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

    expect(inputs().map((i) => i.value)).toEqual(['Mesa', 'Mesa de comedor']);
  });

  it('lo que se escribe en un campo llega al modelo del formulario', async () => {
    await crear('new');

    const descripcion = inputs()[1];
    descripcion.value = 'Mesa de cocina';
    descripcion.dispatchEvent(new Event('input'));

    expect(fixture.componentInstance.producto().descripcion).toBe('Mesa de cocina');
  });

  it('en new no enseña los campos calculados', async () => {
    await crear('new');

    expect(texto()).not.toContain('Fecha de alta');
  });

  it('en edit enseña los campos calculados, con la fecha como dd/MM/yyyy', async () => {
    await crear('edit');

    expect(texto()).toContain('Fecha de alta');
    expect(texto()).toContain('05/01/2026');
  });
});

// Las reglas van por acción y se evalúan al hacerla: se prueban con validar(), sobre lo que hay en el formulario.
describe('ProductoFormulario.validar', () => {
  // Las claves, en el orden de los campos: es el orden en que salen los mensajes.
  const valido: ProductoFormularioValor = { nombre: 'Mesa', descripcion: 'Mesa de comedor' };
  const vacio: ProductoFormularioValor = { nombre: '', descripcion: '' };
  const acciones: AccionCrud[] = ['crear', 'modificar'];

  function validar(accion: AccionCrud, valor: ProductoFormularioValor): ResultMessage[] {
    const fixture = TestBed.createComponent(Anfitrion);
    fixture.componentInstance.producto.set(valor);
    fixture.detectChanges();
    return fixture.componentInstance.componente().validar(accion);
  }

  describe.each(acciones)('en %s', (accion) => {
    it('un producto con todos los campos bien no da mensajes', () => {
      expect(validar(accion, valido)).toEqual([]);
    });

    it('todo vacío da el mensaje de cada campo obligatorio, en el orden de los campos', () => {
      expect(validar(accion, vacio)).toEqual([
        { severity: 'ERROR', field: 'nombre', message: 'Escribe el nombre' },
      ]);
    });

    it.each<[string, Partial<ProductoFormularioValor>, string, string]>([
      ['el nombre vacío', { nombre: '' }, 'nombre', 'Escribe el nombre'],
      [
        'una descripción de 201 caracteres',
        { descripcion: 'x'.repeat(201) },
        'descripcion',
        'La descripción no puede tener más de 200 caracteres',
      ],
    ])('%s da solo su mensaje', (_caso, cambio, field, message) => {
      expect(validar(accion, { ...valido, ...cambio })).toEqual([{ severity: 'ERROR', field, message }]);
    });

    it('una descripción de 200 caracteres vale', () => {
      expect(validar(accion, { ...valido, descripcion: 'x'.repeat(200) })).toEqual([]);
    });
  });
});
