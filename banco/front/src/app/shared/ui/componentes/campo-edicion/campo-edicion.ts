import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { MatIconButton } from '@angular/material/button';
import { MatFormField, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';

/**
 * Campo de texto editable: `mat-form-field` y `matInput`. Implementa `FormValueControl<string>` de
 * Signal Forms, así que se enlaza con `[formField]`: `<mlt-campo-edicion etiqueta="Nombre" [formField]="formulario.nombre" />`.
 * No enseña errores junto al campo: los errores van en `mlt-mensajes`.
 */
@Component({
  selector: 'mlt-campo-edicion',
  imports: [MatFormField, MatLabel, MatSuffix, MatInput, MatIconButton, MatIcon],
  templateUrl: './campo-edicion.html',
  styles: ':host { display: block; width: 100%; } mat-form-field { width: 100%; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CampoEdicion implements FormValueControl<string> {
  readonly value = model('');
  readonly etiqueta = input.required<string>();
  readonly tipo = input<'text' | 'email' | 'password'>('text');
  /**
   * Valor del atributo `autocomplete`. Por defecto `off`: en un CRUD el navegador no debe rellenar los
   * campos con las credenciales guardadas del login. El login usa `username` y `current-password`, y la
   * contraseña de un alta o modificación, `new-password` (Chrome ignora `off` en los campos de contraseña).
   */
  readonly autocompletado = input('off');
  readonly disabled = input(false);
  readonly touch = output<void>();

  protected readonly verContrasena = signal(false);
  protected readonly tipoActual = computed(() =>
    this.tipo() === 'password' && this.verContrasena() ? 'text' : this.tipo(),
  );

  protected escribir(evento: Event): void {
    this.value.set((evento.target as HTMLInputElement).value);
  }

  protected alternarContrasena(): void {
    this.verContrasena.update((ver) => !ver);
  }
}
