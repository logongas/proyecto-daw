---
description: "Cómo se nombran las clases CSS con BEM: prefijos c-, l- y g--, cuántas lleva una etiqueta, cómo se escribe un bloque en SASS y los errores de nombre que hay que evitar"
---

# BEM

## Nombres

| Clase | Qué es | Ejemplo |
|---|---|---|
| `c-bloque` | Una pieza que se ve | `c-boton` |
| `l-bloque` | Un [layout](layouts.md): solo coloca | `l-flex` |
| `bloque__elemento` | Una parte de un bloque, siempre dentro de él | `l-columns__area--span2` es un modificador del elemento `area` |
| `bloque--modificador` | Una variante de un bloque o de un elemento (`bloque__elemento--modificador`) | `c-boton--size-s`, `l-flex--direction-column` |
| `g--propiedad-valor` | Un [global](globales.md): un ajuste que vale para cualquier etiqueta | `g--margin-top-4` |

El prefijo dice de un vistazo si una clase pinta, coloca o ajusta.

Lo que puede hacer un modificador depende del bloque:

- En un bloque `c-` y sus elementos **solo cambia el [estado](tokens-de-diseno.md#los-modificadores-solo-cambian-el-estado)**, nunca una propiedad CSS ni un token.
- En un layout `l-` [cambia propiedades](layouts.md#reglas).

## Cuántas clases lleva una etiqueta

- **Una sola clase de bloque o de elemento**, más los modificadores de ese bloque o elemento y los globales que hagan falta. Con dos bloques en la misma etiqueta, sus estilos chocan.
- **La excepción es el área de un layout**, que puede ser a la vez un componente: el layout solo la coloca, así que no chocan.

```html
<div class="l-flex l-flex--justify-content-flex-end l-flex--gap-2">
  <button boton funcion="peligrosa" importancia="terciaria" class="l-flex__area--margin-right-auto">Borrar</button>
  <button boton importancia="terciaria">Cancelar</button>
  <button boton>Guardar</button>
</div>
```

Las clases `c-boton` del botón no se escriben en la plantilla: las pone el componente `Boton`, que hay que importar.

## Cómo se escribe

Un fichero por bloque, y dentro un único bloque raíz con sus elementos y modificadores anidados con `&__` y `&--`: el nombre del bloque se escribe una sola vez. El fichero va donde diga el tipo de bloque: el de un componente, en su `.scss`; el de un layout, en `s05_layouts`.

```scss
.l-flex {
  display: flex;
  gap: var(--mlt-sys-margin-3);
  align-items: center;

  &--direction-column {
    flex-direction: column;
    align-items: stretch;
  }

  &__area--margin-right-auto {
    margin-right: auto;
  }
}
```

## Errores habituales

### Nombrar el contenido

El nombre dice **qué pieza es** y no qué contiene: `c-dato__valor`, no `c-saldo__euros`. La misma pieza sirve para el saldo de una cuenta, el número de movimientos del mes o la fecha de caducidad de una tarjeta.

La prueba: cambia mentalmente el texto por otro y mira si el nombre aún vale.

### Dos elementos que son el mismo

Si dos elementos tienen casi el mismo CSS, son **uno con un modificador**, que cambia el estado solo para lo distinto. Así el resto se toca en un único sitio. Por ejemplo, en la cabecera de una cuenta, el titular y el IBAN no son `c-cuenta__titular` y `c-cuenta__iban`:

```html
<div class="c-cuenta">
  <span class="c-cuenta__titulo">Ana García López</span>
  <span class="c-cuenta__titulo c-cuenta__titulo--secundario">ES91 2100 0418 4502 0005 1332</span>
</div>
```

```scss
.c-cuenta {
  --cuenta-color-titulo: var(--mlt-sys-color-texto);
  --cuenta-color-titulo-secundario: var(--mlt-sys-color-texto-secundario);
  --cuenta-font-size-titulo: var(--mlt-sys-font-size-3);

  --cuenta-privateState-color-titulo: var(--cuenta-color-titulo);

  &__titulo {
    font-size: var(--cuenta-font-size-titulo);
    color: var(--cuenta-privateState-color-titulo);

    &--secundario {
      --cuenta-privateState-color-titulo: var(--cuenta-color-titulo-secundario);
    }
  }
}
```
