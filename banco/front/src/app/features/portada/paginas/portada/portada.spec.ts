import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';

import { Portada } from './portada';

describe('Portada', () => {
  function crear(): HTMLElement {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Portada);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  it('enseña el título, el texto y el enlace «Acceso de trabajadores» a /entrar', () => {
    const elemento = crear();

    expect(elemento.querySelector('h1')?.textContent).toContain('Banco Mislata');
    expect(elemento.textContent).toContain('cuentas sin comisiones, tarjetas y transferencias a otros bancos');
    const enlace = elemento.querySelector('a');
    expect(enlace?.textContent?.trim()).toBe('Acceso de trabajadores');
    expect(enlace?.getAttribute('href')).toBe('/entrar');
  });

  it('«Hazte cliente» y «Entrar» están desactivados', () => {
    const botones = Array.from(crear().querySelectorAll<HTMLButtonElement>('button[boton]'));

    expect(botones.map((b) => b.textContent?.trim())).toEqual(['Hazte cliente', 'Entrar']);
    expect(botones.every((b) => b.disabled)).toBe(true);
  });
});
