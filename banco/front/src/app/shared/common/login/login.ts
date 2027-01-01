import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';

import { mensajesError } from '../../../api/api';
import { Credenciales } from '../../../api/sesion/sesion.model';
import { SesionService } from '../../../core/auth/sesion-service';
import { mensajesFormulario } from '../../../util/formulario';
import { ResultMessage } from '../../../util/result-message';
import { Boton } from '../../ui/componentes/boton/boton';
import { CampoEdicion } from '../../ui/componentes/campo-edicion/campo-edicion';
import { Mensajes } from '../../ui/componentes/mensajes/mensajes';
import { Titulo } from '../../ui/componentes/titulo/titulo';
import { Pagina } from '../../ui/layout/pagina/pagina';

/** P-02 · Entrar al panel: email y contraseña. Los errores, de Angular o de la API, salen en `mlt-mensajes`. */
@Component({
  selector: 'mlt-login',
  imports: [FormField, RouterLink, Boton, Pagina, Titulo, CampoEdicion, Mensajes],
  templateUrl: './login.html',
  styleUrl: './login.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {
  private readonly sesionService = inject(SesionService);
  private readonly router = inject(Router);

  readonly credenciales = signal<Credenciales>({ email: '', contrasena: '' });

  // Todo validador lleva su message (ADR-04 del tema CRUD).
  readonly formulario = form(this.credenciales, (p) => {
    required(p.email, { message: 'Escribe el email' });
    required(p.contrasena, { message: 'Escribe la contraseña' });
  });

  readonly mensajes = signal<ResultMessage[]>([]);

  entrar(evento?: Event): void {
    evento?.preventDefault();
    // La validación se comprueba a mano: los errores van en mlt-mensajes, no en los campos.
    if (this.formulario().invalid()) {
      this.mensajes.set(mensajesFormulario(this.formulario));
      return;
    }
    this.sesionService.entrar(this.credenciales()).subscribe({
      next: () => void this.router.navigateByUrl('/panel'),
      // El email (y lo escrito) se conserva: no se toca `credenciales` (RUI-02).
      error: (error: HttpErrorResponse) => this.mensajes.set(mensajesError(error)),
    });
  }
}
