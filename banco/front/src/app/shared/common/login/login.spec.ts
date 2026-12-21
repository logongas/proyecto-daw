import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SesionService } from '../../../core/auth/sesion-service';
import { Login } from './login';

describe('Login', () => {
  const entrar = vi.fn();
  let fixture: ComponentFixture<Login>;
  let componente: Login;
  let router: Router;

  function error422(messages: object[]): HttpErrorResponse {
    return new HttpErrorResponse({ status: 422, error: { data: null, messages } });
  }

  beforeEach(() => {
    entrar.mockReset();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: SesionService, useValue: { entrar } }],
    });
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(Login);
    componente = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('tiene el título «Entrar al panel», los dos campos y los botones «Cancelar» y «Entrar»', () => {
    const elemento: HTMLElement = fixture.nativeElement;

    expect(elemento.querySelector('h1')?.textContent).toContain('Entrar al panel');
    expect(elemento.textContent).toContain('Email');
    expect(elemento.textContent).toContain('Contraseña');
    const botones = Array.from(elemento.querySelectorAll('button[boton]')).map((b) => b.textContent?.trim());
    expect(botones).toEqual(['Cancelar', 'Entrar']);
  });

  it('si faltan los campos no llama a la API y enseña los dos mensajes', () => {
    componente.entrar();
    fixture.detectChanges();

    expect(entrar).not.toHaveBeenCalled();
    expect(componente.mensajes().map((m) => m.message)).toEqual(['Escribe el email', 'Escribe la contraseña']);
    const texto = (fixture.nativeElement as HTMLElement).textContent;
    expect(texto).toContain('Escribe el email');
    expect(texto).toContain('Escribe la contraseña');
  });

  it('con un 422 enseña los mensajes de la API y conserva el email', () => {
    entrar.mockReturnValue(
      throwError(() => error422([{ severity: 'ERROR', field: 'contrasena', message: 'La contraseña no es correcta' }])),
    );
    componente.credenciales.set({ email: 'admin@bancomislata.es', contrasena: 'mala' });

    componente.entrar();
    fixture.detectChanges();

    expect(entrar).toHaveBeenCalledWith({ email: 'admin@bancomislata.es', contrasena: 'mala' });
    expect(componente.mensajes().map((m) => m.message)).toEqual(['La contraseña no es correcta']);
    expect(componente.credenciales().email).toBe('admin@bancomislata.es');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('La contraseña no es correcta');
  });

  it('al entrar bien navega a /panel', () => {
    entrar.mockReturnValue(
      of({ data: { tipoUsuario: 'TRABAJADOR', idUsuario: 1, nombre: 'Administrador', apellidos: 'Banco Mislata' }, messages: [] }),
    );
    componente.credenciales.set({ email: 'admin@bancomislata.es', contrasena: 'admin1234' });

    componente.entrar();

    expect(router.navigateByUrl).toHaveBeenCalledWith('/panel');
  });
});
