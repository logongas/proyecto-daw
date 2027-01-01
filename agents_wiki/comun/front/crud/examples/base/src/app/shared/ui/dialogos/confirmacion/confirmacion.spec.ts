import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Confirmacion, DatosConfirmacion } from './confirmacion';
import { ConfirmacionService } from './confirmacion-service';

describe('Confirmacion', () => {
  const datos: DatosConfirmacion = { titulo: '¿Borrar Mesa?', texto: 'Esto no se puede deshacer.', funcion: 'normal' };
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

    expect(elemento.textContent).toContain('¿Borrar Mesa?');
    expect(elemento.textContent).toContain('Esto no se puede deshacer.');
  });

  it('solo tiene «Cancelar» y «Aceptar», y ningún mlt-mensajes', () => {
    const fixture = TestBed.createComponent(Confirmacion);
    fixture.detectChanges();
    const elemento: HTMLElement = fixture.nativeElement;

    expect(botones(elemento).map((b) => b.textContent?.trim())).toEqual(['Cancelar', 'Aceptar']);
    expect(elemento.querySelector('mlt-mensajes')).toBeNull();
  });

  it.each(['normal', 'peligrosa'] as const)('«Aceptar» lleva la clase de la función %s cuando se pide', (funcion) => {
    TestBed.overrideProvider(MAT_DIALOG_DATA, { useValue: { ...datos, funcion } });
    const fixture = TestBed.createComponent(Confirmacion);
    fixture.detectChanges();

    expect(botones(fixture.nativeElement)[1].classList).toContain(`c-boton--funcion-${funcion}`);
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

    await servicio.open({ titulo: '¿Borrar Mesa?' }, 'Esto no se puede deshacer.');

    expect(dialog.open).toHaveBeenCalledWith(
      Confirmacion,
      expect.objectContaining({
        data: { titulo: '¿Borrar Mesa?', texto: 'Esto no se puede deshacer.', funcion: 'normal' },
        role: 'alertdialog',
      }),
    );
  });

  it('pasa a la confirmación la función peligrosa cuando se pide', async () => {
    dialog.open.mockReturnValue({ afterClosed: () => of(true) });

    await servicio.open({ titulo: '¿Borrar Mesa?', funcion: 'peligrosa' }, 'Esto no se puede deshacer.');

    expect(dialog.open).toHaveBeenCalledWith(
      Confirmacion,
      expect.objectContaining({ data: expect.objectContaining({ funcion: 'peligrosa' }) }),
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

  it('devuelve false si se cierra sin elegir (× o Escape)', async () => {
    dialog.open.mockReturnValue({ afterClosed: () => of(undefined) });

    expect(await servicio.open({ titulo: 'Título' }, 'Texto')).toBe(false);
  });
});
