import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Sesion } from '../../api/sesion/sesion.model';
import { authGuard } from './auth-guard';
import { loginGuard } from './login-guard';
import { SesionService } from './sesion-service';

describe('guards de core/auth', () => {
  const sesion: Sesion = {
    tipoUsuario: 'TRABAJADOR',
    idUsuario: 1,
    nombre: 'Administrador',
    apellidos: 'Banco Mislata',
  };
  const actual = signal<Sesion | null>(null);
  const cargada = signal(false);
  const cargar = vi.fn();

  beforeEach(() => {
    actual.set(null);
    cargada.set(false);
    cargar.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: SesionService, useValue: { sesion: actual, cargada, cargar } },
      ],
    });
  });

  const ejecutar = (guard: typeof authGuard) =>
    TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    ) as Promise<boolean | UrlTree>;

  const url = (resultado: boolean | UrlTree) =>
    TestBed.inject(Router).serializeUrl(resultado as UrlTree);

  describe('authGuard', () => {
    it('sin sesión cargada la pide y, si no hay sesión, manda a /entrar', async () => {
      cargar.mockImplementation(async () => cargada.set(true));

      expect(url(await ejecutar(authGuard))).toBe('/entrar');
      expect(cargar).toHaveBeenCalledTimes(1);
    });

    it('con sesión deja pasar sin volver a pedirla', async () => {
      actual.set(sesion);
      cargada.set(true);

      expect(await ejecutar(authGuard)).toBe(true);
      expect(cargar).not.toHaveBeenCalled();
    });

    it('si al pedirla hay sesión, deja pasar', async () => {
      cargar.mockImplementation(async () => {
        actual.set(sesion);
        cargada.set(true);
      });

      expect(await ejecutar(authGuard)).toBe(true);
    });
  });

  describe('loginGuard', () => {
    it('sin sesión deja ver el login', async () => {
      cargar.mockImplementation(async () => cargada.set(true));

      expect(await ejecutar(loginGuard)).toBe(true);
    });

    it('con sesión manda a /panel', async () => {
      actual.set(sesion);
      cargada.set(true);

      expect(url(await ejecutar(loginGuard))).toBe('/panel');
    });
  });
});
