---
description: "Los tokens --mlt-sys-* que hay, con su forma y su rango, los tres tipos de color, cómo se generan desde los mapas de SASS y cómo se añade un valor o cambia el color principal de una aplicación"
---

# Tokens de sistema

Un token de sistema es una variable CSS global `--mlt-sys-*`. Entre todos forman la lista cerrada de valores que se pueden usar. Cuándo se usa cada uno lo dice el tema [Diseño gráfico](../diseno-grafico/TEMA.md).

## Ningún valor a mano

**Toda propiedad en la que se puede elegir un valor usa un token.** Las palabras clave de CSS que no eligen ninguno (`flex`, `solid`, `pointer`, `none`, `inherit`) se escriben tal cual. Aparte de ellas, a mano solo se escribe lo de esta lista, porque no hay nada que elegir:

| A mano | Cuándo |
|---|---|
| `0`, `100%`, `auto`, `transparent` | Siempre |
| Las proporciones de un grid (`1fr`, `minmax(0, 1fr)`, `span 2`) | Al repartir una rejilla |
| Los factores de reparto de flex (`flex: 1`, `flex-grow`, `flex-shrink`) | Al repartir el hueco de una fila o una columna |
| `-1` en `calc(-1 * var(--x))` | Para cambiar el signo de un token |
| `100vh` | El alto de toda la ventana |
| `z-index` `0` y `1` | Qué queda encima de qué |
| `1px` e `inset(50%)` | Solo en el patrón del texto oculto a la vista y leído por los lectores de pantalla |

`monospace` no está en la lista: es el token `--mlt-sys-font-monospace`.

```scss
// Mal
padding: 10px;
color: #333;

// Bien
padding: var(--mlt-sys-padding-3);
color: var(--mlt-sys-color-texto);
```

Los componentes propios no los usan sueltos, sino a través de sus [tokens de diseño](tokens-de-diseno.md); los [layouts](layouts.md) `l-` y los [globales](globales.md) los leen directamente. Los de Material los reciben como dice [Material](material.md).

## Familias

| Token `--mlt-sys-` | Valores |
|---|---|
| `padding-0` a `padding-10`, `margin-0` a `margin-10` | 0, 4, 8, 12, 16, 24, 32, 48, 64, 96 y 128px |
| `font-size-1` a `font-size-11` | 12, 14, 16, 18, 20, 24, 30, 36, 48, 60 y 72px |
| `font-weight-1` y `font-weight-2` | 400 y 600 |
| `line-height-1` a `line-height-3` | 1.2 (de 24px en adelante), 1.4 (18 y 20px) y 1.5 (hasta 16px) |
| `letter-spacing-1` | 0.05em |
| `font-default` | La familia de letra |
| `font-monospace` | La monoespaciada, para una traza de error: `SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace` |
| `border-radius-1` y `border-radius-2` | 6px y 9999px (píldora) |
| `width-0` a `width-10` | 0, 1, 2, 4, 16, 20, 24, 32, 40, 48 y 240px: bordes (1 y 2), franja (4), iconos (16 a 24), círculos (32 a 48) y menú lateral (240) |
| `max-width-1` a `max-width-4` | 400, 560, 640 y 960px |
| `shadow-1` a `shadow-5` | Botón, tarjeta, menú desplegable, aviso flotante y diálogo |
| `duration-1` | 150ms |
| `color-*` | Ver [Colores](#colores) |

## Colores

| Clase de color | Forma | Cuáles hay | Quién lo usa |
|---|---|---|---|
| Físico: cómo es | `color-<gama>-<tono>` | `gris`, `azul`, `cian`, `cian-blanco`, `naranja`, `rojo`, `verde` y `amarillo`, con tonos de `1` (el más oscuro) a `9` (el más claro) y el `5` de base; `blanco-1`. No hay negro | **Ningún componente** |
| Semántico: para qué es | `color-<nombre>-<tono>` | `principal`, `principal-blanco`, `alternativo`, `peligroso`, `exito`, `aviso`, `informacion` y `error`, con los nueve tonos | Los componentes |
| De un solo uso | `color-<uso>` | `texto`, `texto-secundario`, `texto-inverso`, `texto-deshabilitado`, `icono`, `fondo`, `superficie`, `fondo-deshabilitado`, `borde` y `borde-campo` | Los componentes |

Los semánticos y los de un solo uso no tienen valor propio: apuntan a un color físico. Así un componente dice que su botón es `principal`, no `cian`, y el color se cambia en un único sitio.

## Cómo se generan

Los valores están en listas y mapas de SASS en [_variables.scss](examples/src/styles/s01_utilities/_variables.scss), y los tokens salen de los bucles de [_system-tokens.scss](examples/src/styles/s03_base/_system-tokens.scss). No se escribe ningún `--mlt-sys-*` a mano en otro sitio.

```scss
// s01_utilities/_variables.scss
$colores-semanticos: (
  'principal': 'cian',
  'principal-blanco': 'cian-blanco',
  'alternativo': 'naranja',
  // ...
);
$colores-rol: (
  'texto': 'gris-1',
  'superficie': 'blanco-1',
  // ...
);
$font-sizes: (12px, 14px, 16px, 18px, 20px, 24px, 30px, 36px, 48px, 60px, 72px);
```

## Añadir o cambiar un token

| Qué | Dónde se toca en `_variables.scss` |
|---|---|
| Un valor de una escala | Su lista (`$espacios` genera a la vez `padding` y `margin`) |
| Una gama | `$colores`, con sus tonos del 1 al 9 |
| Un color semántico o de un solo uso | `$colores-semanticos` o `$colores-rol` |

`letter-spacing-1` y `duration-1` son la excepción: tienen un solo valor y se cambian en `_system-tokens.scss`.

- **El número de un token es su posición en la lista.** Un valor intercalado renumera los siguientes: hay que revisar dónde se usaban.
- Las [clases globales](globales.md) de margen, relleno, letra y color salen solas al cambiar el mapa.

### El color principal de una aplicación

Cada aplicación cambia en `$colores-semanticos` las gamas a las que apuntan `principal` y `principal-blanco`, y con ellas cambian todos sus componentes. Es lo único del diseño que cambia de una aplicación a otra (ADR-02 del tema [Diseño gráfico](../diseno-grafico/TEMA.md)):

```scss
'principal': 'verde',
'principal-blanco': 'verde-blanco',
```
