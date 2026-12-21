import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom, tap } from 'rxjs';

import { SesionApi } from '../../api/sesion/sesion-api';
import { Credenciales, Sesion } from '../../api/sesion/sesion.model';

/** Quién ha entrado. La sesión es una cookie HttpOnly, así que se pregunta al back (`GET /api/Sesion`). */
@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly api = inject(SesionApi);
  private readonly router = inject(Router);

  private readonly _sesion = signal<Sesion | null>(null);
  private readonly _cargada = signal(false);

  /** La sesión actual, o `null` si no hay. */
  readonly sesion = this._sesion.asReadonly();
  /** `true` cuando ya se ha preguntado al back quién está conectado. */
  readonly cargada = this._cargada.asReadonly();

  /** Pregunta al back quién está conectado; con un `401` (o si no responde) deja `null`. */
  async cargar(): Promise<Sesion | null> {
    try {
      const respuesta = await firstValueFrom(this.api.leer());
      this._sesion.set(respuesta.data);
    } catch {
      this._sesion.set(null);
    }
    this._cargada.set(true);
    return this._sesion();
  }

  /** Entra; los errores (`422`) los gestiona quien llama. */
  entrar(credenciales: Credenciales) {
    return this.api.entrar(credenciales).pipe(
      tap((respuesta) => {
        this._sesion.set(respuesta.data);
        this._cargada.set(true);
      }),
    );
  }

  /** Sale: llama a la API, deja la sesión a `null` aunque falle y navega a la portada. */
  async salir(): Promise<void> {
    try {
      await firstValueFrom(this.api.salir());
    } catch {
      // Da igual: se sale del panel de todos modos.
    }
    this.olvidar();
    await this.router.navigateByUrl('/');
  }

  /** Deja la sesión a `null` sin llamar a la API (la sesión ha caducado). */
  olvidar(): void {
    this._sesion.set(null);
    this._cargada.set(true);
  }
}
