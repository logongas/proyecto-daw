import { Directive } from '@angular/core';

/**
 * `<button boton>`: el botón de la aplicación. No usa `matButton`.
 * El aspecto es CSS global sobre `button[boton]` (`styles/s04_components/_boton.scss`), así que
 * funciona aunque la plantilla no importe esta directiva; importarla solo añade la clase `c-boton`.
 */
@Directive({
  selector: 'button[boton]',
  host: { class: 'c-boton' },
})
export class Boton {}
