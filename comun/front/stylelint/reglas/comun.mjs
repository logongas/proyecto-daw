// Lo que comparten las reglas propias: selectores resueltos y clases BEM.
import stylelint from 'stylelint';

const ESTADO_NAVEGADOR = /:(hover|active|focus-visible|focus-within|focus|disabled)(?![\w-])/;
const CLASE = /\.((?:\\.|[\w-]|#\{[^}]*\})+)/g;

export const ESTADO_PRIVADO = /^--[\w-]+-privateState-/;
export const LEE_ESTADO_PRIVADO = /--[\w-]+-privateState-[\w-]+/g;

/** La regla CSS que contiene el nodo (saltando @media, @include...), o `undefined`. */
export function reglaDe(nodo) {
  let padre = nodo.parent;
  while (padre && padre.type !== 'rule') {
    padre = padre.parent;
  }
  return padre;
}

/** Los selectores de una regla con los `&` y el anidado resueltos. */
export function selectoresResueltos(regla) {
  if (!regla) {
    return [];
  }
  const padres = selectoresResueltos(reglaDe(regla));
  return regla.selectors.flatMap((selector) => {
    if (padres.length === 0) {
      return [selector];
    }
    return padres.map((padre) =>
      selector.includes('&') ? selector.replaceAll('&', padre) : `${padre} ${selector}`,
    );
  });
}

export function clases(selector) {
  return [...selector.matchAll(CLASE)].map((coincidencia) => coincidencia[1]);
}

/** Nombres de los bloques que aparecen en el selector: `.c-boton__icono` da `boton`. */
export function bloques(selector) {
  return clases(selector)
    .filter((clase) => clase.startsWith('c-'))
    .map((clase) => clase.slice(2).split('__')[0].split('--')[0]);
}

/** Si el selector depende de un modificador de un bloque. Los layouts `l-` y los globales `g--` no cuentan. */
export function tieneModificador(selector) {
  return clases(selector).some(
    (clase) => !clase.startsWith('l-') && !clase.startsWith('g--') && clase.includes('--'),
  );
}

export function tieneEstadoNavegador(selector) {
  return (
    ESTADO_NAVEGADOR.test(selector) && (bloques(selector).length > 0 || selector.includes(':host'))
  );
}

/** Crea una regla de stylelint. `revisar(raiz, informar, opcion)` llama a `informar(nodo, mensaje, extra)`. */
export function crearRegla(nombre, mensajes, revisar) {
  const ruleName = `mlt/${nombre}`;
  const messages = stylelint.utils.ruleMessages(ruleName, mensajes);
  const rule = (opcion) => (raiz, result) => {
    if (!opcion) {
      return;
    }
    const informar = (node, mensaje, args = [], extra = {}) =>
      stylelint.utils.report({
        ruleName,
        result,
        node,
        message: messages[mensaje](...args),
        ...extra,
      });
    revisar(raiz, informar, opcion);
  };
  rule.ruleName = ruleName;
  rule.messages = messages;
  return stylelint.createPlugin(ruleName, rule);
}

/** Posición, dentro del texto del nodo, de un índice del valor de una declaración o de los parámetros de una @regla. */
export function posicion(nodo, indice) {
  const inicio =
    nodo.type === 'decl'
      ? nodo.prop.length + (nodo.raws.between ?? ':').length
      : 1 + nodo.name.length + (nodo.raws.afterName ?? ' ').length;
  return { index: inicio + indice, endIndex: inicio + indice + 1 };
}
