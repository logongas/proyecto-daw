// Regla 6: en los bloques que se indiquen, cada modificador se llama como una propiedad que cambia y su valor.
import { clases, crearRegla, selectoresResueltos } from './comun.mjs';

/** `gap: var(--mlt-sys-margin-2)` se llama `gap-2`; `flex-direction: column`, `direction-column`. */
function nombresDe({ prop, value }) {
  const valor = value.replace(/^var\(--mlt-sys-[\w-]+-(\d+)\)$/, '$1');
  return [`${prop}-${valor}`, `${prop.replace(/^flex-/, '')}-${valor}`];
}

export const modificadorNombraPropiedad = crearRegla(
  'modificador-nombra-propiedad',
  {
    rechazado: (clase) =>
      `Llama a «${clase}» como la propiedad que cambia y su valor, por ejemplo --justify-content-flex-end`,
  },
  (raiz, informar, nombresDeBloques) => {
    const afectados = [nombresDeBloques].flat();
    raiz.walkRules((regla) => {
      for (const selector of selectoresResueltos(regla)) {
        const clase = clases(selector).at(-1) ?? '';
        const [base, modificador] = clase.split('--');
        if (!modificador || !afectados.includes(base.split('__')[0])) {
          continue;
        }
        const nombres = regla.nodes.filter((n) => n.type === 'decl').flatMap(nombresDe);
        if (!nombres.includes(modificador)) {
          informar(regla, 'rechazado', [clase]);
        }
      }
    });
  },
);
