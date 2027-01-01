// Regla 8: ningún valor a mano. Mira las declaraciones, las variables de SASS y los parámetros de @include y @media.
// Los colores con nombre y las familias de letra los vigila además stylelint-declaration-strict-value.
import valueParser from 'postcss-value-parser';

import { crearRegla, posicion } from './comun.mjs';

const COLORES = /^(black|white|red|blue|green|yellow|orange|purple|gr[ae]y|silver)$/i;
const HEXADECIMAL = /^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;

/** El patrón del texto oculto a la vista que leen los lectores de pantalla. */
function esTextoOculto(regla) {
  const tiene = (prop, valor) =>
    regla?.nodes.some((n) => n.type === 'decl' && n.prop === prop && n.value === valor);
  return (
    tiene('position', 'absolute') &&
    tiene('width', '1px') &&
    tiene('height', '1px') &&
    tiene('overflow', 'hidden') &&
    tiene('clip-path', 'inset(50%)')
  );
}

function estaPermitido({ number, unit }, palabra, { prop, regla, funciones, hermanos }) {
  const numero = Number(number);
  const unidad = unit.toLowerCase();
  if ((numero === 0 && unidad !== '%') || palabra === '0%' || (numero === 100 && unidad === '%')) {
    return true;
  }
  // Proporciones de un grid.
  if (unidad === 'fr' || (unidad === '' && (/^grid/.test(prop) || funciones.includes('repeat')))) {
    return true;
  }
  // Factores de reparto de flex: son proporciones, como las de un grid.
  if (unidad === '' && /^flex(-grow|-shrink)?$/.test(prop)) {
    return true;
  }
  if (palabra === '100vh' && /^(min-|max-)?height$/.test(prop)) {
    return true;
  }
  if (prop === 'z-index' && (palabra === '0' || palabra === '1')) {
    return true;
  }
  // Cambiar el signo de un token, `calc(-1 * var(--x))`, no elige ningún valor.
  if (
    palabra === '-1' &&
    funciones.includes('calc') &&
    hermanos.some((n) => n.type === 'function' && n.value === 'var')
  ) {
    return true;
  }
  return (
    (palabra === '1px' || (palabra === '50%' && funciones.includes('inset'))) &&
    esTextoOculto(regla)
  );
}

export const sinValoresAMano = crearRegla(
  'sin-valores-a-mano',
  {
    rechazado: (valor) => `«${valor}» es un valor a mano: usa un token`,
    opacidad: () => 'Una opacidad completa se escribe 100%, no 1',
  },
  (raiz, informar) => {
    const revisar = (nodo, texto, prop) => {
      const recorrer = (nodos, funciones) => {
        nodos.forEach((parte, i) => {
          if (parte.type === 'function') {
            recorrer(parte.nodes, [...funciones, parte.value]);
            return;
          }
          if (parte.type !== 'word') {
            return;
          }
          const avisar = (mensaje) =>
            informar(nodo, mensaje, [parte.value], posicion(nodo, parte.sourceIndex));
          if (HEXADECIMAL.test(parte.value) || COLORES.test(parte.value)) {
            avisar('rechazado');
            return;
          }
          const medida = valueParser.unit(parte.value);
          const regla = nodo.parent?.type === 'rule' ? nodo.parent : undefined;
          if (
            !medida ||
            estaPermitido(medida, parte.value, { prop, regla, funciones, hermanos: nodos })
          ) {
            return;
          }
          // La clave de la entrada de un override, `x-opacity: 1`.
          const clave = nodos.slice(0, i).findLast((n) => n.type === 'word')?.value ?? prop;
          avisar(parte.value === '1' && /opacity$/.test(clave) ? 'opacidad' : 'rechazado');
        });
      };
      recorrer(valueParser(texto).nodes, []);
    };

    raiz.walk((nodo) => {
      if (nodo.type === 'decl') {
        revisar(nodo, nodo.value, nodo.prop);
      } else if (nodo.type === 'atrule' && ['include', 'media', 'container'].includes(nodo.name)) {
        revisar(nodo, nodo.params, `@${nodo.name}`);
      }
    });
  },
);
