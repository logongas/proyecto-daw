// Reglas 1 y 2: un modificador y una pseudoclase de estado solo cambian el estado privado del bloque.
import {
  crearRegla,
  ESTADO_PRIVADO,
  reglaDe,
  selectoresResueltos,
  tieneEstadoNavegador,
  tieneModificador,
} from './comun.mjs';

function revisarContexto(esDelContexto) {
  return (raiz, informar) => {
    raiz.walk((nodo) => {
      const esDeclaracion =
        nodo.type === 'decl' && !nodo.prop.startsWith('$') && !ESTADO_PRIVADO.test(nodo.prop);
      const esInclusion =
        nodo.type === 'atrule' && (nodo.name === 'include' || nodo.name === 'extend');
      if (!esDeclaracion && !esInclusion) {
        return;
      }
      if (selectoresResueltos(reglaDe(nodo)).some(esDelContexto)) {
        const que = esDeclaracion ? `«${nodo.prop}»` : `«@${nodo.name}»`;
        informar(nodo, 'rechazado', [que]);
      }
    });
  };
}

export const modificadorSoloEstado = crearRegla(
  'modificador-solo-estado',
  {
    rechazado: (que) =>
      `Un modificador solo cambia el estado: saca ${que} al bloque o al elemento, que lea una variable --<bloque>-privateState-* con su valor por defecto, y cambia aquí solo esa variable`,
  },
  revisarContexto((selector) => tieneModificador(selector) && !tieneEstadoNavegador(selector)),
);

export const pseudoclaseSoloEstado = crearRegla(
  'pseudoclase-solo-estado',
  {
    rechazado: (que) =>
      `Una pseudoclase de estado solo cambia el estado: saca ${que} al bloque o al elemento, que lea una variable --<bloque>-privateState-* con su valor por defecto, y cambia aquí solo esa variable`,
  },
  revisarContexto(tieneEstadoNavegador),
);
