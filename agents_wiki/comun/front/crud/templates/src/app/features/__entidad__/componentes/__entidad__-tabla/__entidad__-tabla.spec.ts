import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { __Entidad__ } from '../../../../api/__entidad__/__entidad__.model';
import { __Entidad__Tabla } from './__entidad__-tabla';

describe('__Entidad__Tabla', () => {
  let fixture: ComponentFixture<__Entidad__Tabla>;

  // CAMPOS: todos los campos de la entidad, con sus valores de ejemplo
  const mesa: __Entidad__ = { id: 7, nombre: 'Mesa', fechaAlta: '2026-01-05' };

  function textos(selector: string): (string | undefined)[] {
    return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll(selector), (e) => e.textContent?.trim());
  }

  function fila(): HTMLElement {
    return fixture.nativeElement.querySelector('tbody tr') as HTMLElement;
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(__Entidad__Tabla);
    fixture.componentRef.setInput('datos', [mesa]);
    await fixture.whenStable();
  });

  // CAMPOS: el título del test nombra las columnas (se repite el test si hay más de una forma de verlas)
  it('enseña sus columnas', () => {
    // CAMPOS: las cabeceras y las celdas de cada columna; las fechas se ven como dd/MM/yyyy
    expect(textos('th')).toEqual(['Nombre']);
    expect(textos('tbody td')).toEqual(['Mesa']);
  });

  it('con pulsable, pulsar una fila emite filaPulsada con su __entidadCamel__', async () => {
    const pulsada = vi.fn();
    fixture.componentInstance.filaPulsada.subscribe(pulsada);
    fixture.componentRef.setInput('pulsable', true);
    await fixture.whenStable();

    fila().click();

    expect(pulsada).toHaveBeenCalledWith(mesa);
  });

  it('sin pulsable, pulsar una fila no emite nada', () => {
    const pulsada = vi.fn();
    fixture.componentInstance.filaPulsada.subscribe(pulsada);

    fila().click();

    expect(pulsada).not.toHaveBeenCalled();
  });
});
