---
description: "Qué es una clase global g--, cuándo se usa en vez de style las familias que hay en s06_global con su fichero y cómo se añaden las horizontales, verticales y responsivas"
---

# Globales

## Qué es un global

Una clase `g--` cambia **una sola cosa** (una propiedad o, en `horizontal` y `vertical`, las dos de esa dirección), con **un token de sistema** y con `!important`, para que gane al estilo del componente donde se pone.

```scss
.g--margin-top-4 {
  margin-top: var(--mlt-sys-margin-4) !important;
}
```

## Cuándo se usan

- Para **un ajuste suelto en una plantilla**, en vez de `style=""`: es más corto y solo admite valores de las escalas.
- **Si el mismo ajuste se repite, va en el componente**, como estilo suyo o como modificador.
- Muchos globales en la misma etiqueta indican que falta un componente o un [layout](layouts.md).

```html
<p class="g--color-texto-secundario g--font-size-1">Último acceso: ayer</p>
<button boton class="g--margin-top-4">Nueva transferencia</button>
```

## Los que hay

Van en `src/styles/s06_global/` y se generan con bucles sobre los mapas de `s01_utilities`: un valor nuevo en una escala tiene su clase sin escribirla.

| Familia | Valores | Token | Fichero |
|---|---|---|---|
| `g--margin-N`, `g--margin-top-N`, `-bottom-`, `-left-`, `-right-` | `0` a `10` | `--mlt-sys-margin-N` | `_g-espaciado.scss` |
| `g--padding-N`, `g--padding-top-N`, `-bottom-`, `-left-`, `-right-` | `0` a `10` | `--mlt-sys-padding-N` | `_g-espaciado.scss` |
| `g--font-size-N` | `1` a `11` | `--mlt-sys-font-size-N` | `_g-tipografia.scss` |
| `g--font-weight-N` | `1` y `2` | `--mlt-sys-font-weight-N` | `_g-tipografia.scss` |
| `g--color-X`, `g--background-color-X` | `X` es un color semántico con su tono (`peligroso-5`) o un color por uso (`texto-secundario`, `fondo`) | `--mlt-sys-color-X` | `_g-color.scss` |

No hay globales de los colores físicos (`azul-5`): una plantilla nombra para qué es el color, no cuál es.

## Horizontales, verticales y responsivas

**Hoy no se generan**: se añaden cuando hagan falta, como se describe aquí.

### `horizontal` y `vertical`

`g--margin-horizontal-N` pone el margen izquierdo y el derecho, y `g--margin-vertical-N` el de arriba y el de abajo; con `padding`, igual. Van en el bucle de los márgenes y rellenos:

```scss
.g--margin-horizontal-#{$i} {
  margin-left: var(--mlt-sys-margin-#{$i}) !important;
  margin-right: var(--mlt-sys-margin-#{$i}) !important;
}
.g--margin-vertical-#{$i} {
  margin-top: var(--mlt-sys-margin-#{$i}) !important;
  margin-bottom: var(--mlt-sys-margin-#{$i}) !important;
}
```

### Responsivas

Son la misma clase con el sufijo `@tablet`, `@desktop` o `@fulldesktop`, y valen a partir del ancho de ese punto de corte:

```html
<p class="g--font-size-3 g--font-size-6@desktop">Saldo disponible</p>
```

Los anchos van en un mapa `$breakpoints` en `s01_utilities/_variables.scss`, que se añade con la primera clase responsiva, y las clases se generan recorriéndolo:

```scss
// s01_utilities/_variables.scss
$breakpoints: (
  'tablet': 576px,
  'desktop': 768px,
  'fulldesktop': 992px,
);
```

```scss
// s06_global/_g-tipografia.scss, después de las clases base
@each $nombre, $ancho in u.$breakpoints {
  @media (min-width: $ancho) {
    @for $i from 1 through list.length(u.$font-sizes) {
      .g--font-size-#{$i}\@#{$nombre} {
        font-size: var(--mlt-sys-font-size-#{$i}) !important;
      }
    }
  }
}
```

Van en el mismo fichero que la clase base, **siempre después de las clases base** y también con `!important`: si van antes, gana la base y no hacen nada.
