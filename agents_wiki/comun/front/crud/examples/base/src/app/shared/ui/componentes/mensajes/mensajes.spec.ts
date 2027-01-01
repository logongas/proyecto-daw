import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResultMessage } from '../../../../util/result-message';
import { Mensajes } from './mensajes';

describe('Mensajes', () => {
  let fixture: ComponentFixture<Mensajes>;

  function poner(mensajes: readonly (ResultMessage | string)[] | string | null | undefined): void {
    fixture.componentRef.setInput('mensajes', mensajes);
    fixture.detectChanges();
  }

  function panel(): HTMLElement | null {
    return (fixture.nativeElement as HTMLElement).querySelector('.c-mensajes');
  }

  function textos(): string[] {
    return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.c-mensajes__texto')).map(
      (e) => e.textContent?.trim() ?? '',
    );
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(Mensajes);
  });

  it('con la lista vacía, null o undefined no pinta nada', () => {
    poner([]);
    expect(panel()).toBeNull();
    poner(null);
    expect(panel()).toBeNull();
    poner(undefined);
    expect(panel()).toBeNull();
  });

  it('una sección por severity, en el orden ERROR, WARNING, INFO', () => {
    poner([
      { severity: 'INFO', message: 'Guardado' },
      { severity: 'WARNING', message: 'Cuidado' },
      { severity: 'ERROR', message: 'Fallo' },
    ]);

    const secciones = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.c-mensajes__seccion'));
    expect(secciones.map((s) => s.className)).toEqual([
      'c-mensajes__seccion c-mensajes__seccion--error',
      'c-mensajes__seccion c-mensajes__seccion--warning',
      'c-mensajes__seccion c-mensajes__seccion--info',
    ]);
    expect(textos()).toEqual(['Fallo', 'Cuidado', 'Guardado']);
  });

  it('un mensaje sin severity es un ERROR', () => {
    poner([{ message: 'Sin severity' }]);

    expect(panel()?.querySelector('.c-mensajes__seccion--error')).not.toBeNull();
    expect(panel()?.getAttribute('role')).toBe('alert');
  });

  it('el label va delante en negrita', () => {
    poner([{ severity: 'ERROR', label: 'Código postal', message: 'No es válido' }]);

    const label = panel()?.querySelector('strong');
    expect(label?.textContent).toContain('Código postal');
    expect(panel()?.textContent).toContain('No es válido');
  });

  it('un string suelto es un ERROR con ese texto', () => {
    poner('Algo ha ido mal');
    expect(textos()).toEqual(['Algo ha ido mal']);
    expect(panel()?.querySelector('.c-mensajes__seccion--error')).not.toBeNull();

    poner(['Otro fallo', { severity: 'INFO', message: 'Dato' }]);
    expect(textos()).toEqual(['Otro fallo', 'Dato']);
  });

  it('role status si no hay ningún ERROR', () => {
    poner([{ severity: 'INFO', message: 'Guardado' }]);

    expect(panel()?.getAttribute('role')).toBe('status');
  });

  it('con un error y una información el panel es de error', () => {
    poner([
      { severity: 'INFO', message: 'Dato' },
      { severity: 'ERROR', message: 'Fallo' },
    ]);

    expect(panel()?.classList).toContain('c-mensajes--error');
    expect(panel()?.classList).not.toContain('c-mensajes--info');
  });

  it('cada línea empieza por el nombre de su sección, oculto a la vista', () => {
    poner([{ severity: 'WARNING', message: 'Cuidado' }]);

    expect(panel()?.querySelector('.c-mensajes__oculto')?.textContent).toBe('Aviso: ');
  });

  it('la traza empieza plegada y se despliega y se pliega', () => {
    poner([{ severity: 'ERROR', message: 'Error interno', stacktrace: 'java.lang.Boom' }]);
    const boton = () => panel()?.querySelector('.c-mensajes__boton--traza') as HTMLButtonElement;

    expect(panel()?.querySelector('textarea')).toBeNull();

    boton().click();
    fixture.detectChanges();
    const traza = panel()?.querySelector('textarea') as HTMLTextAreaElement;
    expect(traza.readOnly).toBe(true);
    expect(traza.value).toBe('java.lang.Boom');

    boton().click();
    fixture.detectChanges();
    expect(panel()?.querySelector('textarea')).toBeNull();
  });

  it('cerrar oculta el panel y otra lista lo vuelve a sacar con las trazas plegadas', () => {
    poner([{ severity: 'ERROR', message: 'Error interno', stacktrace: 'Boom' }]);
    (panel()?.querySelector('.c-mensajes__boton--traza') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(panel()?.querySelector('textarea')).not.toBeNull();

    const cerrar = panel()?.querySelector('button[aria-label="Cerrar"]') as HTMLButtonElement;
    cerrar.click();
    fixture.detectChanges();
    expect(panel()).toBeNull();

    poner([{ severity: 'ERROR', message: 'Error interno', stacktrace: 'Boom' }]);
    expect(panel()).not.toBeNull();
    expect(panel()?.querySelector('textarea')).toBeNull();
  });
});
