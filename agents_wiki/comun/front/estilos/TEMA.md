---
description: "Cómo se escribe el SASS/CSS de cualquier aplicación: dónde va cada estilo, las carpetas de src/styles, styles.scss, el reset, qué vigila stylelint y cómo se monta en una aplicación nueva"
---

# Estilos

## Índice

| Fichero | Qué contiene |
|---|---|
| [bem.md](bem.md) | Cómo se nombran las clases CSS con BEM: prefijos c-, l- y g--, cuántas lleva una etiqueta, cómo se escribe un bloque en SASS y los errores de nombre que hay que evitar |
| [tokens-de-sistema.md](tokens-de-sistema.md) | Los tokens --mlt-sys-* que hay, con su forma y su rango, los tres tipos de color, cómo se generan desde los mapas de SASS y cómo se añade un valor o cambia el color principal de una aplicación |
| [tokens-de-diseno.md](tokens-de-diseno.md) | Cómo se escriben las variables de un componente (tokens de diseño y estado privado), sus modificadores, hover, pulsado, foco y desactivado, cómo queda en Angular y cómo se personaliza desde fuera, con el botón de ejemplo |
| [material.md](material.md) | Cómo recibe Angular Material nuestros tokens: la tabla de --mlt-sys-* a --mat-sys-*, los overrides de cada componente, dónde va cada uno, los avisos y lo que está prohibido |
| [layouts.md](layouts.md) | Qué puede hacer un layout, los que hay (l-flex y l-columns) con sus modificadores y cuándo es una clase de s05_layouts o un componente de shared/ui/layout |
| [globales.md](globales.md) | Qué es una clase global g--, cuándo se usa en vez de style las familias que hay en s06_global con su fichero y cómo se añaden las horizontales, verticales y responsivas |
| [stylelint.md](stylelint.md) | Qué vigila stylelint de este tema y con qué regla, lo que no detecta y hay que mirar a mano, cómo se lanza suelto, quién arregla sus errores, cómo se añade una regla con su test y dónde van las excepciones |
| [ADR.md](ADR.md) | Por qué el CSS de un componente va en su componente de Angular, el reset en una capa CSS y la arquitectura de estilos la vigila stylelint, con las mismas reglas en todas las aplicaciones |
| [examples/](examples/src/styles.scss) | El código para copiar: `styles.scss`, las seis carpetas de `src/styles` y el componente botón con sus tests |

Qué valor o qué aspecto se usa y cuándo está en el tema [Diseño gráfico](../diseno-grafico/TEMA.md); aquí, cómo se escribe.

## Dónde va cada estilo

**El CSS de un componente, con sus clases y sus variables, va en el `.scss` de su componente de Angular** ([ADR-01](ADR.md#adr-01--el-css-de-un-componente-va-en-su-componente-de-angular)), nunca en línea (`styles`), aunque sea una sola regla. En `src/styles` va lo que es de toda la aplicación: tokens, variables de SASS, globales y layouts.

| Qué se quiere escribir | Dónde va |
|---|---|
| El aspecto de un componente propio | El `.scss` del componente |
| El aspecto de un componente de Material | `s02_vendor/material/` ([material.md](material.md)) |
| Un valor de diseño: color, medida, sombra... | Los mapas de `s01_utilities` ([tokens de sistema](tokens-de-sistema.md)) |
| Cómo se colocan unas cosas respecto a otras | Un [layout](layouts.md) |
| Un ajuste suelto en una plantilla | Una clase [global](globales.md) |

Quien usa un componente propio, como el botón, lo pone en sus `imports`. Si se olvida, Angular no avisa: lo detecta [boton-importado.spec.ts](examples/src/app/shared/ui/componentes/boton/boton-importado.spec.ts).

## Las carpetas de `src/styles`

El número fija el orden y la `s` hace falta porque SASS no admite un nombre que empiece por número. Las seis existen siempre, aunque alguna solo tenga su `_index.scss` vacío.

| Carpeta | Qué lleva | Cómo se llaman sus ficheros |
|---|---|---|
| `s01_utilities/` | Variables, funciones y mixins de SASS. No genera CSS | `_variables.scss`. `_functions.scss` y `_mixins.scss` se crean cuando haya algo que poner en ellos |
| `s02_vendor/` | CSS y configuración de librerías de terceros, cada una en su subcarpeta. `material/` decide el aspecto de sus componentes | `material/_sistema.scss` (el mapa de tokens de sistema) y `material/_<componente>.scss` |
| `s03_base/` | Los tokens de sistema, el reset y la letra del `body` | `_system-tokens.scss`, `_reset.scss`, `_typography.scss` |
| `s04_components/` | Solo bloques `c-` que **no** tienen componente de Angular. Puede estar vacía | `_c-<bloque>.scss` |
| `s05_layouts/` | Los layouts que son solo clases | `_l-*.scss` |
| `s06_global/` | Las clases globales, por familias | `_g-*.scss` |

## Excepciones

Estas reglas las comprueba [stylelint](stylelint.md). **No se usa `stylelint-disable`.** Una excepción se escribe en su configuración, con su motivo.

## `styles.scss`

[styles.scss](examples/src/styles.scss) carga las carpetas en este orden, que es el del CSS final, y aplica el tema de Material:

```scss
@use '@angular/material' as mat;
@use 'styles/s01_utilities' as u;
@use 'styles/s02_vendor' as vendor;
@use 'styles/s03_base';
@use 'styles/s04_components';
@use 'styles/s05_layouts';
@use 'styles/s06_global';
html {
  color-scheme: light;
  @include mat.theme(...);
  @include mat.theme-overrides(vendor.$sistema-material);
}
```

El tema va aquí, y no en una carpeta, porque junta dos de ellas: la familia de letra de `s01_utilities` y el mapa `$sistema-material` de `s02_vendor`. `mat.theme-overrides` va justo después de `mat.theme` para que sus valores ganen. SASS exige que todos los `@use` estén antes de cualquier regla.

## `_index.scss` y `@use`

Cada carpeta tiene un `_index.scss` con un `@forward` por fichero, y `@use` de la carpeta lo carga solo. **Un fichero que no esté en el `_index.scss` no llega a la aplicación.**

```scss
// s05_layouts/_index.scss
@forward 'l-columns';
@forward 'l-flex';
```

Los tokens `--mlt-sys-*` son variables CSS y un componente los usa sin importar nada. Solo si necesita una **variable de SASS**, una función o un mixin importa `s01_utilities`, con la ruta desde su carpeta:

```scss
// src/app/shared/ui/componentes/boton/boton.scss
@use '../../../../../styles/s01_utilities' as u;
```

## El reset

[_reset.scss](examples/src/styles/s03_base/_reset.scss) es un reset completo dentro de `@layer reset` ([ADR-02](ADR.md#adr-02--el-reset-va-en-layer-reset)): cualquier estilo que no esté en una capa, también el de Material, le gana. Un componente no tiene que deshacerlo y nada más va en esa capa.

## Montarlo en una aplicación nueva

Sobre un proyecto ya [creado con Angular Material](../arquitectura.md#crear-el-proyecto):

1. Copiar [examples/src](examples/src/styles.scss) sobre el `src/` del front. Sustituye el `styles.scss` del proyecto y trae `styles/` y el botón.
2. Elegir la gama de `principal` en `$colores-semanticos`, en `s01_utilities/_variables.scss` ([color principal](tokens-de-sistema.md#el-color-principal-de-una-aplicación)).
3. En `src/index.html`, cargar Inter en lugar de Roboto y dejar el enlace de los iconos:

   ```html
   <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display=swap" rel="stylesheet" />
   <link href="https://fonts.googleapis.com/icon?family=Material+Symbols+Outlined" rel="stylesheet" />
   ```

4. En `angular.json`, poner el límite `anyComponentStyle` en `8kB` de aviso y `12kB` de error: el CSS del botón no cabe en el que trae el proyecto.
5. Instalar los tipos de Node con `pnpm add -D @types/node` y añadir `"node"` a `types` en `tsconfig.spec.json`: los usa el test que detecta un botón sin importar.
6. Crear en la raíz del front su `stylelint.config.mjs`. Stylelint no se instala en el front: es [el común](stylelint.md).

   ```js
   /** @type {import('stylelint').Config} */
   export default {
     extends: ['../../comun/front/stylelint/stylelint.config.mjs'],
   };
   ```

7. En `scripts/test-offline-fast.sh`, en la parte de los estilos, añadir la aplicación después de las que ya hay:

   ```bash
   pnpm exec stylelint --config "$raiz/<aplicacion>/front/stylelint.config.mjs" "$raiz/<aplicacion>/front/src/**/*.{scss,css,ts}"
   ```
