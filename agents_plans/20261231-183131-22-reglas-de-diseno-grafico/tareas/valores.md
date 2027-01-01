---
description: Valores exactos del sistema de diseño (gamas, escalas, medidas y contrastes) y código ya probado de los tokens, el reset, el tema de Material y el botón.
sources:
  - resource: ../diseno.md
---

# Valores y código del sistema de diseño

Es la referencia de todas las tareas: si una tarea dice «el valor de la escala», está aquí. El código de este anexo se ha compilado y mirado en el navegador en una copia del front del banco (Angular 22 y Angular Material 22.3).

## Gamas

Nueve tonos por gama, del más oscuro (1) al más claro (9). El 5 es la base.

| Gama | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| gris | `#1F2933` | `#38444F` | `#52606D` | `#667380` | `#7B8794` | `#A2AAB5` | `#C5CBD2` | `#DFE3E8` | `#F5F7FA` |
| azul | `#01234A` | `#033161` | `#053F7A` | `#094A8C` | `#0B5CAD` | `#548BCE` | `#87B0E4` | `#B9D3F5` | `#ECF4FE` |
| naranja | `#421300` | `#5D1F00` | `#792C00` | `#963A06` | `#B4490F` | `#D37B56` | `#E8A488` | `#F6CAB8` | `#FEF0EB` |
| rojo | `#4A0206` | `#670C0F` | `#85181A` | `#A42425` | `#C53030` | `#E36E65` | `#F49B93` | `#FEC6BF` | `#FEF0EE` |
| verde | `#012C18` | `#063F24` | `#0E5231` | `#16653F` | `#1F7A4D` | `#60A17A` | `#90C0A2` | `#BDDDC8` | `#EBF7EF` |
| amarillo | `#341F00` | `#492E00` | `#5F3E02` | `#774E01` | `#8F5F00` | `#C98A0A` | `#F0BE4B` | `#FBE3A1` | `#FFF8E3` |

`blanco` tiene un solo tono: `#FFFFFF`. No hay negro.

Los tonos se eligen a mano, no se calculan: primero el 5 (el que vale de fondo de un botón con texto blanco), después el 1 (texto) y el 9 (fondo teñido) y por último los de en medio. Los claros y los oscuros llevan la saturación justa para no quedar grises.

## Colores semánticos

Con nueve tonos, cada uno apunta a una gama: `principal` → azul, `alternativo` → naranja, `peligroso` → rojo, `exito` → verde, `aviso` → amarillo, `informacion` → azul, `error` → rojo.

De un solo tono, por su uso:

| Token `--mlt-sys-color-` | Tono | Para qué |
|---|---|---|
| `texto` | gris-1 | Texto normal y títulos |
| `texto-secundario` | gris-3 | Etiquetas, fechas, ayudas, cabeceras de tabla |
| `texto-deshabilitado` | gris-5 | Solo lo que no se puede usar |
| `texto-inverso` | blanco-1 | Texto sobre un fondo de color |
| `icono` | gris-5 | Icono que acompaña a un texto |
| `fondo` | gris-9 | Fondo de la página y zonas hundidas |
| `superficie` | blanco-1 | Tarjetas, tablas, diálogos, campos y cabecera |
| `fondo-deshabilitado` | gris-8 | Fondo de un botón desactivado |
| `borde` | gris-8 | Línea entre filas |
| `borde-campo` | gris-5 | Borde de un campo |

## Contrastes comprobados

| Texto | Fondo | Contraste |
|---|---|---|
| gris-1 | gris-9 / blanco | 13,7 / 14,8 |
| gris-3 | gris-9 / blanco | 6,0 / 6,5 |
| gris-5 (solo bordes, iconos y desactivado) | gris-9 / blanco | 3,4 / 3,7 |
| blanco | azul-5 / azul-4 | 6,7 / 8,9 |
| blanco | naranja-5, rojo-5, verde-5, amarillo-5 | 5,4 a 5,5 (verde 5,3) |
| tono 2 de una gama | tono 9 de la misma gama | más de 9 en todas |
| tono 5 de una gama | tono 9 de la misma gama | de 4,8 a 6,0 |
| azul-9 | azul-5 | 6,0 |
| azul-8 | azul-5 | 4,4: no llega, solo vale en texto grande |

## Escalas

| Token `--mlt-sys-` | Valores |
|---|---|
| `padding-0` a `10`, `margin-0` a `10` | 0, 4, 8, 12, 16, 24, 32, 48, 64, 96, 128px |
| `font-size-1` a `11` | 12, 14, 16, 18, 20, 24, 30, 36, 48, 60, 72px |
| `font-weight-1`, `2` | 400, 600 |
| `line-height-1` a `3` | 1.2 (de 24px en adelante), 1.4 (18 y 20px), 1.5 (hasta 16px) |
| `letter-spacing-1` | 0.05em |
| `border-radius-1`, `2` | 6px y 9999px (píldora) |
| `width-0` a `10` | 0, 1, 2, 4, 16, 20, 24, 32, 40, 48 y 240px: bordes (1 y 2), franja (4), iconos (16 a 24), círculos (32 a 48) y menú lateral (240) |
| `max-width-1` a `4` | 400, 560, 640 y 960px |
| `shadow-1` a `5` | Botón, tarjeta, menú desplegable, aviso flotante y diálogo |
| `duration-1` | 150ms |

## Qué usa cada texto

| Texto | Tamaño | Peso | Color |
|---|---|---|---|
| Título de página | 24px | 600 | `texto` |
| Título de diálogo y de la cabecera | 20px | 600 | `texto` |
| Título de tarjeta o de sección | 16px | 600 | `texto` |
| Texto de lectura, valor de un campo | 16px | 400 | `texto` |
| Celda de tabla, botón, opción de menú | 14px | 400 (botón, 600) | `texto` |
| Cabecera de tabla | 12px, `letter-spacing-1` | 600 | `texto-secundario` |
| Ayuda y etiqueta de un dato | 12px | 400 | `texto-secundario` |
| Cifra protagonista (saldo) | 30px | 600 | `texto` |

De 36px en adelante, solo portadas.

## Anchos

| Bloque | Ancho máximo |
|---|---|
| Login y confirmación | 400px |
| Diálogo de detalle y formulario | 560px |
| Párrafo de texto | 640px |
| Contenido de una página que no es una tabla | 960px |
| Tabla | Todo el ancho |

En un diálogo, además, `maxWidth: '90vw'`. `MatDialog` admite el token: `width: 'var(--mlt-sys-max-width-2)'`.

## Código

### `src/styles.scss`

La paleta de `mat.theme` no se ve: `mat.theme-overrides` la tapa entera.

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
  @include mat.theme(
    (
      color: (
        primary: mat.$blue-palette,
      ),
      typography: (
        plain-family: u.$familia-sans,
        brand-family: u.$familia-sans,
      ),
      density: 0,
    )
  );
  @include mat.theme-overrides(vendor.$sistema-material);
}
```

### `src/styles/s01_utilities/_variables.scss`

```scss
$colores: (
  'gris': (
    #1f2933,
    #38444f,
    #52606d,
    #667380,
    #7b8794,
    #a2aab5,
    #c5cbd2,
    #dfe3e8,
    #f5f7fa,
  ),
  'blanco': (#ffffff,),
  'azul': (
    #01234a,
    #033161,
    #053f7a,
    #094a8c,
    #0b5cad,
    #548bce,
    #87b0e4,
    #b9d3f5,
    #ecf4fe,
  ),
  'naranja': (
    #421300,
    #5d1f00,
    #792c00,
    #963a06,
    #b4490f,
    #d37b56,
    #e8a488,
    #f6cab8,
    #fef0eb,
  ),
  'rojo': (
    #4a0206,
    #670c0f,
    #85181a,
    #a42425,
    #c53030,
    #e36e65,
    #f49b93,
    #fec6bf,
    #fef0ee,
  ),
  'verde': (
    #012c18,
    #063f24,
    #0e5231,
    #16653f,
    #1f7a4d,
    #60a17a,
    #90c0a2,
    #bdddc8,
    #ebf7ef,
  ),
  'amarillo': (
    #341f00,
    #492e00,
    #5f3e02,
    #774e01,
    #8f5f00,
    #c98a0a,
    #f0be4b,
    #fbe3a1,
    #fff8e3,
  ),
);
$colores-semanticos: (
  'principal': 'azul',
  'alternativo': 'naranja',
  'peligroso': 'rojo',
  'exito': 'verde',
  'aviso': 'amarillo',
  'informacion': 'azul',
  'error': 'rojo',
);
$colores-rol: (
  'texto': 'gris-1',
  'texto-secundario': 'gris-3',
  'texto-inverso': 'blanco-1',
  'texto-deshabilitado': 'gris-5',
  'fondo': 'gris-9',
  'superficie': 'blanco-1',
  'fondo-deshabilitado': 'gris-8',
  'borde': 'gris-8',
  'borde-campo': 'gris-5',
  'icono': 'gris-5',
);
$familia-sans: (Inter, system-ui, sans-serif);
$font-sizes: (12px, 14px, 16px, 18px, 20px, 24px, 30px, 36px, 48px, 60px, 72px);
$font-weights: (400, 600);
$line-heights: (1.2, 1.4, 1.5);
$espacios: (0px, 4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px, 96px, 128px);
$border-radius: (6px, 9999px);
$widths: (0px, 1px, 2px, 4px, 16px, 20px, 24px, 32px, 40px, 48px, 240px);
$max-widths: (400px, 560px, 640px, 960px);
$shadows: (
  0 1px 3px rgb(31 41 51 / 20%),
  0 4px 6px rgb(31 41 51 / 12%),
  0 5px 15px rgb(31 41 51 / 18%),
  0 10px 24px rgb(31 41 51 / 20%),
  0 15px 35px rgb(31 41 51 / 24%)
);
```

### `src/styles/s03_base/_system-tokens.scss`

```scss
@use 'sass:list';
@use 'sass:map';
@use 'sass:meta';
@use '../s01_utilities' as u;
@mixin escala($nombre, $valores, $desde: 1) {
  @for $i from 1 through list.length($valores) {
    --mlt-sys-#{$nombre}-#{$i - 1 + $desde}: #{meta.inspect(list.nth($valores, $i))};
  }
}
:root {
  @each $nombre, $tonos in u.$colores {
    @for $i from 1 through list.length($tonos) {
      --mlt-sys-color-#{$nombre}-#{$i}: #{list.nth($tonos, $i)};
    }
  }
  @each $nombre, $gama in u.$colores-semanticos {
    @for $i from 1 through list.length(map.get(u.$colores, $gama)) {
      --mlt-sys-color-#{$nombre}-#{$i}: var(--mlt-sys-color-#{$gama}-#{$i});
    }
  }
  @each $rol, $tono in u.$colores-rol {
    --mlt-sys-color-#{$rol}: var(--mlt-sys-color-#{$tono});
  }
  --mlt-sys-font-default: #{meta.inspect(u.$familia-sans)};
  @include escala('font-size', u.$font-sizes);
  @include escala('font-weight', u.$font-weights);
  @include escala('line-height', u.$line-heights);
  --mlt-sys-letter-spacing-1: 0.05em;
  --mlt-sys-duration-1: 150ms;
  @include escala('padding', u.$espacios, 0);
  @include escala('margin', u.$espacios, 0);
  @include escala('border-radius', u.$border-radius);
  @include escala('width', u.$widths, 0);
  @include escala('max-width', u.$max-widths);
  @include escala('shadow', u.$shadows);
}
```

### `src/styles/s03_base/_reset.scss`

Va en `@layer reset`: lo que no está en una capa siempre gana, así que ni Material ni nuestros componentes pierden sus bordes, rellenos y fondos.

```scss
@layer reset {
  *,
  ::before,
  ::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    border: 0 solid;
  }
  html,
  body {
    height: 100%;
  }
  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    font-size: inherit;
    font-weight: inherit;
  }
  a {
    color: inherit;
    text-decoration: inherit;
  }
  ol,
  ul,
  menu {
    list-style: none;
  }
  img,
  svg,
  video {
    display: block;
    max-width: 100%;
  }
  button,
  input,
  select,
  textarea {
    font: inherit;
    color: inherit;
    background-color: transparent;
    letter-spacing: inherit;
    border-radius: 0;
  }
}
```

### `src/styles/s03_base/_typography.scss`

```scss
body {
  font-family: var(--mlt-sys-font-default);
  font-size: var(--mlt-sys-font-size-3);
  line-height: var(--mlt-sys-line-height-3);
  color: var(--mlt-sys-color-texto);
  background-color: var(--mlt-sys-color-fondo);
}
```

### `src/styles/s02_vendor/material/_sistema.scss`

`mat.theme-overrides` ignora sin avisar un nombre que no exista: al cambiar el mapa, comprueba en el navegador el valor de `--mat-sys-*`.

```scss
@use 'sass:map';
@function _c($n) {
  @return var(--mlt-sys-color-#{$n});
}
@function _tipo($nombre, $size, $peso, $alto) {
  $f: var(--mlt-sys-font-default);
  $s: var(--mlt-sys-font-size-#{$size});
  $w: var(--mlt-sys-font-weight-#{$peso});
  $l: var(--mlt-sys-line-height-#{$alto});
  @return (
    '#{$nombre}': #{$w} #{$s} / #{$l} #{$f},
    '#{$nombre}-font': $f,
    '#{$nombre}-size': $s,
    '#{$nombre}-weight': $w,
    '#{$nombre}-line-height': $l,
    '#{$nombre}-tracking': normal
  );
}
$sistema-material: (
  primary: _c('principal-5'),
  on-primary: _c('texto-inverso'),
  primary-container: _c('principal-9'),
  on-primary-container: _c('principal-2'),
  inverse-primary: _c('principal-7'),
  secondary: _c('texto-secundario'),
  on-secondary: _c('texto-inverso'),
  secondary-container: _c('principal-9'),
  on-secondary-container: _c('principal-2'),
  tertiary: _c('alternativo-5'),
  on-tertiary: _c('texto-inverso'),
  tertiary-container: _c('alternativo-9'),
  on-tertiary-container: _c('alternativo-2'),
  error: _c('error-5'),
  on-error: _c('texto-inverso'),
  error-container: _c('error-9'),
  on-error-container: _c('error-2'),
  background: _c('fondo'),
  on-background: _c('texto'),
  surface: _c('superficie'),
  on-surface: _c('texto'),
  surface-variant: _c('gris-8'),
  on-surface-variant: _c('texto-secundario'),
  surface-container-lowest: _c('superficie'),
  surface-container-low: _c('fondo'),
  surface-container: _c('superficie'),
  surface-container-high: _c('superficie'),
  surface-container-highest: _c('gris-8'),
  surface-bright: _c('superficie'),
  surface-dim: _c('gris-8'),
  surface-tint: _c('principal-5'),
  outline: _c('borde-campo'),
  outline-variant: _c('borde'),
  inverse-surface: _c('gris-1'),
  inverse-on-surface: _c('gris-9'),
  level0: none,
  level1: var(--mlt-sys-shadow-1),
  level2: var(--mlt-sys-shadow-3),
  level3: var(--mlt-sys-shadow-4),
  level4: var(--mlt-sys-shadow-4),
  level5: var(--mlt-sys-shadow-5),
  corner-none: 0,
  corner-extra-small: var(--mlt-sys-border-radius-1),
  corner-extra-small-top: var(--mlt-sys-border-radius-1) var(--mlt-sys-border-radius-1) 0 0,
  corner-small: var(--mlt-sys-border-radius-1),
  corner-medium: var(--mlt-sys-border-radius-1),
  corner-large: var(--mlt-sys-border-radius-1),
  corner-extra-large: var(--mlt-sys-border-radius-1),
  corner-full: var(--mlt-sys-border-radius-2),
);
@each $args
  in (
    (display-large 9 2 1),
    (display-medium 8 2 1),
    (display-small 7 2 1),
    (headline-large 7 2 1),
    (headline-medium 6 2 1),
    (headline-small 5 2 2),
    (title-large 5 2 2),
    (title-medium 3 2 3),
    (title-small 2 2 3),
    (body-large 3 1 3),
    (body-medium 2 1 3),
    (body-small 1 1 3),
    (label-large 2 2 3),
    (label-medium 1 2 3),
    (label-small 1 2 3)
  )
{
  $sistema-material: map.merge($sistema-material, _tipo($args...));
}
```

### `src/styles/s02_vendor/material/_card.scss`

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

### `src/styles/s02_vendor/material/_table.scss`

```scss
@use '@angular/material' as mat;
html {
  @include mat.table-overrides(
    (
      header-headline-color: var(--mlt-sys-color-texto-secundario),
      header-headline-size: var(--mlt-sys-font-size-1),
      header-headline-tracking: var(--mlt-sys-letter-spacing-1),
      row-item-outline-color: var(--mlt-sys-color-borde),
    )
  );
}
```

### `src/styles/s02_vendor/material/_sidenav.scss`

```scss
@use '@angular/material' as mat;
html {
  @include mat.sidenav-overrides(
    (
      container-shape: 0,
      container-width: var(--mlt-sys-width-10),
      container-background-color: var(--mlt-sys-color-fondo),
    )
  );
}
```

### `src/styles/s02_vendor/material/_list.scss`

```scss
@use '@angular/material' as mat;
html {
  @include mat.list-overrides(
    (
      active-indicator-color: var(--mlt-sys-color-principal-9),
      list-item-label-text-size: var(--mlt-sys-font-size-2),
      active-indicator-shape: 0,
      list-item-disabled-state-layer-opacity: 0,
      list-item-disabled-label-text-color: var(--mlt-sys-color-texto-deshabilitado),
      list-item-disabled-label-text-opacity: 1,
      list-item-disabled-leading-icon-color: var(--mlt-sys-color-texto-deshabilitado),
      list-item-disabled-leading-icon-opacity: 1,
    )
  );
}
```

### `src/styles/s02_vendor/material/_dialog.scss`

```scss
@use '@angular/material' as mat;
html {
  @include mat.dialog-overrides(
    (
      container-elevation-shadow: var(--mlt-sys-shadow-5),
      subhead-size: var(--mlt-sys-font-size-5),
    )
  );
}
```

### `src/styles/s02_vendor/material/_form-field.scss`

```scss
@use '@angular/material' as mat;
html {
  @include mat.form-field-overrides(
    (
      outlined-outline-color: var(--mlt-sys-color-borde-campo),
      outlined-focus-outline-color: var(--mlt-sys-color-principal-5),
    )
  );
}
```

### `src/styles/s05_layouts/_l-flex.scss`

El BEM estricto pediría escribir también `l-flex__area`; en los apuntes es optativo si no aporta nada.

```scss
.l-flex {
  display: flex;
  gap: var(--mlt-sys-margin-3);
  align-items: center;
  &--columna {
    flex-direction: column;
    align-items: stretch;
  }
  &--final {
    justify-content: flex-end;
  }
  &--entre {
    justify-content: space-between;
  }
  &__area--al-inicio {
    margin-right: auto;
  }
}
```

### `src/styles/s06_global/_g-espaciado.scss`

```scss
@use 'sass:list';
@use '../s01_utilities' as u;
@each $p in (margin, padding) {
  @for $i from 0 through list.length(u.$espacios) - 1 {
    .g--#{$p}-#{$i} {
      #{$p}: var(--mlt-sys-#{$p}-#{$i}) !important;
    }
    @each $l in (top, bottom, left, right) {
      .g--#{$p}-#{$l}-#{$i} {
        #{$p}-#{$l}: var(--mlt-sys-#{$p}-#{$i}) !important;
      }
    }
  }
}
```

### `src/app/shared/ui/componentes/boton/boton.ts`

```ts
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  ViewEncapsulation,
} from '@angular/core';
@Component({
  selector: 'button[boton], a[boton]',
  template: '<ng-content />',
  styleUrl: './boton.scss',
  encapsulation: ViewEncapsulation.None,
  host: { '[class]': 'clases()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Boton {
  readonly importancia = input<'primaria' | 'secundaria' | 'terciaria'>('primaria');
  readonly funcion = input<'normal' | 'alternativa' | 'peligrosa'>('normal');
  readonly size = input<'s' | 'm' | 'l'>('m');
  protected readonly clases = computed(
    () =>
      `c-boton c-boton--funcion-${this.funcion()} c-boton--importancia-${this.importancia()} c-boton--size-${this.size()}`,
  );
}
```

### `src/app/shared/ui/componentes/boton/boton.scss`

```scss
.c-boton {
  --boton-color-normal: var(--mlt-sys-color-principal-5);
  --boton-color-normal-hover: var(--mlt-sys-color-principal-4);
  --boton-color-normal-activo: var(--mlt-sys-color-principal-3);
  --boton-color-normal-tinte: var(--mlt-sys-color-principal-9);
  --boton-color-alternativa: var(--mlt-sys-color-alternativo-5);
  --boton-color-alternativa-hover: var(--mlt-sys-color-alternativo-4);
  --boton-color-alternativa-activo: var(--mlt-sys-color-alternativo-3);
  --boton-color-alternativa-tinte: var(--mlt-sys-color-alternativo-9);
  --boton-color-peligrosa: var(--mlt-sys-color-peligroso-5);
  --boton-color-peligrosa-hover: var(--mlt-sys-color-peligroso-4);
  --boton-color-peligrosa-activo: var(--mlt-sys-color-peligroso-3);
  --boton-color-peligrosa-tinte: var(--mlt-sys-color-peligroso-9);
  --boton-color-texto-primaria: var(--mlt-sys-color-texto-inverso);
  --boton-color-deshabilitado: var(--mlt-sys-color-fondo-deshabilitado);
  --boton-color-texto-deshabilitado: var(--mlt-sys-color-texto-deshabilitado);
  --boton-font-weight: var(--mlt-sys-font-weight-2);
  --boton-border-width: var(--mlt-sys-width-1);
  --boton-border-radius: var(--mlt-sys-border-radius-1);
  --boton-shadow: var(--mlt-sys-shadow-1);
  --boton-font-size-s: var(--mlt-sys-font-size-1);
  --boton-padding-vertical-s: var(--mlt-sys-padding-1);
  --boton-padding-horizontal-s: var(--mlt-sys-padding-2);
  --boton-font-size-m: var(--mlt-sys-font-size-2);
  --boton-padding-vertical-m: var(--mlt-sys-padding-2);
  --boton-padding-horizontal-m: var(--mlt-sys-padding-4);
  --boton-font-size-l: var(--mlt-sys-font-size-3);
  --boton-padding-vertical-l: var(--mlt-sys-padding-3);
  --boton-padding-horizontal-l: var(--mlt-sys-padding-6);

  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--mlt-sys-margin-2);
  font-family: inherit;
  font-weight: var(--boton-font-weight);
  font-size: var(--boton-privateState-font-size);
  line-height: var(--mlt-sys-line-height-3);
  padding: var(--boton-privateState-padding-vertical) var(--boton-privateState-padding-horizontal);
  border: var(--boton-border-width) solid var(--boton-privateState-border-color);
  border-radius: var(--boton-border-radius);
  background-color: var(--boton-privateState-background-color);
  color: var(--boton-privateState-text-color);
  box-shadow: var(--boton-privateState-shadow);
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background-color var(--mlt-sys-duration-1),
    border-color var(--mlt-sys-duration-1),
    color var(--mlt-sys-duration-1);
  &--funcion-normal {
    --boton-privateState-color: var(--boton-color-normal);
    --boton-privateState-color-hover: var(--boton-color-normal-hover);
    --boton-privateState-color-activo: var(--boton-color-normal-activo);
    --boton-privateState-color-tinte: var(--boton-color-normal-tinte);
  }
  &--funcion-alternativa {
    --boton-privateState-color: var(--boton-color-alternativa);
    --boton-privateState-color-hover: var(--boton-color-alternativa-hover);
    --boton-privateState-color-activo: var(--boton-color-alternativa-activo);
    --boton-privateState-color-tinte: var(--boton-color-alternativa-tinte);
  }
  &--funcion-peligrosa {
    --boton-privateState-color: var(--boton-color-peligrosa);
    --boton-privateState-color-hover: var(--boton-color-peligrosa-hover);
    --boton-privateState-color-activo: var(--boton-color-peligrosa-activo);
    --boton-privateState-color-tinte: var(--boton-color-peligrosa-tinte);
  }
  &--importancia-primaria {
    --boton-privateState-background-color: var(--boton-privateState-color);
    --boton-privateState-border-color: var(--boton-privateState-color);
    --boton-privateState-text-color: var(--boton-color-texto-primaria);
    --boton-privateState-shadow: var(--boton-shadow);
  }
  &--importancia-secundaria {
    --boton-privateState-background-color: transparent;
    --boton-privateState-border-color: var(--boton-privateState-color);
    --boton-privateState-text-color: var(--boton-privateState-color);
    --boton-privateState-shadow: none;
  }
  &--importancia-terciaria {
    --boton-privateState-background-color: transparent;
    --boton-privateState-border-color: transparent;
    --boton-privateState-text-color: var(--boton-privateState-color);
    --boton-privateState-shadow: none;
  }
  &--size-s {
    --boton-privateState-font-size: var(--boton-font-size-s);
    --boton-privateState-padding-vertical: var(--boton-padding-vertical-s);
    --boton-privateState-padding-horizontal: var(--boton-padding-horizontal-s);
  }
  &--size-m {
    --boton-privateState-font-size: var(--boton-font-size-m);
    --boton-privateState-padding-vertical: var(--boton-padding-vertical-m);
    --boton-privateState-padding-horizontal: var(--boton-padding-horizontal-m);
  }
  &--size-l {
    --boton-privateState-font-size: var(--boton-font-size-l);
    --boton-privateState-padding-vertical: var(--boton-padding-vertical-l);
    --boton-privateState-padding-horizontal: var(--boton-padding-horizontal-l);
  }
  &:hover {
    --boton-privateState-color: var(--boton-privateState-color-hover);
  }
  &--importancia-secundaria:hover,
  &--importancia-terciaria:hover {
    --boton-privateState-background-color: var(--boton-privateState-color-tinte);
  }
  &:active {
    --boton-privateState-color: var(--boton-privateState-color-activo);
    --boton-privateState-shadow: none;
  }
  &:focus-visible {
    outline: var(--mlt-sys-width-2) solid var(--boton-privateState-color);
    outline-offset: var(--mlt-sys-width-2);
  }
  &:disabled {
    --boton-privateState-background-color: var(--boton-color-deshabilitado);
    --boton-privateState-border-color: var(--boton-color-deshabilitado);
    --boton-privateState-text-color: var(--boton-color-texto-deshabilitado);
    --boton-privateState-shadow: none;
    cursor: default;
  }
  &--importancia-terciaria:disabled {
    --boton-privateState-background-color: transparent;
    --boton-privateState-border-color: transparent;
  }
}
```

### Test que detecta un `Boton` sin importar

Necesita `@types/node` en `devDependencies` y `"node"` en `types` de `tsconfig.spec.json`. El `\sboton[\s>]` es a propósito: con `\bboton\b` da un falso positivo en `class="mensajes__traza-boton"`.

```ts
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

describe('Boton', () => {
  it('se importa en todos los componentes cuya plantilla lo usa', () => {
    const app = join(process.cwd(), 'src/app');
    const ficheros = (readdirSync(app, { recursive: true }) as string[]).filter(
      (f) => f.endsWith('.ts') && !f.endsWith('.spec.ts'),
    );
    const sinImportar = ficheros.filter((f) => {
      const codigo = readFileSync(join(app, f), 'utf8');
      const url = /templateUrl: '\.\/(.+?)'/.exec(codigo)?.[1];
      const plantilla = url
        ? readFileSync(join(app, f, '..', url), 'utf8')
        : (/template:\s*(['`])([\s\S]*?)\1/.exec(codigo)?.[2] ?? '');
      return /<(button|a)\s[^>]*\sboton[\s>]|<(button|a)\sboton[\s>]/.test(plantilla) && !/imports: \[[^\]]*\bBoton\b/.test(codigo);
    });
    expect(sinImportar).toEqual([]);
  });
});
```
