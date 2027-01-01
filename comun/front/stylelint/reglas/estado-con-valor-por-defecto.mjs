// Regla 3: toda variable de estado tiene su valor por defecto, declarado después de los tokens de diseño.
import {
  crearRegla,
  ESTADO_PRIVADO,
  LEE_ESTADO_PRIVADO,
  reglaDe,
  selectoresResueltos,
  tieneEstadoNavegador,
  tieneModificador,
} from './comun.mjs';

const esCondicional = (nodo) =>
  selectoresResueltos(reglaDe(nodo)).some(
    (selector) => tieneModificador(selector) || tieneEstadoNavegador(selector),
  );

export const estadoConValorPorDefecto = crearRegla(
  'estado-con-valor-por-defecto',
  {
    falta: (variable) =>
      `Da a «${variable}» su valor por defecto en el bloque (o en el elemento), después de los tokens de diseño y fuera de modificadores y pseudoclases`,
    orden: (token) => `Declara el token de diseño «${token}» antes del estado privado`,
  },
  (raiz, informar) => {
    const conDefecto = new Set();
    const lecturas = new Map(); // variable -> nodo en el que avisar
    const asignaciones = new Map();

    raiz.walk((nodo) => {
      const texto = nodo.type === 'decl' ? nodo.value : nodo.type === 'atrule' ? nodo.params : '';
      for (const [variable] of texto.matchAll(LEE_ESTADO_PRIVADO)) {
        // Se avisa en la primera propiedad que la lee; si no hay ninguna, donde se usa por primera vez.
        const enPropiedad = nodo.type !== 'decl' || !nodo.prop.startsWith('--');
        const anterior = lecturas.get(variable);
        if (!anterior || (enPropiedad && !anterior.enPropiedad)) {
          lecturas.set(variable, { nodo, enPropiedad });
        }
      }
      if (nodo.type === 'decl' && ESTADO_PRIVADO.test(nodo.prop)) {
        if (!esCondicional(nodo)) {
          conDefecto.add(nodo.prop);
        } else if (!asignaciones.has(nodo.prop)) {
          asignaciones.set(nodo.prop, { nodo });
        }
      }
    });

    for (const [variable, { nodo }] of new Map([...asignaciones, ...lecturas])) {
      if (!conDefecto.has(variable)) {
        informar(nodo, 'falta', [variable], { word: variable });
      }
    }

    raiz.walkRules((regla) => {
      let hayEstado = false;
      for (const nodo of regla.nodes) {
        if (nodo.type !== 'decl' || !nodo.prop.startsWith('--') || nodo.prop.startsWith('--mlt-')) {
          continue;
        }
        if (ESTADO_PRIVADO.test(nodo.prop)) {
          hayEstado = true;
        } else if (hayEstado) {
          informar(nodo, 'orden', [nodo.prop]);
        }
      }
    });
  },
);
