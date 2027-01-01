---
description: "Qué letra se usa, qué tamaño y peso lleva cada texto, el interlineado, el largo de línea, la alineación de textos y números, las mayúsculas y los enlaces"
---

# Tipografía

## Letra

Inter, pesos 400 y 600, cargada de Google Fonts en `index.html`: es neutra, se lee bien en pequeño y tiene cifras de ancho fijo. Se usa con `--mlt-sys-font-default`. No hay ninguna otra letra, salvo la monoespaciada de una traza de error.

## Escala

| Texto | Tamaño | Token `--mlt-sys-font-size-` | Peso | Color `--mlt-sys-color-` |
|---|---|---|---|---|
| Título de página | 24px | `6` | 600 | `texto` |
| Título de diálogo y de la cabecera | 20px | `5` | 600 | `texto` |
| Título de tarjeta o de sección | 16px | `3` | 600 | `texto` |
| Texto de lectura, valor de un campo | 16px | `3` | 400 | `texto` |
| Celda de tabla, opción de menú | 14px | `2` | 400 | `texto` |
| Botón | 14px | `2` | 600 | El de su función e importancia |
| Cabecera de tabla | 12px | `1` | 600 | `texto-secundario` |
| Ayuda y etiqueta de un dato | 12px | `1` | 400 | `texto-secundario` |
| Cifra protagonista (un saldo, un precio) | 30px | `7` | 600 | `texto` |

- De 36px (`8`) en adelante, solo portadas.
- El tamaño se pone siempre con su token, que va en px, y nunca en `em`: dentro de otro elemento daría un valor que no está en la escala.

![Ficha de una mesa de la tienda con el tamaño y el peso de cada texto anotados al margen](assets/tipografia-escala.png)

## Interlineado y longitud

A letra más grande, menos interlineado, porque las líneas ya se distinguen solas.

| Tamaño | Interlineado | Token |
|---|---|---|
| Hasta 16px | 1.5 | `--mlt-sys-line-height-3` |
| 18 y 20px | 1.4 | `--mlt-sys-line-height-2` |
| Desde 24px | 1.2 | `--mlt-sys-line-height-1` |

Un párrafo no pasa de 640px (`--mlt-sys-max-width-3`), unos 75 caracteres por línea, aunque el bloque de al lado sea más ancho: en líneas más largas cuesta encontrar la siguiente.

## Alineación del texto

- El texto va a la izquierda, para que cada línea empiece en el mismo sitio.
- Centrado, solo un título o una frase de una o dos líneas, como en un estado vacío.
- Nunca justificado: deja huecos desiguales entre las palabras.
- Los importes y las cantidades, a la derecha, con `font-variant-numeric: tabular-nums` y siempre los mismos decimales, para que las unidades queden una debajo de otra. Su cabecera de columna, también a la derecha.
- Un DNI, un IBAN o una fecha no se comparan como cantidades: a la izquierda.

![Extracto de una cuenta: mal, con los importes a la izquierda y con distintos decimales; bien, a la derecha y siempre con dos](assets/tipografia-importes.png)

## Mayúsculas y espacio entre letras

Se escribe como una frase normal, también en botones y títulos: todo en mayúsculas se lee peor. El espacio entre letras solo se toca en las cabeceras de tabla y los rótulos de 12px (`--mlt-sys-letter-spacing-1`), para que en pequeño no se apelmacen.

## Enlaces

- Dentro de un párrafo, `principal-5` y subrayado, para que se distinga del texto que lo rodea.
- En un menú, una tabla o una tarjeta, donde casi todo se pulsa, basta el peso 600 o el hover: tanto color y subrayado compiten con el contenido.
