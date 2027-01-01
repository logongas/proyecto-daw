// Regla 4: las propiedades de un bloque solo leen su estado y sus tokens de diseño.
import { bloques, crearRegla, posicion, reglaDe, selectoresResueltos } from './comun.mjs';

/** Un token de diseño del bloque del selector. En `:host` el nombre del bloque no está en el fichero: vale cualquiera. */
function esTokenDeDiseno(prop, selectores) {
  if (!prop.startsWith('--') || prop.startsWith('--mlt-') || prop.includes('-privateState-')) {
    return false;
  }
  return selectores.some(
    (selector) =>
      selector.includes(':host') ||
      bloques(selector).some((bloque) => prop.startsWith(`--${bloque}-`)),
  );
}

export const tokenSistemaSoloEnTokenDiseno = crearRegla(
  'token-sistema-solo-en-token-diseno',
  {
    rechazado: (prop) =>
      `«${prop}» no puede leer un --mlt-sys-*: crea un token de diseño del bloque (--<bloque>-<propiedad>: var(--mlt-sys-...)) y léelo, directamente o a través del estado privado`,
  },
  (raiz, informar) => {
    raiz.walkDecls((nodo) => {
      const regla = reglaDe(nodo);
      if (!regla || !nodo.value.includes('--mlt-sys-')) {
        return;
      }
      if (!esTokenDeDiseno(nodo.prop, selectoresResueltos(regla))) {
        // Se avisa donde está el token, que en un valor de varias líneas no es la de la propiedad.
        informar(nodo, 'rechazado', [nodo.prop], posicion(nodo, nodo.value.indexOf('--mlt-sys-')));
      }
    });
  },
);
