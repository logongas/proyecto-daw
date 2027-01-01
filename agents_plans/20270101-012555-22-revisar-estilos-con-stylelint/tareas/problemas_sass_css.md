---
description: Errores de SASS/CSS encontrados en el front del banco al revisarlo fichero a fichero contra el tema Estilos de la wiki, con su regla, su corrección, cómo se detectan y su estado.
---

# Problemas de SASS/CSS del banco

Anexo de [tareas.md](../tareas.md). Las rutas de las reglas son de `agents_wiki/comun/front/estilos/` y las líneas, las del fichero antes de corregirlo.

## Pasadas

| Pasada | Ficheros revisados | Errores nuevos |
|---|---|---|
| 1 | 42 | 54 |
| 2 | 15 | 0 |
| linter | 43 | 0 |

El bucle acabó tras la pasada 2 porque la lista quedó vacía: ningún fichero dio errores nuevos.

## Errores por fichero

### `banco/front/src/app/features/portada/paginas/portada/portada.scss`

#### P-001

- Línea: 20
- Código: `transition: color var(--mlt-sys-duration-1);`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--portada-duration-enlace: var(--mlt-sys-duration-1);` y leerlo en `transition`.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

#### P-002

- Línea: 28-29
- Código:

  ```scss
  outline: var(--mlt-sys-width-2) solid var(--portada-color-enlace-hover);
  outline-offset: var(--mlt-sys-width-2);
  ```

- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Tokens `--portada-width-foco` y `--portada-separacion-foco` con `--mlt-sys-width-2`.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

#### P-003

- Línea: 22-23
- Código: `&:hover { color: var(--portada-color-enlace-hover); }`
- Regla: `tokens-de-diseno.md`, «Pseudoclases: hover, pulsado, foco y desactivado»: solo cambian el estado
- Corrección: Estado `--portada-privateState-color-enlace: var(--portada-color-enlace);`, `color` lo lee y `:hover` solo lo cambia.
- Pasada: 1
- Detección: `mlt/pseudoclase-solo-estado`
- Estado: Corregido

#### P-004

- Línea: 24
- Código: `text-decoration: underline;`
- Regla: `tokens-de-diseno.md`, «Pseudoclases: hover, pulsado, foco y desactivado»: solo cambian el estado
- Corrección: Estado `--portada-privateState-text-decoration-enlace: none;`, leído en `text-decoration` del elemento; `:hover` lo pone a `underline`.
- Pasada: 1
- Detección: `mlt/pseudoclase-solo-estado`
- Estado: Corregido

#### P-005

- Línea: 27-30
- Código: `&:focus-visible { outline: ...; outline-offset: ...; }`
- Regla: `tokens-de-diseno.md`, «Pseudoclases»: el `outline` se declara en el bloque o el elemento con su estado por defecto y `:focus-visible` solo cambia ese estado
- Corrección: En `&__enlace`, `outline` y `outline-offset` con `--portada-privateState-outline-style-enlace: none;` por defecto; `:focus-visible` solo lo pone a `solid`.
- Pasada: 1
- Detección: `mlt/pseudoclase-solo-estado`
- Estado: Corregido

### `banco/front/src/app/features/trabajador/componentes/trabajador-formulario/trabajador-formulario.scss`

#### P-006

- Línea: 25
- Código: `line-height: var(--mlt-sys-line-height-3);`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--trabajador-formulario-line-height-nota` y leerlo.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

### `banco/front/src/app/shared/common/cabecera/cabecera.scss`

#### P-007

- Línea: 21
- Código: `line-height: var(--mlt-sys-line-height-2);`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--cabecera-line-height-titulo` y leerlo.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

#### P-008

- Línea: 29
- Código: `line-height: var(--mlt-sys-line-height-3);`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--cabecera-line-height-usuario` y leerlo.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

### `banco/front/src/app/shared/common/main-layout/main-layout.scss`

#### P-009

- Línea: 19 (token en la 6)
- Código: `width: var(--main-layout-width-menu);`
- Regla: `material.md`, «Un componente de Material»: el aspecto de Material va siempre en `s02_vendor/material/`, con su override
- Corrección: Quitar `&__menu`, su token y la clase `c-main-layout__menu` de `main-layout.html`: el ancho ya lo pone `container-width` en `s02_vendor/material/_sidenav.scss`.
- Pasada: 1
- Nota: `material.md` admite clases BEM en etiquetas de Material; se anota porque repite un override que ya existe.
- Detección: No detectable: depende de varios ficheros: que la clase va en un mat-sidenav está en main-layout.html, y que el ancho ya lo pone un override, en s02_vendor/material/_sidenav.scss.
- Estado: Corregido

### `banco/front/src/app/shared/common/menu-lateral/menu-lateral.scss`

#### P-010

- Línea: 30
- Código: `transition: background-color var(--mlt-sys-duration-1);`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--menu-lateral-duration` y leerlo.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

#### P-011

- Línea: 41
- Código: `box-shadow: inset var(--menu-lateral-width-franja) 0 0 var(--menu-lateral-color-franja);  /* en &--activa */`
- Regla: `tokens-de-diseno.md`, «Los modificadores solo cambian el estado»
- Corrección: Declarar `box-shadow` en `&__opcion` leyendo un estado (sin franja por defecto) que `--activa` cambia.
- Pasada: 1
- Detección: `mlt/modificador-solo-estado`
- Estado: Corregido

#### P-012

- Línea: 35-39
- Código: `@include mat.list-overrides((list-item-label-text-weight: var(--menu-lateral-font-weight-activa)));  /* en &--activa */`
- Regla: `tokens-de-diseno.md`, «Los modificadores solo cambian el estado»
- Corrección: Llevar el override a `&__opcion` leyendo `--menu-lateral-privateState-font-weight`, con su valor por defecto; `--activa` solo cambia el estado.
- Pasada: 1
- Detección: `mlt/modificador-solo-estado`, `mlt/override-material-solo-con-estado`
- Estado: Corregido

#### P-013

- Línea: 45-46
- Código:

  ```scss
  cursor: default;
  pointer-events: none;  /* en &--desactivada */
  ```

- Regla: `tokens-de-diseno.md`, «Los modificadores solo cambian el estado»
- Corrección: Estados `--menu-lateral-privateState-cursor` y `-pointer-events` con su valor por defecto, leídos en `&__opcion`; `--desactivada` solo los cambia.
- Pasada: 1
- Detección: `mlt/modificador-solo-estado`
- Estado: Corregido

#### P-014

- Línea: 49-52
- Código: `&:focus-visible { outline: ...; outline-offset: ...; }`
- Regla: `tokens-de-diseno.md`, «Pseudoclases»: el `outline` se declara en el bloque o el elemento con su estado por defecto y `:focus-visible` solo cambia ese estado
- Corrección: `outline` y `outline-offset` en `&__opcion` con `--menu-lateral-privateState-outline-style: none;`; `:focus-visible` solo lo pone a `solid`.
- Pasada: 1
- Detección: `mlt/pseudoclase-solo-estado`
- Estado: Corregido

#### P-015

- Línea: 24
- Código: `active-indicator-color: var(--menu-lateral-color-fondo-activa),`
- Regla: `material.md`, «Desde un componente»: el override en un componente solo se admite cuando el valor depende de su estado
- Corrección: Quitarlo, con su token: `s02_vendor/material/_list.scss` ya pone `active-indicator-color` con el mismo valor.
- Pasada: 1
- Nota: Material solo pinta el indicador en la opción activa; aun así el valor no depende de un estado del componente.
- Detección: `mlt/override-material-solo-con-estado`
- Estado: Corregido

### `banco/front/src/app/shared/ui/componentes/boton/boton.scss`

#### P-016

- Línea: 31 (faltan antes de las propiedades)
- Código: `display: inline-flex;  /* no hay ningún estado por defecto antes */`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: toda variable de estado tiene su valor por defecto, declarado en el bloque después de los tokens de diseño
- Corrección: Declarar en el bloque todo el estado por defecto: función normal, importancia primaria, tamaño m, sin foco y `cursor: pointer`.
- Pasada: 1
- Detección: `mlt/estado-con-valor-por-defecto`
- Estado: Corregido

#### P-017

- Línea: 34
- Código: `gap: var(--mlt-sys-margin-2);`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--boton-gap` y leerlo.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

#### P-018

- Línea: 38
- Código: `line-height: var(--mlt-sys-line-height-3);`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--boton-line-height` y leerlo.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

#### P-019

- Línea: 49-51
- Código:

  ```scss
  background-color var(--mlt-sys-duration-1),
  border-color var(--mlt-sys-duration-1),
  color var(--mlt-sys-duration-1);
  ```

- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--boton-duration` y leerlo en las tres transiciones.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

#### P-020

- Línea: 114-117
- Código: `&:focus-visible { outline: var(--mlt-sys-width-2) solid var(--boton-privateState-color); outline-offset: var(--mlt-sys-width-2); }`
- Regla: `tokens-de-diseno.md`, «Pseudoclases»: el `outline` se declara en el bloque o el elemento con su estado por defecto y `:focus-visible` solo cambia ese estado
- Corrección: Tokens `--boton-width-foco` y `--boton-separacion-foco`; `outline` y `outline-offset` en el bloque con `--boton-privateState-outline-style: none;`; `:focus-visible` solo lo pone a `solid`.
- Pasada: 1
- Detección: `mlt/pseudoclase-solo-estado`, `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

#### P-021

- Línea: 123 (y 47)
- Código: `cursor: default;  /* en &:disabled */`
- Regla: `tokens-de-diseno.md`, «Pseudoclases: hover, pulsado, foco y desactivado»: solo cambian el estado
- Corrección: Estado `--boton-privateState-cursor: pointer;`, `cursor` lo lee en el bloque y `:disabled` lo pone a `default`.
- Pasada: 1
- Detección: `mlt/pseudoclase-solo-estado`
- Estado: Corregido

### `banco/front/src/app/shared/ui/componentes/campo-lectura/campo-lectura.ts`

#### P-022

- Línea: 31
- Código: `line-height: var(--mlt-sys-line-height-3);  /* en &__etiqueta */`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--campo-lectura-line-height-etiqueta` y leerlo.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

#### P-023

- Línea: 38
- Código: `line-height: var(--mlt-sys-line-height-3);  /* en &__valor */`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--campo-lectura-line-height-valor` y leerlo.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

### `banco/front/src/app/shared/ui/componentes/dialogo/dialogo.scss`

#### P-024

- Línea: 24
- Código: `padding: 0;  /* en &__titulo, sobre mat-dialog-title */`
- Regla: `material.md`, «Desde un componente» y «Prohibido»: un componente no estila etiquetas `mat-*` ni quita rellenos de Material con CSS
- Corrección: Quitarlo y anular el relleno del título con un override (`headline-padding: 0`) en `s02_vendor/material/_dialog.scss`.
- Pasada: 1
- Nota: Comprobar al corregir que el override deja el título igual.
- Detección: No detectable: depende de varios ficheros: que el elemento es de Material (mat-dialog-title) solo está en dialogo.html; en el .scss es el padding: 0 de un elemento BEM cualquiera.
- Estado: Corregido

### `banco/front/src/app/shared/ui/componentes/mensajes/mensajes.scss`

#### P-025

- Línea: 24
- Código: `gap: var(--mlt-sys-margin-2);`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--mensajes-gap` y leerlo.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

#### P-026

- Línea: 30
- Código: `line-height: var(--mlt-sys-line-height-3);`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--mensajes-line-height` y leerlo.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

#### P-027

- Línea: 77
- Código: `gap: var(--mlt-sys-margin-2);  /* en &__seccion */`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--mensajes-gap-seccion` y leerlo.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

#### P-028

- Línea: 80
- Código: `padding-right: var(--mlt-sys-padding-6);`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--mensajes-padding-cerrar` y leerlo.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

#### P-029

- Línea: 108
- Código: `font-weight: var(--mlt-sys-font-weight-2);`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--mensajes-font-weight-label` y leerlo.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

#### P-030

- Línea: 115
- Código: `margin-top: var(--mlt-sys-margin-1);`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--mensajes-margin-traza` y leerlo.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

#### P-031

- Línea: 116
- Código: `padding: var(--mlt-sys-padding-2);`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--mensajes-padding-traza` y leerlo.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

#### P-032

- Línea: 117
- Código: `border: var(--mlt-sys-width-1) solid var(--mlt-sys-color-borde-campo);`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--mensajes-width-borde-traza` y `--mensajes-color-borde-traza` y leerlo.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

#### P-033

- Línea: 119
- Código: `background-color: var(--mlt-sys-color-superficie);`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--mensajes-color-fondo-traza` y leerlo.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

#### P-034

- Línea: 120
- Código: `font-family: monospace;`
- Regla: `tokens-de-sistema.md`, «Ningún valor a mano»: `monospace` no está permitido, es `--mlt-sys-font-monospace`
- Corrección: Token `--mensajes-font-family-traza: var(--mlt-sys-font-monospace);` y leerlo.
- Pasada: 1
- Detección: `scale-unlimited/declaration-strict-value`
- Estado: Corregido

#### P-035

- Línea: 28 (se asigna en 34, 39 y 44)
- Código: `background-color: var(--mensajes-privateState-background-color);`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: toda variable de estado tiene su valor por defecto, declarado en el bloque después de los tokens de diseño
- Corrección: En el bloque, `--mensajes-privateState-background-color: var(--mensajes-color-fondo-error);`.
- Pasada: 1
- Detección: `mlt/estado-con-valor-por-defecto`
- Estado: Corregido

#### P-036

- Línea: 26 (se asigna en 35, 40 y 45)
- Código: `border-left: var(--mensajes-width-franja) solid var(--mensajes-privateState-color-franja);`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: toda variable de estado tiene su valor por defecto, declarado en el bloque después de los tokens de diseño
- Corrección: En el bloque, `--mensajes-privateState-color-franja: var(--mensajes-color-error);`.
- Pasada: 1
- Detección: `mlt/estado-con-valor-por-defecto`
- Estado: Corregido

#### P-037

- Línea: 97 (se asigna en 83, 87 y 91)
- Código: `color: var(--mensajes-privateState-color-icono);`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: toda variable de estado tiene su valor por defecto, declarado en el bloque después de los tokens de diseño
- Corrección: En el bloque, `--mensajes-privateState-color-icono: var(--mensajes-color-error);`.
- Pasada: 1
- Detección: `mlt/estado-con-valor-por-defecto`
- Estado: Corregido

#### P-038

- Línea: 48-52
- Código: `mat-icon { width: ...; height: ...; font-size: ...; }`
- Regla: `material.md`, «Desde un componente» y «Prohibido»: un componente no estila etiquetas `mat-*` ni quita rellenos de Material con CSS
- Corrección: Dar el tamaño en una clase BEM puesta en cada `mat-icon` de `mensajes.html`, sin que los de los botones tomen el color de severidad.
- Pasada: 1
- Detección: `selector-disallowed-list`
- Estado: Corregido

#### P-039

- Línea: 54-73
- Código:

  ```scss
  &__cerrar,
  &__traza-boton { ... }
  ```

- Regla: `bem.md`, «Dos elementos que son el mismo»: si tienen casi el mismo CSS son uno con un modificador, que cambia el estado solo para lo distinto
- Corrección: Un elemento `c-mensajes__boton` con `--cerrar` y `--traza`; lo distinto (`position`, `vertical-align`) sale de estado privado. Cambiar `mensajes.html` y `mensajes.spec.ts`, que busca `.c-mensajes__traza-boton`.
- Pasada: 1
- Nota: Los dos botones se colocan de forma distinta, pero comparten casi todo el CSS.
- Detección: `mlt/bem-elementos-agrupados`
- Estado: Corregido

### `banco/front/src/app/shared/ui/componentes/tabla/tabla.scss`

#### P-040

- Línea: 19-22
- Código: `&--numerica { text-align: right; font-variant-numeric: tabular-nums; }`
- Regla: `tokens-de-diseno.md`, «Los modificadores solo cambian el estado»
- Corrección: Estados `--tabla-privateState-text-align` y `-font-variant-numeric` con su valor por defecto, leídos en `&__celda`; el modificador solo los cambia. La cabecera (`th`) tiene que verse igual.
- Pasada: 1
- Detección: `mlt/modificador-solo-estado`
- Estado: Corregido

#### P-041

- Línea: 24-26
- Código: `&--destacada { font-weight: var(--tabla-font-weight-destacada); }`
- Regla: `tokens-de-diseno.md`, «Los modificadores solo cambian el estado»
- Corrección: Estado `--tabla-privateState-font-weight` leído en `&__celda`; el modificador solo lo cambia. El valor por defecto no debe cambiar el peso de la cabecera de Material.
- Pasada: 1
- Detección: `mlt/modificador-solo-estado`
- Estado: Corregido

#### P-042

- Línea: 31
- Código: `cursor: pointer;  /* en &--pulsable */`
- Regla: `tokens-de-diseno.md`, «Los modificadores solo cambian el estado»
- Corrección: Estado `--tabla-privateState-cursor` con su valor por defecto, leído en `&__fila`; `--pulsable` lo pone a `pointer`.
- Pasada: 1
- Detección: `mlt/modificador-solo-estado`
- Estado: Corregido

#### P-043

- Línea: 33-35
- Código: `&:hover { background-color: var(--tabla-color-fondo-hover); }`
- Regla: `tokens-de-diseno.md`, «Pseudoclases: hover, pulsado, foco y desactivado»: solo cambian el estado
- Corrección: Estado `--tabla-privateState-background-color: transparent;` leído en `&__fila`; `:hover` solo lo cambia.
- Pasada: 1
- Detección: `mlt/pseudoclase-solo-estado`
- Estado: Corregido

#### P-044

- Línea: 37-40
- Código: `&:focus-visible { outline: ...; outline-offset: ...; }`
- Regla: `tokens-de-diseno.md`, «Pseudoclases»: el `outline` se declara en el bloque o el elemento con su estado por defecto y `:focus-visible` solo cambia ese estado
- Corrección: `outline` y `outline-offset` en `&__fila` con `--tabla-privateState-outline-style: none;`; `:focus-visible` solo lo pone a `solid`.
- Pasada: 1
- Detección: `mlt/pseudoclase-solo-estado`
- Estado: Corregido

### `banco/front/src/app/shared/ui/componentes/texto/texto.ts`

#### P-045

- Línea: 16
- Código: `line-height: var(--mlt-sys-line-height-3);`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--texto-line-height` y leerlo.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

### `banco/front/src/app/shared/ui/componentes/titulo/titulo.scss`

#### P-046

- Línea: 17 y 21
- Código:

  ```scss
  --titulo-privateState-line-height: var(--mlt-sys-line-height-2);
  --titulo-privateState-line-height: var(--mlt-sys-line-height-1);
  ```

- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Tokens `--titulo-line-height` y `--titulo-line-height-xl`; el estado lee esos tokens.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

#### P-047

- Línea: 37
- Código: `gap: var(--mlt-sys-margin-2);`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--titulo-gap-icono` y leerlo.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

#### P-048

- Línea: 55
- Código: `margin: var(--mlt-sys-margin-1) 0 0;`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--titulo-margin-top-descripcion` y leerlo.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

#### P-049

- Línea: 57
- Código: `line-height: var(--mlt-sys-line-height-3);`
- Regla: `tokens-de-diseno.md`, «Variables de un componente»: las propiedades solo leen el estado y los tokens de diseño; un `--mlt-sys-*` solo da valor a un token de diseño
- Corrección: Token `--titulo-line-height-descripcion` y leerlo.
- Pasada: 1
- Detección: `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

### `banco/front/src/app/shared/ui/dialogos/confirmacion/confirmacion.ts`

#### P-050

- Línea: 21
- Código: `mat-dialog-actions { ... padding: 0; }`
- Regla: `material.md`, «Desde un componente» y «Prohibido»: un componente no estila etiquetas `mat-*` ni quita rellenos de Material con CSS
- Corrección: Quitarlo y poner `actions-padding: 0` en `s02_vendor/material/_dialog.scss`.
- Pasada: 1
- Detección: `selector-disallowed-list`
- Estado: Corregido

#### P-051

- Línea: 21
- Código: `mat-dialog-actions { gap: var(--mlt-sys-margin-2); ... }`
- Regla: `material.md`, «Desde un componente» y «Prohibido»: un componente no estila etiquetas `mat-*` ni quita rellenos de Material con CSS
- Corrección: Borrar `styles` y separar los botones con `class="l-flex l-flex--gap-2"` en `mat-dialog-actions` (ver `../arquitectura.md`), comprobando que siguen alineados al final.
- Pasada: 1
- Detección: `selector-disallowed-list`, `mlt/token-sistema-solo-en-token-diseno`
- Estado: Corregido

### `banco/front/src/styles/s02_vendor/material/_dialog.scss`

#### P-052

- Línea: 3-8 (falta la entrada)
- Código: `@include mat.dialog-overrides((container-elevation-shadow: ..., subhead-size: ...));`
- Regla: `material.md`, «Un componente de Material»: la tabla dice que `_dialog.scss` deja las acciones sin relleno (`actions-padding: 0`)
- Corrección: Añadir `actions-padding: 0` al override.
- Pasada: 1
- Nota: Va unido al error de `confirmacion.ts` sobre el `padding: 0`.
- Detección: No detectable: es una entrada que falta en el override, y que haga falta depende de la confirmación (confirmacion.ts) y de la tabla de material.md.
- Estado: Corregido

### `banco/front/src/styles/s02_vendor/material/_list.scss`

#### P-053

- Línea: 10
- Código: `list-item-disabled-label-text-opacity: 1,`
- Regla: `material.md`, «Un componente de Material»: una opacidad completa se escribe `100%`; `tokens-de-sistema.md`, «Ningún valor a mano»
- Corrección: `100%`.
- Pasada: 1
- Detección: `mlt/sin-valores-a-mano`
- Estado: Corregido

#### P-054

- Línea: 12
- Código: `list-item-disabled-leading-icon-opacity: 1,`
- Regla: `material.md`, «Un componente de Material»: una opacidad completa se escribe `100%`; `tokens-de-sistema.md`, «Ningún valor a mano»
- Corrección: `100%`.
- Pasada: 1
- Detección: `mlt/sin-valores-a-mano`
- Estado: Corregido

## Ficheros sin errores

- `banco/front/src/app/shared/common/login/login.scss`
- `banco/front/src/app/shared/ui/componentes/campo-edicion/campo-edicion.scss`
- `banco/front/src/app/shared/ui/componentes/cargando/cargando.ts`
- `banco/front/src/app/shared/ui/componentes/recurso/recurso.ts`
- `banco/front/src/app/shared/ui/layout/pagina/pagina.ts`
- `banco/front/src/styles.scss`
- `banco/front/src/styles/s01_utilities/_index.scss`
- `banco/front/src/styles/s01_utilities/_variables.scss`
- `banco/front/src/styles/s02_vendor/_index.scss`
- `banco/front/src/styles/s02_vendor/material/_card.scss`
- `banco/front/src/styles/s02_vendor/material/_form-field.scss`
- `banco/front/src/styles/s02_vendor/material/_index.scss`
- `banco/front/src/styles/s02_vendor/material/_sidenav.scss`
- `banco/front/src/styles/s02_vendor/material/_sistema.scss`
- `banco/front/src/styles/s02_vendor/material/_table.scss`
- `banco/front/src/styles/s03_base/_index.scss`
- `banco/front/src/styles/s03_base/_reset.scss`
- `banco/front/src/styles/s03_base/_system-tokens.scss`
- `banco/front/src/styles/s03_base/_typography.scss`
- `banco/front/src/styles/s04_components/_index.scss`
- `banco/front/src/styles/s05_layouts/_index.scss`
- `banco/front/src/styles/s05_layouts/_l-columns.scss`
- `banco/front/src/styles/s05_layouts/_l-flex.scss`
- `banco/front/src/styles/s06_global/_g-color.scss`
- `banco/front/src/styles/s06_global/_g-espaciado.scss`
- `banco/front/src/styles/s06_global/_g-tipografia.scss`
- `banco/front/src/styles/s06_global/_index.scss`
