import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { Sesion } from '../../../api/sesion/sesion.model';
import { SesionService } from '../../../core/auth/sesion-service';
import { Cabecera } from './cabecera';

describe('Cabecera', () => {
  const sesion = signal<Sesion | null>(null);

  function crear(): HTMLElement {
    TestBed.configureTestingModule({ providers: [{ provide: SesionService, useValue: { sesion } }] });
    const fixture = TestBed.createComponent(Cabecera);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  it('enseña el título y el nombre del trabajador conectado', () => {
    sesion.set({ tipoUsuario: 'TRABAJADOR', idUsuario: 1, nombre: 'Administrador', apellidos: 'Banco Mislata' });

    const elemento = crear();

    expect(elemento.textContent).toContain('Panel de Banco Mislata');
    expect(elemento.querySelector('.c-cabecera__usuario')?.textContent).toBe('Administrador');
  });

  it('sin nadie conectado no enseña ningún nombre', () => {
    sesion.set(null);

    expect(crear().querySelector('.c-cabecera__usuario')).toBeNull();
  });
});
