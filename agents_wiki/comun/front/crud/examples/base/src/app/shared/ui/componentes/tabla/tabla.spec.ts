import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Columna } from './columna';
import { Tabla } from './tabla';

interface Fila {
  nombre: string;
  precio: number;
  fechaAlta: string;
}

@Component({
  imports: [Tabla, Columna],
  template: `
    <mlt-tabla [datos]="filas()" [pulsable]="pulsable()" (filaPulsada)="pulsadas.push($event)">
      <mlt-columna campo="nombre" titulo="Nombre" destacada />
      <mlt-columna campo="precio" titulo="Precio" numerico />
      <mlt-columna campo="fechaAlta" titulo="Fecha de alta" fecha />
    </mlt-tabla>
  `,
})
class Anfitrion {
  readonly filas = signal<Fila[]>([
    { nombre: 'Mesa', precio: 50, fechaAlta: '2026-01-05' },
    { nombre: 'Silla', precio: 20, fechaAlta: '2026-12-31' },
  ]);
  readonly pulsable = signal(true);
  readonly pulsadas: Fila[] = [];
}

describe('Tabla', () => {
  let fixture: ComponentFixture<Anfitrion>;
  let elemento: HTMLElement;

  function celdas(fila: number): string[] {
    const filas = elemento.querySelectorAll('tr[mat-row]');
    return Array.from(filas[fila].querySelectorAll('td')).map((td) => td.textContent?.trim() ?? '');
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(Anfitrion);
    elemento = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('pinta una cabecera por columna', () => {
    const cabeceras = Array.from(elemento.querySelectorAll('th')).map((th) => th.textContent?.trim());

    expect(cabeceras).toEqual(['Nombre', 'Precio', 'Fecha de alta']);
  });

  it('pinta una fila por dato, con la fecha como dd/MM/yyyy', () => {
    expect(elemento.querySelectorAll('tr[mat-row]').length).toBe(2);
    expect(celdas(0)).toEqual(['Mesa', '50', '05/01/2026']);
    expect(celdas(1)).toEqual(['Silla', '20', '31/12/2026']);
  });

  it('pulsar una fila emite filaPulsada con la fila', () => {
    (elemento.querySelectorAll('tr[mat-row]')[1] as HTMLElement).click();

    expect(fixture.componentInstance.pulsadas).toEqual([fixture.componentInstance.filas()[1]]);
  });

  it('con pulsable, la fila se alcanza con el teclado y Enter la pulsa', () => {
    const fila = elemento.querySelectorAll('tr[mat-row]')[0] as HTMLElement;

    expect(fila.getAttribute('tabindex')).toBe('0');
    fila.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));

    expect(fixture.componentInstance.pulsadas.length).toBe(1);
  });

  it('sin pulsable, no se pulsa ni se alcanza con el teclado', async () => {
    fixture.componentInstance.pulsable.set(false);
    await fixture.whenStable();

    const fila = elemento.querySelectorAll('tr[mat-row]')[0] as HTMLElement;
    fila.click();

    expect(fila.getAttribute('tabindex')).toBeNull();
    expect(fixture.componentInstance.pulsadas.length).toBe(0);
  });
});
