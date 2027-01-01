// Tests de las reglas propias y de la configuración: `node --test "reglas/**/*.test.mjs"`.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import stylelint from 'stylelint';

// Como la usa una aplicación: desde su carpeta, que está fuera de esta, y extendiendo la común.
const raiz = fileURLToPath(new URL('../../../../aplicacion/front/', import.meta.url));
const configuracion = {
  extends: [fileURLToPath(new URL('../stylelint.config.mjs', import.meta.url))],
};

/** Pasa la configuración de la aplicación y devuelve los avisos de una regla (o todos). */
async function avisos(code, regla, fichero = 'src/app/x/x.scss') {
  const { results } = await stylelint.lint({
    code,
    codeFilename: `${raiz}${fichero}`,
    config: configuracion,
    configBasedir: raiz,
  });
  assert.deepEqual(results[0].invalidOptionWarnings, []);
  return results[0].warnings.filter((aviso) => !regla || aviso.rule === regla);
}

const lineas = async (...argumentos) =>
  (await avisos(...argumentos)).map((aviso) => aviso.line).sort((a, b) => a - b);

describe('mlt/modificador-solo-estado', () => {
  const regla = 'mlt/modificador-solo-estado';

  it('detecta una propiedad, un token o un @include en un modificador', async () => {
    const malo = `.c-a {
  &__b {
    &--x { color: inherit; }
    &--y { --a-color: inherit; }
    &--z { @include mat.list-overrides((a: var(--a-privateState-a))); }
  }
}`;
    assert.deepEqual(await lineas(malo, regla), [3, 4, 5]);
  });

  it('admite cambiar el estado, los layouts y redefinir los tokens de otro bloque', async () => {
    const bueno = `.c-a { &--x { --a-privateState-color: var(--a-color-x); } }
.l-flex { &--gap-2 { gap: var(--mlt-sys-margin-2); } }
.c-aviso .c-boton { --boton-color-normal: var(--mlt-sys-color-aviso-5); }`;
    assert.deepEqual(await avisos(bueno, regla), []);
  });
});

describe('mlt/pseudoclase-solo-estado', () => {
  const regla = 'mlt/pseudoclase-solo-estado';

  it('detecta propiedades en las pseudoclases de estado', async () => {
    const malo = `.c-a {
  &:hover { color: inherit; }
  &--x:focus-visible { outline: none; }
  &:disabled .c-a__b { cursor: default; }
}`;
    assert.deepEqual(await lineas(malo, regla), [2, 3, 4]);
  });

  it('admite cambiar el estado y los pseudoelementos', async () => {
    const bueno = `.c-a {
  &:active { --a-privateState-color: var(--a-color-activo); }
  &::before { content: none; }
  &:last-child { margin: 0; }
}`;
    assert.deepEqual(await avisos(bueno, regla), []);
  });
});

describe('mlt/estado-con-valor-por-defecto', () => {
  const regla = 'mlt/estado-con-valor-por-defecto';

  it('detecta un estado sin valor por defecto, en la línea en que se lee', async () => {
    const malo = `.c-a {
  color: var(--a-privateState-color);
  &--x { --a-privateState-color: var(--a-color); }
}`;
    assert.deepEqual(await lineas(malo, regla), [2]);
  });

  it('detecta un token declarado después del estado', async () => {
    const malo = `.c-a {
  --a-privateState-color: var(--a-color);
  --a-color: inherit;
}`;
    assert.deepEqual(await lineas(malo, regla), [3]);
  });

  it('admite el valor por defecto en el bloque o en el elemento', async () => {
    const bueno = `.c-a {
  --a-privateState-color: var(--a-color);
  &__b {
    --a-privateState-cursor: default;
    color: var(--a-privateState-color);
    cursor: var(--a-privateState-cursor);
    &--x { --a-privateState-cursor: pointer; }
  }
}`;
    assert.deepEqual(await avisos(bueno, regla), []);
  });
});

describe('mlt/token-sistema-solo-en-token-diseno', () => {
  const regla = 'mlt/token-sistema-solo-en-token-diseno';

  it('detecta un token de sistema en una propiedad, en el estado o en un token de otro bloque', async () => {
    const malo = `.c-a {
  gap: var(--mlt-sys-margin-2);
  --a-privateState-color: var(--mlt-sys-color-texto);
  --otro-color: var(--mlt-sys-color-texto);
}`;
    assert.deepEqual(await lineas(malo, regla), [2, 3, 4]);
  });

  it('avisa en la línea del token cuando el valor ocupa varias', async () => {
    assert.deepEqual(
      await lineas('.c-a {\n  transition:\n    color var(--mlt-sys-duration-1);\n}', regla),
      [3],
    );
  });

  it('admite dar valor a un token de diseño, también en :host y desde fuera', async () => {
    const bueno = `:host { --pagina-gap: var(--mlt-sys-margin-5); gap: var(--pagina-gap); }
.c-a { &__b { --a-gap: var(--mlt-sys-margin-2); } }
.c-aviso .c-boton { --boton-color-normal: var(--mlt-sys-color-aviso-5); }`;
    assert.deepEqual(await avisos(bueno, regla), []);
  });
});

describe('mlt/sin-estilos-en-linea', () => {
  const regla = 'mlt/sin-estilos-en-linea';
  const fichero = 'src/app/x/x.ts';

  it('detecta los estilos de un @Component, se escriban como se escriban', async () => {
    for (const valor of [
      "':host { display: block; }'",
      "`\n    // it's {\n  `",
      "['.c-a { margin: 0; }']",
      'ESTILOS',
      "''",
    ]) {
      const malo = `@Component({\n  selector: 'mlt-x',\n  styles: ${valor},\n})\nexport class X {}`;
      assert.deepEqual(await lineas(malo, null, fichero), [3], valor);
    }
  });

  it('admite styleUrl y un `styles` que no es de un @Component', async () => {
    const bueno = `const a = { styles: [] };
// styles: 'x'
@Component({ selector: 'mlt-x', styleUrl: './x.scss' })
export class X { styles = ''; }`;
    assert.deepEqual(await avisos(bueno, null, fichero), []);
  });
});

describe('mlt/sin-plantilla-en-linea', () => {
  const regla = 'mlt/sin-plantilla-en-linea';
  const conPlantilla = (valor) =>
    `@Component({\n  selector: 'mlt-x',\n  template: ${valor},\n})\nexport class X {}`;

  it('detecta el HTML de un @Component, también si es corto o está vacío', async () => {
    for (const valor of ["'<ng-content />'", '`\n    <p>{{ a() }}</p>\n  `', 'PLANTILLA', "''"]) {
      const encontrados = await avisos(conPlantilla(valor), null, 'src/app/x/x.ts');
      assert.deepEqual(
        encontrados.map((aviso) => [aviso.rule, aviso.line]),
        [[regla, 3]],
        valor,
      );
    }
  });

  it('admite templateUrl, una @Directive y el componente de prueba de un test', async () => {
    const bueno = `@Component({ selector: 'mlt-x', templateUrl: './x.html' })
export class X { template = ''; }
@Directive({ selector: 'mlt-y' })
export class Y {}`;
    assert.deepEqual(await avisos(bueno, null, 'src/app/x/x.ts'), []);
    assert.deepEqual(await avisos(conPlantilla("'<mlt-x />'"), null, 'src/app/x/x.spec.ts'), []);
  });
});

describe('mlt/sin-valores-a-mano', () => {
  const regla = 'mlt/sin-valores-a-mano';

  it('detecta medidas, colores y duraciones', async () => {
    const malo = `$x: 10px;
.c-a {
  padding: 10px;
  color: #333;
  border: 1px solid red;
  transition: color 150ms;
  width: calc(100% - 4px);
  width: 1px;
  z-index: 2;
  width: 100vh;
}
@media (min-width: 600px) { .c-a { margin: 0; } }`;
    assert.deepEqual(await lineas(malo, regla), [1, 3, 4, 5, 5, 6, 7, 8, 9, 10, 12]);
  });

  it('detecta los valores de un override y pide 100% en una opacidad', async () => {
    const malo = `html {
  @include mat.list-overrides(
    (
      a-shape: 4px,
      a-opacity: 1,
    )
  );
}`;
    const encontrados = await avisos(malo, regla, 'src/styles/s02_vendor/material/_x.scss');
    assert.deepEqual(
      encontrados.map((aviso) => aviso.line),
      [4, 5],
    );
    assert.match(encontrados[1].text, /100%/);
  });

  it('admite lo que no se elige', async () => {
    const bueno = `.c-a {
  margin: 0 auto;
  width: 100%;
  height: 100vh;
  flex: 1;
  z-index: 1;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-column: span 2;
  outline-offset: calc(-1 * var(--a-width));
  background: transparent;
  &__oculto {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
}`;
    assert.deepEqual(await avisos(bueno, regla), []);
  });

  it('no se aplica donde se definen las escalas', async () => {
    assert.deepEqual(
      await avisos('$a: 4px;', regla, 'src/styles/s01_utilities/_variables.scss'),
      [],
    );
  });
});

describe('mlt/override-material-solo-con-estado', () => {
  const regla = 'mlt/override-material-solo-con-estado';

  it('detecta las entradas que no leen el estado', async () => {
    const malo = `.c-a {
  @include mat.list-overrides(
    (
      a-color: var(--a-privateState-color),
      b-color: var(--a-color),
    )
  );
}`;
    assert.deepEqual(await lineas(malo, regla), [5]);
  });

  it('admite el override que depende del estado y cualquiera en s02_vendor', async () => {
    const bueno =
      '.c-a { @include mat.list-overrides((a: var(--a-privateState-a), b: var(--a-privateState-b))); }';
    assert.deepEqual(await avisos(bueno, regla), []);
    const tema = 'html { @include mat.card-overrides((a: var(--mlt-sys-shadow-2))); }';
    assert.deepEqual(await avisos(tema, regla, 'src/styles/s02_vendor/material/_card.scss'), []);
  });
});

describe('mlt/bem-elementos-agrupados', () => {
  const regla = 'mlt/bem-elementos-agrupados';

  it('detecta dos elementos que comparten estilos', async () => {
    assert.deepEqual(await lineas('.c-a {\n  &__b,\n  &__c { border: 0; }\n}', regla), [2]);
  });

  it('admite agrupar modificadores de un mismo elemento', async () => {
    assert.deepEqual(
      await avisos('.c-a { &--b:hover, &--c:hover { --a-privateState-x: none; } }', regla),
      [],
    );
  });
});

describe('mlt/modificador-nombra-propiedad', () => {
  const regla = 'mlt/modificador-nombra-propiedad';

  it('detecta un modificador que no se llama como su propiedad y su valor', async () => {
    const malo = '.l-flex {\n  &--columna { flex-direction: column; }\n}';
    assert.deepEqual(await lineas(malo, regla), [2]);
  });

  it('admite los nombres por propiedad y valor, y otros layouts', async () => {
    const bueno = `.l-flex {
  &--direction-column { flex-direction: column; align-items: stretch; }
  &--gap-2 { gap: var(--mlt-sys-margin-2); }
  &__area--margin-right-auto { margin-right: auto; }
}
.l-columns { &--2 { grid-template-columns: 1fr 1fr; } }`;
    assert.deepEqual(await avisos(bueno, regla), []);
  });
});

describe('configuración', () => {
  it('un stylelint-disable es un error y no calla nada', async () => {
    for (const malo of [
      '/* stylelint-disable */\n.c-a { gap: 3px; }',
      '.c-a { gap: 3px; } // stylelint-disable-line',
    ]) {
      const reglas = (await avisos(malo)).map((aviso) => aviso.rule).sort();
      assert.deepEqual(reglas, ['comment-word-disallowed-list', 'mlt/sin-valores-a-mano']);
    }
  });

  it('detecta las etiquetas y clases de Material, y admite una clase propia', async () => {
    const regla = 'selector-disallowed-list';
    const malo = '.c-a {\n  mat-icon { margin: 0; }\n  .mat-mdc-button { margin: 0; }\n}';
    assert.deepEqual(await lineas(malo, regla), [2, 3]);
    assert.deepEqual(await avisos('.c-a { &__format-icono { margin: 0; } }', regla), []);
  });

  it('pide un token en colores y letras', async () => {
    const regla = 'scale-unlimited/declaration-strict-value';
    assert.deepEqual(
      await lineas('.c-a {\n  font-family: monospace;\n  color: navy;\n}', regla),
      [2, 3],
    );
    assert.deepEqual(
      await avisos('.c-a { font-family: var(--a-font); color: inherit; }', regla),
      [],
    );
  });

  it('comprueba los nombres BEM', async () => {
    const regla = 'selector-class-pattern';
    assert.equal((await avisos('.miClase { margin: 0; }', regla)).length, 1);
    assert.deepEqual(await avisos('.c-a-b { &__c--d { margin: 0; } }', regla), []);
  });

  it('un layout solo coloca', async () => {
    const regla = 'property-disallowed-list';
    const fichero = 'src/styles/s05_layouts/_l-x.scss';
    assert.deepEqual(await lineas('.l-x {\n  color: inherit;\n}', regla, fichero), [2]);
    assert.deepEqual(await avisos('.l-x { display: flex; }', regla, fichero), []);
  });
});
