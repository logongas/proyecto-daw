import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SesionService } from '../../../core/auth/sesion-service';
import { MenuLateral } from './menu-lateral';

describe('MenuLateral', () => {
  const salir = vi.fn();
  let elemento: HTMLElement;

  function opciones(): HTMLElement[] {
    return Array.from(elemento.querySelectorAll<HTMLElement>('.mat-mdc-list-item'));
  }

  beforeEach(() => {
    salir.mockReset();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: SesionService, useValue: { salir } }],
    });
    const fixture = TestBed.createComponent(MenuLateral);
    fixture.detectChanges();
    elemento = fixture.nativeElement;
  });

  it('tiene las opciones en su orden', () => {
    expect(opciones().map((o) => o.textContent?.replace(/\s+/g, ' ').trim().replace(/^\S+ /, ''))).toEqual([
      'Clientes',
      'Bloqueados',
      'Límites',
      'Bancos',
      'Trabajadores',
      'Mis datos',
      'Salir',
    ]);
  });

  it('solo «Trabajadores» y «Salir» están activas; las demás, con aria-disabled', () => {
    const desactivadas = opciones().filter((o) => o.getAttribute('aria-disabled') === 'true');

    expect(desactivadas.map((o) => o.textContent)).toEqual([
      expect.stringContaining('Clientes'),
      expect.stringContaining('Bloqueados'),
      expect.stringContaining('Límites'),
      expect.stringContaining('Bancos'),
      expect.stringContaining('Mis datos'),
    ]);
  });

  it('«Trabajadores» lleva a /panel/trabajadores', () => {
    const trabajadores = opciones().find((o) => o.textContent?.includes('Trabajadores'));

    expect(trabajadores?.getAttribute('href')).toBe('/panel/trabajadores');
  });

  it('una opción desactivada no hace nada y «Salir» llama a salir()', () => {
    opciones()[0].click();
    expect(salir).not.toHaveBeenCalled();

    opciones()[6].click();
    expect(salir).toHaveBeenCalledTimes(1);
  });
});
