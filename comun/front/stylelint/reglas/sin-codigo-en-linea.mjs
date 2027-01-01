// El CSS de un componente va en su .scss y su HTML en su .html: un @Component no lleva `styles` ni `template`, sea
// cual sea su valor.
import ts from 'typescript';

import { crearRegla } from './comun.mjs';

/** Los nombres de la propiedad `buscada` en los `@Component` del fichero. */
function propiedadesDeComponente(fuente, buscada) {
  const encontrados = [];
  const visitar = (nodo) => {
    if (
      ts.isDecorator(nodo) &&
      ts.isCallExpression(nodo.expression) &&
      nodo.expression.expression.getText(fuente) === 'Component'
    ) {
      const [metadatos] = nodo.expression.arguments;
      if (metadatos && ts.isObjectLiteralExpression(metadatos)) {
        encontrados.push(
          ...metadatos.properties
            .map((propiedad) => propiedad.name)
            .filter((nombre) => nombre?.text === buscada),
        );
      }
    }
    ts.forEachChild(nodo, visitar);
  };
  visitar(fuente);
  return encontrados;
}

/** Crea la regla que prohíbe una propiedad de `@Component`. */
const prohibirPropiedad = (regla, propiedad, mensaje) =>
  crearRegla(regla, { rechazado: () => mensaje }, (raiz, informar) => {
    const { css, file } = raiz.source.input;
    if (!file?.endsWith('.ts')) {
      return;
    }
    const fuente = ts.createSourceFile(file, css, ts.ScriptTarget.Latest, true);
    const posicion = (indice) => {
      const { line, character } = fuente.getLineAndCharacterOfPosition(indice);
      return { line: line + 1, column: character + 1 };
    };
    for (const nombre of propiedadesDeComponente(fuente, propiedad)) {
      informar(raiz, 'rechazado', [], {
        start: posicion(nombre.getStart(fuente)),
        end: posicion(nombre.getEnd()),
      });
    }
  });

export const sinEstilosEnLinea = prohibirPropiedad(
  'sin-estilos-en-linea',
  'styles',
  'Un componente no lleva estilos en línea: llévalos a su .scss y enlázalo con styleUrl',
);

export const sinPlantillaEnLinea = prohibirPropiedad(
  'sin-plantilla-en-linea',
  'template',
  'Un componente no lleva HTML en línea: llévalo a su .html (también un <ng-content /> solo) y enlázalo con templateUrl. Si la plantilla está vacía, haz una @Directive, sin template ni changeDetection',
);
