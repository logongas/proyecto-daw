import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Confirmacion, DatosConfirmacion } from './confirmacion';
import { ConfirmacionService } from './confirmacion-service';

describe('Confirmacion', () => {
  const datos: DatosConfirmacion = { titulo: '¿Dar de baja Mesa?', texto: 'Esto no se puede deshacer.' };
  let dialogRef: { close: ReturnType<typeof vi.fn> };

  function botones(elemento: HTMLElement): HTMLButtonElement[] {
    return Array.from(elemento.querySelectorAll<HTMLButtonElement>('button[boton]'));
  }

  beforeEach(() => {
    dialogRef = { close: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: datos },
        { provide: MatDialogRef, useValue: dialogRef },
      ],
    });
  });

  it('enseña el título y el texto de la pregunta', () => {
    const fixture = TestBed.createComponent(Confirmacion);
    fixture.detectChanges();
    const elemento: HTMLElement = fixture.nativeElement;

    expect(elemento.textContent).toContain('¿Dar de baja Mesa?');
    expect(elemento.textContent).toContain('Esto no se puede deshacer.');
  });

  it('solo tiene «Cancelar» y «Aceptar», y ningún mlt-mensajes', () => {
    const fixture = TestBed.createComponent(Confirmacion);
    fixture.detectChanges();
    const elemento: HTMLElement = fixture.nativeElement;

    expect(botones(elemento).map((b) => b.textContent?.trim())).toEqual(['Cancelar', 'Aceptar']);
    expect(elemento.querySelector('mlt-mensajes')).toBeNull();
  });

  it('«Cancelar» cierra con false', () => {
    const fixture = TestBed.createComponent(Confirmacion);
    fixture.detectChanges();

    botones(fixture.nativeElement)[0].click();

    expect(dialogRef.close).toHaveBeenCalledWith(false);
  });

  it('«Aceptar» cierra con true', () => {
    const fixture = TestBed.createComponent(Confirmacion);
    fixture.detectChanges();

    botones(fixture.nativeElement)[1].click();

    expect(dialogRef.close).toHaveBeenCalledWith(true);
  });
});

describe('ConfirmacionService', () => {
  let servicio: ConfirmacionService;
  let dialog: { open: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    dialog = { open: vi.fn() };
    TestBed.configureTestingModule({
      providers: [{ provide: MatDialog, useValue: dialog }],
    });
    servicio = TestBed.inject(ConfirmacionService);
  });

  it('abre la confirmación como alertdialog con el título y el texto', async () => {
    dialog.open.mockReturnValue({ afterClosed: () => of(true) });

    await servicio.open({ titulo: '¿Dar de baja Mesa?' }, 'Esto no se puede deshacer.');

    expect(dialog.open).toHaveBeenCalledWith(
      Confirmacion,
      expect.objectContaining({
        data: { titulo: '¿Dar de baja Mesa?', texto: 'Esto no se puede deshacer.' },
        role: 'alertdialog',
      }),
    );
  });

  it('devuelve true solo si se acepta', async () => {
    dialog.open.mockReturnValue({ afterClosed: () => of(true) });

    expect(await servicio.open({ titulo: 'Título' }, 'Texto')).toBe(true);
  });

  it('devuelve false si se cancela', async () => {
    dialog.open.mockReturnValue({ afterClosed: () => of(false) });

    expect(await servicio.open({ titulo: 'Título' }, 'Texto')).toBe(false);
  });

  it('devuelve false si se cierra sin elegir (×, Escape o pulsar fuera)', async () => {
    dialog.open.mockReturnValue({ afterClosed: () => of(undefined) });

    expect(await servicio.open({ titulo: 'Título' }, 'Texto')).toBe(false);
  });
});
