import { Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';

import { Dialogo } from './dialogo';

@Component({
  imports: [Dialogo],
  template: `<mlt-dialogo titulo="Prueba"><p>Contenido</p></mlt-dialogo>`,
})
class Contenido {}

describe('Dialogo', () => {
  let resultado: unknown;
  let cerrado: boolean;

  beforeEach(async () => {
    cerrado = false;
    const ref = TestBed.inject(MatDialog).open(Contenido);
    ref.afterClosed().subscribe((valor) => {
      cerrado = true;
      resultado = valor;
    });
    await new Promise((r) => setTimeout(r, 300));
  });

  afterEach(() => TestBed.inject(MatDialog).closeAll());

  it('pulsar fuera del diálogo no lo cierra', async () => {
    (document.querySelector('.cdk-overlay-backdrop') as HTMLElement).click();
    await new Promise((r) => setTimeout(r, 300));

    expect(cerrado).toBe(false);
    expect(TestBed.inject(MatDialog).openDialogs.length).toBe(1);
  });

  it('Escape lo cierra con undefined', async () => {
    document.querySelector('mlt-dialogo p')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await new Promise((r) => setTimeout(r, 300));

    expect(cerrado).toBe(true);
    expect(resultado).toBeUndefined();
  });
});
