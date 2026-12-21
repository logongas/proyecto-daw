import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Producto } from '../../../../api/producto/producto.model';
import { ProductoTabla } from './producto-tabla';

describe('ProductoTabla', () => {
  let fixture: ComponentFixture<ProductoTabla>;

  const mesa: Producto = {
    id: 7,
    nombre: 'Mesa',
    descripcion: 'Mesa de comedor',
    fechaAlta: '2026-01-05',
  };

  function textos(selector: string): (string | undefined)[] {
    return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll(selector), (e) => e.textContent?.trim());
  }

  function fila(): HTMLElement {
    return fixture.nativeElement.querySelector('tbody tr') as HTMLElement;
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(ProductoTabla);
    fixture.componentRef.setInput('datos', [mesa]);
    await fixture.whenStable();
  });

  it('enseña sus tres columnas y la fecha de alta como dd/MM/yyyy', () => {
    expect(textos('th')).toEqual(['Nombre', 'Descripción', 'Fecha de alta']);
    expect(textos('tbody td')).toEqual(['Mesa', 'Mesa de comedor', '05/01/2026']);
  });

  it('con pulsable, pulsar una fila emite filaPulsada con su producto', async () => {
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
