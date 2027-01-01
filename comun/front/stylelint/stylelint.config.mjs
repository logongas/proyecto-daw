// La arquitectura de estilos de agents_wiki/comun/front/estilos/.
// No se usa `stylelint-disable`: una excepción se escribe aquí, en `overrides`, con su motivo.
import sintaxisTs from './reglas/sintaxis-ts.mjs';

const CLASE_BEM = [
  // c-bloque__elemento--modificador y l-bloque__elemento--modificador (`privateState` y similares llevan mayúsculas).
  '(c|l)-[a-z0-9]+(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-zA-Z0-9]+(-[a-zA-Z0-9]+)*)?',
  // g--propiedad-valor, con su sufijo si es responsiva.
  'g--[a-z0-9-]+(\\\\?@(tablet|desktop|fulldesktop))?',
].join('|');

/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-recommended-scss'],
  plugins: ['stylelint-declaration-strict-value', './reglas/index.mjs'],
  // Los comentarios stylelint-disable no hacen nada, y además son un error (comment-word-disallowed-list).
  ignoreDisables: true,
  rules: {
    'comment-word-disallowed-list': [
      ['/stylelint-(disable|enable)/'],
      {
        message:
          'No se usa stylelint-disable: una excepción va en stylelint.config.mjs, con su motivo',
      },
    ],
    'selector-class-pattern': [
      `^(${CLASE_BEM})$`,
      {
        resolveNestedSelectors: true,
        message: (selector) =>
          `«${selector}» no sigue BEM: c-bloque__elemento--modificador, l-bloque o g--propiedad-valor`,
      },
    ],
    'selector-disallowed-list': [
      ['/(^|[\\s>+~(,])mat-[a-z]/', '/\\.(mat-)?mdc-/'],
      {
        splitList: true,
        message: (selector) =>
          `«${selector}» estila Material: usa un mat.<componente>-overrides en s02_vendor/material/, un layout para separar, o una clase BEM propia`,
      },
    ],
    'scale-unlimited/declaration-strict-value': [
      ['/^(?!--|\\$).*color$/', 'fill', 'stroke', 'font', 'font-family', 'font-weight'],
      {
        // Las palabras clave que no eligen ningún valor. Los números los vigila mlt/sin-valores-a-mano.
        ignoreValues: ['inherit', 'transparent', 'currentColor', 'none', '/^-?\\.?\\d/'],
        disableFix: true,
        message: 'Usa un token en «${property}» en lugar de «${value}»',
      },
    ],
    'mlt/bem-elementos-agrupados': true,
    'mlt/estado-con-valor-por-defecto': true,
    // Solo l-flex nombra sus modificadores así: los de l-columns son el número de columnas.
    'mlt/modificador-nombra-propiedad': ['l-flex'],
    'mlt/modificador-solo-estado': true,
    'mlt/override-material-solo-con-estado': true,
    'mlt/pseudoclase-solo-estado': true,
    'mlt/sin-estilos-en-linea': true,
    'mlt/sin-plantilla-en-linea': true,
    'mlt/sin-valores-a-mano': true,
    'mlt/token-sistema-solo-en-token-diseno': true,
  },
  overrides: [
    {
      // Toda carpeta de src/styles tiene su _index.scss, aunque esté vacío porque aún no hay nada que cargar.
      files: ['**/styles/**/_index.scss'],
      rules: { 'no-empty-source': null },
    },
    {
      // De un .ts solo se mira que sus componentes no tengan ni estilos ni HTML en línea.
      files: ['**/*.ts'],
      customSyntax: sintaxisTs,
      rules: { 'no-empty-source': null },
    },
    {
      // El componente de prueba que declara un test es parte del test: se lee junto a lo que comprueba.
      files: ['**/*.spec.ts'],
      rules: { 'mlt/sin-plantilla-en-linea': null },
    },
    {
      // Aquí se definen los valores de las escalas: es el único sitio donde se escriben a mano.
      // letter-spacing y duration tienen un solo valor y se definen en _system-tokens.scss.
      files: ['**/s01_utilities/_variables.scss', '**/s03_base/_system-tokens.scss'],
      rules: { 'mlt/sin-valores-a-mano': null },
    },
    {
      // No son bloques con tokens de diseño: los overrides de Material, la base, los layouts y los globales
      // leen los --mlt-sys-* directamente.
      files: ['**/s02_vendor/**', '**/s03_base/**', '**/s05_layouts/**', '**/s06_global/**'],
      rules: { 'mlt/token-sistema-solo-en-token-diseno': null },
    },
    {
      // Es el sitio de los overrides de Material, dependan o no de un estado.
      files: ['**/s02_vendor/**'],
      rules: { 'mlt/override-material-solo-con-estado': null },
    },
    {
      // Un layout solo coloca.
      files: ['**/s05_layouts/**'],
      rules: {
        'property-disallowed-list': [
          [
            '/color$/',
            '/^background/',
            '/^font/',
            '/^border/',
            '/^outline/',
            '/shadow$/',
            'line-height',
          ],
          { message: (prop) => `Un layout solo coloca: lleva «${prop}» al componente` },
        ],
      },
    },
  ],
};
