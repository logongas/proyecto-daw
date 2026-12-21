import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { form, FormField } from '@angular/forms/signals';

import { CampoEdicion } from './campo-edicion';

@Component({
  imports: [FormField, CampoEdicion],
  template: `
    <mlt-campo-edicion etiqueta="Nombre" [formField]="formulario.nombre" />
    <mlt-campo-edicion etiqueta="Contraseña" tipo="password" [formField]="formulario.contrasena" />
  `,
})
class Anfitrion {
  readonly modelo = signal({ nombre: 'Ana', contrasena: 'secreta' });
  readonly formulario = form(this.modelo);
}

describe('CampoEdicion', () => {
  let fixture: ComponentFixture<Anfitrion>;
  let elemento: HTMLElement;

  function entradas(): HTMLInputElement[] {
    return Array.from(elemento.querySelectorAll('input'));
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(Anfitrion);
    elemento = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('enseña el valor del modelo y tiene su etiqueta como nombre accesible', () => {
    expect(entradas()[0].value).toBe('Ana');
    expect(elemento.querySelector('mat-label')?.textContent).toContain('Nombre');
    expect(entradas()[0].labels?.[0]?.textContent).toContain('Nombre');
  });

  it('escribir en el campo cambia el modelo', async () => {
    const entrada = entradas()[0];
    entrada.value = 'Beatriz';
    entrada.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(fixture.componentInstance.modelo().nombre).toBe('Beatriz');
  });

  it('cambiar el modelo cambia el campo', async () => {
    fixture.componentInstance.modelo.set({ nombre: 'Carla', contrasena: 'x' });
    await fixture.whenStable();

    expect(entradas()[0].value).toBe('Carla');
  });

  it('con password, un botón alterna ver la contraseña', async () => {
    expect(entradas()[1].type).toBe('password');

    (elemento.querySelector('button[aria-label="Ver la contraseña"]') as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(entradas()[1].type).toBe('text');
    expect(elemento.querySelector('button[aria-label="Ocultar la contraseña"]')).not.toBeNull();
  });

  it('por defecto no deja que el navegador autocomplete el campo', () => {
    expect(entradas()[0].getAttribute('autocomplete')).toBe('off');
  });

  it('un campo de texto no tiene el botón de ver la contraseña', () => {
    expect(elemento.querySelectorAll('button').length).toBe(1);
  });
});
