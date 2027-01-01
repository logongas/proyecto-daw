// Regla 7: fuera de s02_vendor, un override de Material solo se admite si el valor depende del estado del bloque.
import valueParser from 'postcss-value-parser';

import { crearRegla, ESTADO_PRIVADO, posicion } from './comun.mjs';

export const overrideMaterialSoloConEstado = crearRegla(
  'override-material-solo-con-estado',
  {
    rechazado: (token) =>
      `«${token}» no depende del estado: pon este override de Material en s02_vendor/material/ o, si cambia con el estado del componente, haz que lea una variable --<bloque>-privateState-*`,
  },
  (raiz, informar) => {
    raiz.walkAtRules('include', (nodo) => {
      if (!/^mat\.[\w-]+-overrides\s*\(/.test(nodo.params)) {
        return;
      }
      const mapa = valueParser(nodo.params).nodes[0]?.nodes.find(
        (n) => n.type === 'function' && n.value === '',
      );
      let entrada = [];
      for (const parte of [...(mapa?.nodes ?? []), { type: 'div', value: ',' }]) {
        if (parte.type !== 'div' || parte.value !== ',') {
          if (parte.type !== 'space' && parte.type !== 'comment') {
            entrada.push(parte);
          }
          continue;
        }
        const [clave, , ...valor] = entrada;
        entrada = [];
        if (!clave) {
          continue;
        }
        const leeEstado =
          valor.length === 1 &&
          valor[0].value === 'var' &&
          ESTADO_PRIVADO.test(valor[0].nodes[0]?.value ?? '');
        if (!leeEstado) {
          informar(nodo, 'rechazado', [clave.value], posicion(nodo, clave.sourceIndex));
        }
      }
    });
  },
);
