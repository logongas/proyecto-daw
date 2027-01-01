// Un .ts no tiene CSS que revisar: se da a stylelint vacío, con su texto original en `source.input`, que es lo que
// leen mlt/sin-estilos-en-linea y mlt/sin-plantilla-en-linea.
import postcss from 'postcss';

export default {
  parse(codigo, opciones) {
    const raiz = postcss.root();
    raiz.source = {
      input: new postcss.Input(codigo, opciones),
      start: { offset: 0, line: 1, column: 1 },
    };
    return raiz;
  },
  stringify(raiz, escribir) {
    escribir(raiz.source.input.css, raiz);
  },
};
