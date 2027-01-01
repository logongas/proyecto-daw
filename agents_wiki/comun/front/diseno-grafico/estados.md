---
description: "Cómo se ve lo que no es el contenido normal: una pantalla sin datos o sin resultados, la espera, los mensajes, las etiquetas de estado y lo desactivado"
---

# Estados

Cómo se escribe en el código está en el tema [Estilos](../estilos/TEMA.md).

## Vacío

Es lo primero que ve quien estrena la aplicación, así que se diseña: una tabla con solo la cabecera parece un fallo.

En el sitio de la tabla y centrado va, de arriba abajo:

1. Un icono [dentro de un círculo](iconos-e-imagenes.md#tamaños) gris: `--mlt-sys-color-icono` sobre `--mlt-sys-color-fondo`.
2. Una frase con lo que falta, en 600: «Todavía no hay órdenes de fabricación».
3. Otra con para qué sirve, en `texto-secundario`.
4. El botón [primario](botones.md#una-sola-primaria) para crear lo primero.

Se esconden la cabecera de la tabla, los filtros y el otro botón «Nuevo...»: no hay nada que filtrar y dos botones iguales sobran.

![Órdenes de fabricación sin ninguna: mal, con los filtros y una tabla que solo tiene la cabecera; bien, con un icono, qué falta, para qué sirve y el botón «Nueva orden»](assets/estados-vacio.png)

**Sin resultados** en una búsqueda es otra cosa, porque los datos existen: se dejan los filtros, se dice qué se ha buscado («No hay ninguna orden con "armario"») y se ofrece «Quitar filtros», [terciaria](botones.md#importancia-y-función).

## Cargando

- La barra de `mlt-cargando` va arriba del bloque que espera: se ve qué falta y el resto se puede seguir usando.
- No mueve lo demás ni tapa la pantalla.
- Mientras se guarda, el botón pasa a [ocupado](botones.md#estados).

## Mensajes

Todos salen en [`mlt-mensajes`](../arquitectura.md#mlt-mensajes):

| Qué | Cómo |
|---|---|
| Fondo | Tono `9` de su color (`--mlt-sys-color-error-9`) |
| [Franja](profundidad.md#franja-de-color) | A la izquierda, de 4px (`width-3`), en el tono `5` |
| Icono | En el tono `5` |
| Texto | `--mlt-sys-color-texto`, que se lee mejor que uno de color |

El color es el de su [nombre semántico](color.md#colores-semánticos): `error`, `aviso` o `informacion`. Cada uno lleva además su icono, así que [no dependen del color](color.md#no-depender-solo-del-color).

Con varias severidades, el panel toma el color de la más grave (error, después aviso y después información) y cada sección conserva su icono.

Un éxito, con `exito`, se dice solo si hay que confirmar algo que no se ve. Si el resultado ya está en la pantalla, como una fila nueva en la tabla, no hace falta mensaje.

## Etiquetas de estado

El estado de un pedido o de una cuenta es una píldora (`--mlt-sys-border-radius-2`) con letra de 12px (`font-size-1`) en 600 y un relleno de 4px en vertical y 8px en horizontal (`padding-1` y `2`). El fondo es del tono `9` y el texto del tono `2` de la misma gama: un fondo fuerte con letra blanca gritaría en cada fila.

| Estado | Color | Fondo y texto |
|---|---|---|
| «Enviado», «Activa» | Éxito | `exito-9` y `exito-2` |
| «Pendiente» | Aviso | `aviso-9` y `aviso-2` |
| «Rechazado», «Bloqueada» | Error | `error-9` y `error-2` |
| «En fabricación» | Información | `informacion-9` y `informacion-2` |
| «Cerrada» | Gris | `gris-8` y `gris-2` |

El gris usa el tono `8` porque el `9` es el fondo de la página y la píldora no se vería.

La palabra va siempre: el color solo ayuda a encontrarla.

![Lista de pedidos: mal, con etiquetas de colores fuertes y letra blanca; bien, con fondo pálido y texto oscuro del mismo color](assets/estados-etiquetas.png)

## Desactivado

- Texto e icono en `--mlt-sys-color-texto-deshabilitado`, sin hover y con el cursor normal. Los botones, como dicen sus [estados](botones.md#estados).
- No se usa `opacity`, que en los iconos y sobre un color da tonos fuera del sistema.
- Si se puede, se explica cerca por qué no está disponible: «Sin saldo suficiente».
