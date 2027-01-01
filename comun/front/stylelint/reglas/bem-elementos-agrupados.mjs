// BEM, «Dos elementos que son el mismo»: si comparten estilos son un solo elemento con modificadores.
import { clases, crearRegla, selectoresResueltos } from './comun.mjs';

export const bemElementosAgrupados = crearRegla(
  'bem-elementos-agrupados',
  {
    rechazado: (elementos) =>
      `${elementos} comparten estilos: haz un solo elemento con modificadores que cambien el estado solo para lo distinto`,
  },
  (raiz, informar) => {
    raiz.walkRules((regla) => {
      if (regla.selectors.length < 2) {
        return;
      }
      const porBloque = new Map();
      for (const selector of selectoresResueltos(regla)) {
        const elemento = clases(selector).at(-1)?.split('--')[0];
        if (elemento?.startsWith('c-') && elemento.includes('__')) {
          const bloque = elemento.split('__')[0];
          porBloque.set(bloque, (porBloque.get(bloque) ?? new Set()).add(elemento));
        }
      }
      for (const elementos of porBloque.values()) {
        if (elementos.size > 1) {
          informar(regla, 'rechazado', [[...elementos].map((e) => `«${e}»`).join(' y ')]);
        }
      }
    });
  },
);
