import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Columna } from '../tabla/columna';
import { Tabla } from '../tabla/tabla';
import { Recurso } from './recurso';

@Component({
  imports: [Recurso, Tabla, Columna],
  template: `
    <mlt-recurso [recurso]="recursoListado">
      <mlt-tabla>
        <mlt-columna campo="nombre" titulo="Nombre" />
      </mlt-tabla>
    </mlt-recurso>
  `,
})
class Anfitrion {
  readonly recursoListado = httpResource<{ data: { nombre: string }[]; messages: { message: string }[] }>(
    () => '/api/Producto',
  );
}

describe('Recurso', () => {
  let fixture: ComponentFixture<Anfitrion>;
  let http: HttpTestingController;
  let elemento: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Anfitrion);
    elemento = fixture.nativeElement;
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('enseña la barra mientras carga y no el contenido', () => {
    expect(elemento.querySelector('mlt-cargando')).not.toBeNull();
    expect(elemento.querySelector('mlt-tabla')).toBeNull();
    http.expectOne('/api/Producto');
  });

  it('al terminar, la tabla dentro pinta el data y salen los messages', async () => {
    http
      .expectOne('/api/Producto')
      .flush({ data: [{ nombre: 'Mesa' }], messages: [{ severity: 'INFO', message: 'Hay una mesa' }] });
    await fixture.whenStable();

    expect(elemento.querySelector('mlt-cargando')).toBeNull();
    expect(elemento.querySelectorAll('tr[mat-row]').length).toBe(1);
    expect(elemento.querySelector('tr[mat-row]')?.textContent).toContain('Mesa');
    expect(elemento.querySelector('mlt-mensajes')?.textContent).toContain('Hay una mesa');
  });

  it('si falla, enseña los mensajes del envoltorio y no el contenido', async () => {
    http
      .expectOne('/api/Producto')
      .flush({ data: null, messages: [{ severity: 'ERROR', message: 'No se puede' }] }, { status: 500, statusText: 'Error' });
    await fixture.whenStable();

    expect(elemento.querySelector('mlt-mensajes')?.textContent).toContain('No se puede');
    expect(elemento.querySelector('mlt-tabla')).toBeNull();
  });

  it('si el back no responde con el envoltorio, enseña un error genérico', async () => {
    http.expectOne('/api/Producto').flush('<html></html>', { status: 502, statusText: 'Bad Gateway' });
    await fixture.whenStable();

    expect(elemento.querySelector('mlt-mensajes')?.textContent).toContain('No se ha podido conectar con el servidor');
  });
});
