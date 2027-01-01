---
description: "Cuánto espacio se deja y cuánto ocupa cada bloque: la escala, cómo se agrupa, cuándo se admite una pantalla densa, los anchos máximos y la alineación"
---

# Espaciado

## Escala

Los márgenes y rellenos salen de `--mlt-sys-margin-0` a `10` y `--mlt-sys-padding-0` a `10`, con el mismo valor para cada número. Los saltos son cada vez mayores para que el cambio se note.

| Número | Valor | Para qué |
|---|---|---|
| `0` | 0 | Sin espacio |
| `1`, `2` | 4 y 8px | Dentro de una pieza: icono y texto, título y subtítulo |
| `3`, `4` | 12 y 16px | Entre las piezas de un grupo y relleno de un botón o una celda |
| `5` | 24px | Relleno de tarjetas, diálogos y páginas, y separación entre grupos |
| `6`, `7` | 32 y 48px | Entre secciones |
| `8` a `10` | 64, 96 y 128px | Solo portadas |

Si dudas entre dos valores, prueba los dos y quédate con el que se vea mejor.

## Agrupar

Siempre hay más espacio alrededor de un grupo que dentro de él, en vertical y en horizontal: así se ve qué va con qué.

| Entre | Espacio |
|---|---|
| Un dato y su etiqueta | 4px (`margin-1`) |
| Un título de sección y lo suyo | 12px (`margin-3`) |
| Dos campos | 16px (`margin-4`) |
| Dos grupos de campos | 32px (`margin-6`) |
| Dos botones | 8px (`margin-2`) |

Si para distinguir dos grupos parece que hace falta una línea, prueba antes a separarlos más: una línea añade ruido.

![Alta de beneficiario: mal, con cada etiqueta a la misma distancia de los dos campos; bien, con la etiqueta pegada al suyo y los dos grupos separados](assets/espaciado-agrupar.png)

## Aire

Empieza con un escalón de más y quítalo si sobra: es más fácil ver lo que sobra que lo que falta.

Una pantalla densa se admite cuando el usuario compara muchos datos a la vez (un extracto, un panel de fabricación). Se decide a propósito: bajan el alto de las filas y el relleno, no el tamaño de la letra, que tiene que seguir leyéndose.

## Anchos

Cada bloque ocupa lo que necesita, aunque sobre pantalla.

| Bloque | Ancho máximo | Token |
|---|---|---|
| Login y confirmación | 400px | `--mlt-sys-max-width-1` |
| Diálogo de detalle y formulario | 560px | `--mlt-sys-max-width-2` |
| Párrafo de texto | 640px | `--mlt-sys-max-width-3` |
| Contenido de una página que no es una tabla | 960px | `--mlt-sys-max-width-4` |
| Tabla | Todo el ancho | |

- Se pone `max-width`, no un porcentaje: así el bloque solo encoge cuando no cabe.
- Que la cabecera ocupe todo el ancho no obliga al contenido a ocuparlo.
- Si un formulario estrecho deja mucho hueco, no lo ensanches: pon la explicación en una columna y los campos en otra.
- El menú lateral mide 240px fijos (`--mlt-sys-width-10`) y el contenido se lleva el resto.

![Ajustes de la cuenta: mal, con los campos estirados a todo el ancho; bien, con la explicación en una columna y los campos en otra](assets/espaciado-ancho.png)

## Alineación

- Los bloques comparten el borde izquierdo, para que la vista baje por un solo eje.
- En una línea con dos tamaños de letra, `align-items: baseline` y no `center`: centrados, los textos parecen bailar.
