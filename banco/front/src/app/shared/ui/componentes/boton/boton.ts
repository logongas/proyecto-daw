import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  ViewEncapsulation,
} from '@angular/core';

/**
 * `<button boton>` o `<a boton>`: el botón de la aplicación. No usa `matButton`.
 * Hay que importar `Boton` donde se use: si no, sale sin estilo y Angular no avisa.
 */
@Component({
  selector: 'button[boton], a[boton]',
  templateUrl: './boton.html',
  styleUrl: './boton.scss',
  encapsulation: ViewEncapsulation.None,
  host: { '[class]': 'clases()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Boton {
  readonly importancia = input<'primaria' | 'secundaria' | 'terciaria'>('primaria');
  readonly funcion = input<'normal' | 'alternativa' | 'peligrosa'>('normal');
  readonly size = input<'s' | 'm' | 'l'>('m');
  protected readonly clases = computed(
    () =>
      `c-boton c-boton--funcion-${this.funcion()} c-boton--importancia-${this.importancia()} c-boton--size-${this.size()}`,
  );
}
