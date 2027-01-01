---
description: "Qué colores hay y para qué es cada uno: las gamas y cómo se añade otra, los colores semánticos, qué tono va en cada sitio, los grises, cuánto color se usa, el contraste y no depender solo del color"
---

# Color

## Gamas

Nueve tonos por gama, del más oscuro (`1`) al más claro (`9`). El `5` es la base.

| Gama | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| `gris` | `#1F2933` | `#38444F` | `#52606D` | `#667380` | `#7B8794` | `#A2AAB5` | `#C5CBD2` | `#DFE3E8` | `#F1F5F9` |
| `azul` | `#01234A` | `#033161` | `#053F7A` | `#094A8C` | `#0B5CAD` | `#548BCE` | `#87B0E4` | `#B9D3F5` | `#ECF4FE` |
| `naranja` | `#421300` | `#5D1F00` | `#792C00` | `#963A06` | `#B4490F` | `#D37B56` | `#E8A488` | `#F6CAB8` | `#FEF0EB` |
| `rojo` | `#4A0206` | `#670C0F` | `#85181A` | `#A42425` | `#C53030` | `#E36E65` | `#F49B93` | `#FEC6BF` | `#FEF0EE` |
| `verde` | `#012C18` | `#063F24` | `#0E5231` | `#16653F` | `#1F7A4D` | `#60A17A` | `#90C0A2` | `#BDDDC8` | `#EBF7EF` |
| `amarillo` | `#341F00` | `#492E00` | `#5F3E02` | `#774E01` | `#8F5F00` | `#C98A0A` | `#F0BE4B` | `#FBE3A1` | `#FFF8E3` |

`blanco` tiene un solo tono, `#FFFFFF`. No hay negro.

![Las seis gamas comunes y las dos del color principal del banco, con el número y el valor de cada tono y para qué se usa](assets/color-gamas.png)

### Añadir una gama

Los tonos se eligen a mano y en este orden. No se calculan con `lighten`, `darken` ni `color-mix`, que dan tonos apagados o que no llegan al contraste.

1. El `5`: tiene que valer de fondo con texto blanco (4,5:1, [ADR-01](ADR.md#adr-01--los-colores-base-cumplen-wcag-aa-con-texto-blanco)).
2. El `1`, para texto, y el `9`, para fondos teñidos: muy pálido, casi blanco, porque encima va texto en el tono `5` (4,5:1).
3. El `3` y el `7`.
4. Los demás, mirando los nueve juntos.

En los extremos se sube la saturación para que no queden grises. En un amarillo, los tonos oscuros giran un poco hacia el naranja para no volverse verdosos.

Dónde se escribe, en el tema [Estilos](../estilos/TEMA.md).

### La gama principal y sus blancos

El color principal de una aplicación son dos gamas: la del color, que puede ser intensa hasta el tono `9`, y la de sus **blancos manchados**, que son blancos con un poco de ese color y van del más teñido (`1`) al blanco puro (`9`). Los fondos teñidos salen de la segunda, y así la primera no tiene que acabar en un tono pálido ([ADR-03](ADR.md#adr-03--el-color-principal-tiene-una-gama-de-blancos-aparte)). Las del banco:

| Gama | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| `cian` | `#011819` | `#03343A` | `#074B55` | `#0B6175` | `#0E7490` | `#1086B1` | `#1196D0` | `#13A3F1` | `#29AAFA` |
| `cian-blanco` | `#99FAFF` | `#AAF5FD` | `#B5F3FC` | `#C4F2FD` | `#CEF3FD` | `#DDF5FE` | `#E6F7FE` | `#F5FBFF` | `#FFFFFF` |

- El fondo teñido es siempre `principal-blanco-6`, con el texto en `principal-5`.
- El fondo de la página no se mancha: sigue en `fondo`, gris. Con el color en toda la pantalla, lo que se marca con él deja de verse.

## Colores semánticos

Un componente no nombra una gama, sino para qué es el color, con `--mlt-sys-color-<nombre>`.

Con los nueve tonos (`--mlt-sys-color-principal-5`):

| Nombre | Gama | Cuándo |
|---|---|---|
| `principal` | La de [cada aplicación](TEMA.md#qué-cambia-cada-aplicación); en el banco y en los ejemplos, `cian` | La acción primaria, lo activo, lo seleccionado, los enlaces y el foco |
| `principal-blanco` | Los blancos manchados de `principal`; en el banco, `cian-blanco` | Fondo de lo activo, de lo seleccionado, de un icono en su caja y del botón secundario con el ratón encima |
| `alternativo` | `naranja` | Una acción de función alternativa |
| `peligroso` | `rojo` | Una acción que borra o no se puede deshacer |
| `exito` | `verde` | Algo ha salido bien |
| `aviso` | `amarillo` | Algo que hay que mirar antes de seguir |
| `informacion` | `azul` | Algo que conviene saber |
| `error` | `rojo` | Algo ha fallado o un dato no vale |

`error` es un estado y `peligroso` una acción: aunque hoy compartan gama, cada uno se usa para lo suyo y pueden cambiar por separado.

De un solo tono, por su uso (`--mlt-sys-color-texto`):

| Nombre | Tono | Para qué |
|---|---|---|
| `texto` | `gris-1` | Texto normal y títulos |
| `texto-secundario` | `gris-3` | Etiquetas, fechas, ayudas y cabeceras de tabla |
| `texto-deshabilitado` | `gris-5` | Solo lo que no se puede usar |
| `texto-inverso` | `blanco-1` | Texto sobre un fondo de color |
| `icono` | `gris-5` | Icono que acompaña a un texto |
| `fondo` | `gris-9` | Fondo de la página y zonas hundidas |
| `superficie` | `blanco-1` | Cabecera, menú lateral, tarjetas, tablas, diálogos y campos |
| `fondo-deshabilitado` | `gris-8` | Fondo de un botón desactivado |
| `borde` | `gris-8` | Línea entre filas y entre el menú lateral y el contenido |
| `borde-campo` | `gris-5` | Borde de un campo |

## Qué tono en cada sitio

En `principal`, los fondos teñidos no son su tono `9`, sino [`principal-blanco-6`](#la-gama-principal-y-sus-blancos), y sus tonos del `6` al `9` son solo decorativos.

En las gamas de color, cada tono tiene su sitio, para que un mismo estado se vea igual en todas las pantallas. Los grises se usan por los nombres de la tabla anterior.

| Tono | Para qué |
|---|---|
| `9` | Fondo teñido: un aviso, una etiqueta o la fila seleccionada |
| `8` y `7` | Borde o adorno sobre ese fondo |
| `6` | Detalle decorativo, nunca texto |
| `5` | Botón, enlace, icono con significado y franja |
| `4` | Hover |
| `3` | Pulsado |
| `2` y `1` | Texto sobre el `9`, salvo la opción activa del menú, que va en el `5` |

El texto atenuado sobre un fondo del tono `5` está en [Jerarquía](jerarquia.md#texto-sobre-fondo-de-color).

## Grises

Son azulados, para que casen con un color principal frío, como el azul o el cian. No se usa un gris puro ni el negro, que al lado se ven sucios o duros.

## Cantidad de color

Casi todo es blanco y gris: así el color que hay se ve y significa algo.

- El color principal va en la acción primaria, lo activo, lo seleccionado y los [iconos en una caja](iconos-e-imagenes.md#en-una-caja) de la cabecera y de los títulos. Sin él, la pantalla queda toda igual y no se ve dónde se está.
- Rojo, ámbar (la gama `amarillo`) y verde, solo con su significado, nunca de adorno.
- Si hay más de un color llamativo en una pantalla, sobra alguno.

![Movimientos de una cuenta: mal, con cinco colores; bien, en blanco y gris, con el color principal para las acciones y el rojo solo en el texto de «Bloquear tarjeta»](assets/color-cantidad.png)

## Contraste

Se cumple WCAG AA.

| Qué | Contraste mínimo |
|---|---|
| Texto | 4,5:1 |
| Texto de 24px, o de 18,66px en negrita | 3:1 |
| Bordes de campo e iconos con significado | 3:1 |

Combinaciones comprobadas. Cualquier otra se comprueba antes de usarla.

| Texto | Fondo | Contraste |
|---|---|---|
| `gris-1` | `gris-9` / `blanco-1` | 13,5 / 14,8 |
| `gris-3` | `gris-9` / `blanco-1` | 5,9 / 6,5 |
| `gris-5` (solo bordes, iconos y desactivado) | `gris-9` / `blanco-1` | 3,3 / 3,7 |
| `blanco-1` | `azul-5` / `azul-4` | 6,7 / 8,9 |
| `blanco-1` | `cian-5` / `cian-4` | 5,4 / 7,0 |
| `blanco-1` | `naranja-5`, `rojo-5`, `verde-5` y `amarillo-5` | de 5,3 a 5,5 |
| Tono `2` de una gama de color | Tono `9` de la misma | más de 9 |
| Tono `5` de una gama de color | Tono `9` de la misma | de 4,8 a 6,0 |
| `azul-9` | `azul-5` | 6,0 |
| `azul-8` | `azul-5` | 4,4: solo vale en texto grande |
| `cian-5` | `cian-blanco-6`, y al revés | 4,7 |
| `cian-4` | `cian-blanco-6` | 6,2 |

## No depender solo del color

Hay quien no distingue el rojo del verde: además del color hay siempre un signo, un icono o una palabra.

- Un ingreso es «+120,00 €» y un gasto «−35,50 €», no solo verde y rojo.
- Un estado lleva su palabra («Pendiente»), y un error, su texto.
- En un gráfico, los tonos claros y oscuros de una gama se distinguen mejor que varios colores.

![Ingresos y gastos: mal, diferenciados solo por el verde y el rojo; bien, además con su signo](assets/color-signo.png)
