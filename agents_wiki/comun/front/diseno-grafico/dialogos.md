---
description: "Cómo se ven los diálogos: su aspecto, los dos anchos, el orden de los botones y la confirmación de un borrado"
---

# Diálogos

Cómo se escribe en el código está en el tema [Estilos](../estilos/TEMA.md). El marco `mlt-dialogo`, la confirmación ya hecha y cómo se cierran, en la [arquitectura del front](../arquitectura.md).

## Aspecto

| Qué | Cómo |
|---|---|
| Fondo | `--mlt-sys-color-superficie`, y lo de detrás se oscurece para que solo cuente el diálogo |
| Sombra | `--mlt-sys-shadow-5`, la más alta ([sombras](profundidad.md#sombras)) |
| Esquinas | 6px (`--mlt-sys-border-radius-1`) |
| Relleno | 24px (`padding-5`) |
| Título | 20px (`font-size-5`) en 600, a la izquierda, con la × de cerrar a la derecha en la misma línea |
| Pie | Los botones, separados del contenido con espacio y no con una línea ([menos bordes](profundidad.md#menos-bordes)) |

Los mensajes van dentro del diálogo, junto a sus botones ([`mlt-mensajes`](../arquitectura.md#mlt-mensajes)).

## Anchos

| Para qué | Ancho máximo | Token |
|---|---|---|
| Una pregunta | 400px | `--mlt-sys-max-width-1` |
| Un formulario o un detalle | 560px | `--mlt-sys-max-width-2` |

Se fija al abrirlo, siempre con `maxWidth: '90vw'` para que quepa en una ventana estrecha: el ancho no depende del contenido. Lo que no cabe en 560px es una página y no un diálogo.

No se abre un diálogo encima de otro, salvo la confirmación.

## Botones

Abajo a la derecha, «Cancelar», terciaria, y la primaria a la derecha del todo ([orden](botones.md#orden) y [una sola primaria](botones.md#una-sola-primaria)).

## Confirmar un borrado

| Qué | Cómo |
|---|---|
| Título | La pregunta con el nombre de lo que se borra, «¿Borrar a Ana García?», para ver que es eso y no otra cosa |
| Texto | Qué se pierde y si se puede deshacer |
| Acción | Primaria peligrosa. En la pantalla desde la que se abre es terciaria ([acciones destructivas](botones.md#acciones-destructivas)) |
| Foco al abrirse | Nunca en la acción peligrosa, para que un Intro de más no borre |

Vale para cualquier acción que destruya algo, como anular un pedido. Lo que se puede deshacer fácilmente no se confirma: a fuerza de preguntar, se acepta sin leer.

![La ficha de un pedido, con «Anular pedido» discreto a la izquierda, y su confirmación: el título pregunta por el pedido, el texto dice que no se puede deshacer y «Aceptar» sale en rojo](assets/dialogos-anular.png)
