import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Boton } from './boton';

@Component({
  imports: [Boton],
  template: `
    <button boton type="button" class="propia" [funcion]="funcion()" [importancia]="importancia()" [size]="size()">
      Guardar
    </button>
    <a boton class="enlace" href="/destino">Ir</a>
  `,
})
class Anfitrion {
  readonly funcion = signal<'normal' | 'alternativa' | 'peligrosa'>('normal');
  readonly importancia = signal<'primaria' | 'secundaria' | 'terciaria'>('primaria');
  readonly size = signal<'s' | 'm' | 'l'>('m');
}

describe('Boton', () => {
  let fixture: ComponentFixture<Anfitrion>;

  function elemento(selector: string): HTMLElement {
    return (fixture.nativeElement as HTMLElement).querySelector(selector) as HTMLElement;
  }

  function clases(selector: string): string[] {
    return Array.from(elemento(selector).classList).sort();
  }

  function esperadas(propia: string, funcion = 'normal', importancia = 'primaria', size = 'm'): string[] {
    return [
      propia,
      'c-boton',
      `c-boton--funcion-${funcion}`,
      `c-boton--importancia-${importancia}`,
      `c-boton--size-${size}`,
    ].sort();
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(Anfitrion);
    await fixture.whenStable();
  });

  it('por defecto es de función normal, importancia primaria y tamaño m, y conserva sus clases', () => {
    expect(clases('button')).toEqual(esperadas('propia'));
    expect(elemento('button').textContent?.trim()).toBe('Guardar');
  });

  it.each(['normal', 'alternativa', 'peligrosa'] as const)('pone la clase de la función %s', async (funcion) => {
    fixture.componentInstance.funcion.set(funcion);
    await fixture.whenStable();
    expect(clases('button')).toEqual(esperadas('propia', funcion));
  });

  it.each(['primaria', 'secundaria', 'terciaria'] as const)(
    'pone la clase de la importancia %s',
    async (importancia) => {
      fixture.componentInstance.importancia.set(importancia);
      await fixture.whenStable();
      expect(clases('button')).toEqual(esperadas('propia', 'normal', importancia));
    },
  );

  it.each(['s', 'm', 'l'] as const)('pone la clase del tamaño %s', async (size) => {
    fixture.componentInstance.size.set(size);
    await fixture.whenStable();
    expect(clases('button')).toEqual(esperadas('propia', 'normal', 'primaria', size));
  });

  it('funciona en un <a>, que conserva su clase, su destino y su texto', () => {
    expect(clases('a')).toEqual(esperadas('enlace'));
    expect(elemento('a').getAttribute('href')).toBe('/destino');
    expect(elemento('a').textContent?.trim()).toBe('Ir');
  });
});
