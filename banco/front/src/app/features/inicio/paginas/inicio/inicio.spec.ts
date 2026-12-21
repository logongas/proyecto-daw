import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { Inicio } from './inicio';

describe('Inicio', () => {
  it('enseña la bienvenida', () => {
    const fixture = TestBed.createComponent(Inicio);
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Elige una opción del menú para empezar.');
  });
});
