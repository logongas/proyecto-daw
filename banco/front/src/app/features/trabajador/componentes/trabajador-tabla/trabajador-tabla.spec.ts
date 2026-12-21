import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Trabajador } from '../../../../api/trabajador/trabajador.model';
import { TrabajadorTabla } from './trabajador-tabla';

describe('TrabajadorTabla', () => {
  let fixture: ComponentFixture<TrabajadorTabla>;

  const carmen: Trabajador = {
    id: 7,
    nombre: 'Carmen',
    apellidos: 'Soler',
    dni: '34567890V',
    email: 'carmen@bancomislata.es',
    fechaAlta: '2026-09-15',
  };

  function textos(selector: string): (string | undefined)[] {
    return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll(selector), (e) => e.textContent?.trim());
  }

  function fila(): HTMLElement {
    return fixture.nativeElement.querySelector('tbody tr') as HTMLElement;
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(TrabajadorTabla);
    fixture.componentRef.setInput('datos', [carmen]);
    await fixture.whenStable();
  });

  it('enseña sus cinco columnas y la fecha de alta como dd/MM/yyyy', () => {
    expect(textos('th')).toEqual(['Nombre', 'Apellidos', 'DNI', 'Email', 'Fecha de alta']);
    expect(textos('tbody td')).toEqual(['Carmen', 'Soler', '34567890V', 'carmen@bancomislata.es', '15/09/2026']);
  });

  it('con pulsable, pulsar una fila emite filaPulsada con su trabajador', async () => {
    const pulsada = vi.fn();
    fixture.componentInstance.filaPulsada.subscribe(pulsada);
    fixture.componentRef.setInput('pulsable', true);
    await fixture.whenStable();

    fila().click();

    expect(pulsada).toHaveBeenCalledWith(carmen);
  });

  it('sin pulsable, pulsar una fila no emite nada', () => {
    const pulsada = vi.fn();
    fixture.componentInstance.filaPulsada.subscribe(pulsada);

    fila().click();

    expect(pulsada).not.toHaveBeenCalled();
  });
});
