---
description: "Cómo recibe Angular Material nuestros tokens: la tabla de --mlt-sys-* a --mat-sys-*, los overrides de cada componente, dónde va cada uno, los avisos y lo que está prohibido"
---

# Material

Angular Material no usa nuestros tokens: tiene los suyos, `--mat-*`. Se les da como valor un `--mlt-sys-*`, así que Material y los componentes propios salen con los mismos colores, letra, esquinas y sombras.

## Equivalencias

| | En nuestro sistema | En Material |
|---|---|---|
| Token de sistema | `--mlt-sys-*` ([tokens de sistema](tokens-de-sistema.md)) | `--mat-sys-*` |
| Token de diseño | `--<bloque>-<propiedad>` ([tokens de diseño](tokens-de-diseno.md)) | `--mat-<componente>-<token>`; si no se cambia, vale un `--mat-sys-*` o un valor fijo de Material |
| Cambiar uno | Redefinir el token de diseño del bloque | `mat.<componente>-overrides` |
| Cambiar todo | Los mapas de [_variables.scss](examples/src/styles/s01_utilities/_variables.scss) | El mapa `$sistema-material` de [_sistema.scss](examples/src/styles/s02_vendor/material/_sistema.scss) |

## Tokens de sistema de Material

[_sistema.scss](examples/src/styles/s02_vendor/material/_sistema.scss) solo tiene el mapa. Lo aplica [styles.scss](examples/src/styles.scss) con `mat.theme-overrides(vendor.$sistema-material)`, después de `mat.theme`. Para cambiar un color, una letra o una sombra de todo Material se toca ese mapa, y solo si no basta con cambiar el valor de nuestro token.

### Colores

| `--mlt-sys-color-…` | `--mat-sys-…` |
|---|---|
| `principal-5` | `primary`, `surface-tint` |
| `principal-blanco-6` | `primary-container`, `secondary-container` |
| `principal-2` | `on-primary-container`, `on-secondary-container` |
| `principal-9` | `inverse-primary` |
| `alternativo-5`, `-9`, `-2` | `tertiary`, `tertiary-container`, `on-tertiary-container` |
| `error-5`, `-9`, `-2` | `error`, `error-container`, `on-error-container` |
| `texto` | `on-background`, `on-surface` |
| `texto-secundario` | `secondary`, `on-surface-variant` |
| `texto-inverso` | `on-primary`, `on-secondary`, `on-tertiary`, `on-error` |
| `fondo` | `background`, `surface-container-low` |
| `superficie` | `surface`, `surface-bright`, `surface-container-lowest`, `surface-container`, `surface-container-high` |
| `gris-8` | `surface-variant`, `surface-container-highest`, `surface-dim` |
| `gris-1` y `gris-9` | `inverse-surface` e `inverse-on-surface` |
| `borde-campo` | `outline` |
| `borde` | `outline-variant` |

### Tipos de letra

Cada tipo genera `--mat-sys-<tipo>` (la propiedad `font` entera) y `-font`, `-size`, `-weight`, `-line-height` y `-tracking`. La familia es siempre `--mlt-sys-font-default` y el `-tracking`, `normal`.

| `--mat-sys-…` | `font-size-` | `font-weight-` | `line-height-` | Para qué |
|---|---|---|---|---|
| `display-large` | `9` | `2` | `1` | Portadas |
| `display-medium` | `8` | `2` | `1` | Portadas |
| `display-small`, `headline-large` | `7` | `2` | `1` | |
| `headline-medium` | `6` (24px) | `2` | `1` | Título de página |
| `title-large`, `headline-small` | `5` (20px) | `2` | `2` | Título de diálogo y de la cabecera |
| `title-medium` | `3` | `2` | `3` | |
| `title-small`, `label-large` | `2` | `2` | `3` | Botones y opciones de menú |
| `body-large` | `3` (16px) | `1` | `3` | Texto y campos |
| `body-medium` | `2` (14px) | `1` | `3` | Celdas |
| `body-small` | `1` (12px) | `1` | `3` | Ayuda |
| `label-medium`, `label-small` | `1` | `2` | `3` | |

`mat-dialog-title` lee `headline-small`: por eso vale lo mismo que `title-large`.

### Sombras y esquinas

| `--mlt-sys-…` | `--mat-sys-…` |
|---|---|
| `shadow-1` | `level1` |
| `shadow-3` | `level2` |
| `shadow-4` | `level3`, `level4` |
| `shadow-5` | `level5` |
| `border-radius-1` | `corner-extra-small`, `-small`, `-medium`, `-large`, `-extra-large`; `corner-extra-small-top` solo arriba |
| `border-radius-2` | `corner-full` |

`level0` es `none` y `corner-none`, `0`.

## Un componente de Material

**El aspecto de Material va siempre en `s02_vendor/material/`**, con su override. Lo que es de un solo componente va en su fichero, `s02_vendor/material/_<componente>.scss`, con su `mat.<componente>-overrides` sobre `html` y su `@forward` en el `_index.scss`:

```scss
@use '@angular/material' as mat;
html {
  @include mat.card-overrides(
    (
      elevated-container-color: var(--mlt-sys-color-superficie),
      elevated-container-elevation: var(--mlt-sys-shadow-2),
    )
  );
}
```

Los valores son siempre tokens de sistema, salvo los [que se permiten a mano](tokens-de-sistema.md#ningún-valor-a-mano), como un `0` que anula lo que hace Material. Una opacidad completa se escribe `100%`.

| Fichero | Qué cambia |
|---|---|
| [_card.scss](examples/src/styles/s02_vendor/material/_card.scss) | Fondo blanco y sombra de tarjeta |
| [_table.scss](examples/src/styles/s02_vendor/material/_table.scss) | Cabecera pequeña, secundaria y espaciada; color de la línea entre filas |
| [_sidenav.scss](examples/src/styles/s02_vendor/material/_sidenav.scss) | Menú lateral de 240px, sin esquinas, blanco y con una línea que lo separa del contenido |
| [_list.scss](examples/src/styles/s02_vendor/material/_list.scss) | Opción activa teñida y sin esquinas, hover en el color principal, sin la capa de foco (se queda puesta tras pulsar y pone gris la opción activa; el foco lo marca el anillo del menú), letra de 14px y opción desactivada en gris, sin fondo |
| [_dialog.scss](examples/src/styles/s02_vendor/material/_dialog.scss) | Sombra de diálogo, título de 20px y sin relleno (`headline-padding: 0`) y acciones sin relleno (`actions-padding: 0`) |
| [_form-field.scss](examples/src/styles/s02_vendor/material/_form-field.scss) | Color del borde del campo, en reposo y con el foco |

## Desde un componente

Un componente **no estila etiquetas `mat-*` ni quita rellenos de Material con CSS**: eso es un override en `s02_vendor/material/`. La separación entre las cosas que coloca dentro la pone un [layout](layouts.md). Sus clases BEM pueden ir en una etiqueta de Material, como `c-menu-lateral__opcion`, y siguen las reglas de cualquier elemento.

La única excepción es usar un `mat.<componente>-overrides` en el `.scss` del componente **cuando el valor depende de su estado**, como en el menú lateral. El override va en el elemento y lee el estado, y el modificador [solo cambia ese estado](tokens-de-diseno.md#los-modificadores-solo-cambian-el-estado):

```scss
  &__opcion {
    --menu-lateral-privateState-color: var(--menu-lateral-color-opcion);

    @include mat.list-overrides(
      (
        list-item-label-text-color: var(--menu-lateral-privateState-color),
      )
    );

    &--activa {
      --menu-lateral-privateState-color: var(--menu-lateral-color-activa);
    }
  }
```

## Avisos

- **La paleta de `mat.theme` no se ve**: `mat.theme-overrides` tapa sus colores. Cambiar `mat.$blue-palette` no cambia el color de la aplicación; se cambia la [gama de `principal`](tokens-de-sistema.md#el-color-principal-de-una-aplicación).
- **`mat.theme-overrides` ignora sin avisar un nombre que no existe**: al tocar el mapa, se comprueba en el navegador el valor del `--mat-sys-*`. Los `mat.<componente>-overrides`, en cambio, fallan al compilar.
- **Un token de Material que no está en la documentación** se busca en `node_modules/@angular/material/<componente>/_m3-<componente>.scss`. Allí lleva delante el nombre del componente (`table-header-headline-color`), que en el override se quita.

## Prohibido

- **Estilar `.mdc-*` y `.mat-mdc-*`**: son clases internas de Material y cambian entre versiones. Se usa un override.
- **Estilar etiquetas `mat-*` o quitar rellenos de Material con CSS** desde un componente ([Desde un componente](#desde-un-componente)).
- **Poner valores literales en un override** (`16px`, `#333`): ese componente dejaría de seguir al sistema.
