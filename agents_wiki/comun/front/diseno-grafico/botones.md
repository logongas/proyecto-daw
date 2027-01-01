---
description: "Cómo se ven y cuál se usa en cada caso: las nueve combinaciones de importancia y función, una sola primaria, las acciones destructivas, el orden, los tamaños, los estados y el texto"
---

# Botones

Cómo se escribe el componente botón está en el tema [Estilos](../estilos/TEMA.md).

## Importancia y función

Se eligen por separado.

La **importancia** dice cuánto queremos que se pulse:

| Importancia | Aspecto |
|---|---|
| Primaria | Fondo de color |
| Secundaria | Borde y texto |
| Terciaria | Solo texto |

La **función** dice qué clase de acción es:

| Función | Qué acción | Color `--mlt-sys-color-` |
|---|---|---|
| Normal | Cualquiera que no sea de las otras dos | `principal` |
| Alternativa | Una acción especial que se quiere destacar, muy de vez en cuando | `alternativo` |
| Peligrosa | Destruye algo | `peligroso` |

**Sin decir nada, un botón es primario y normal**: todos los demás tienen que decirlo.

```html
<button boton importancia="secundaria">Descargar extracto</button>
<button boton importancia="terciaria" funcion="peligrosa">Vaciar carrito</button>
```

![Las nueve combinaciones: tres importancias por tres funciones](assets/botones-tabla.png)

## Cuál elegir

| Acción | Importancia | Función |
|---|---|---|
| «Hacer transferencia», «Pagar pedido» | Primaria | Normal |
| «Descargar extracto», «Seguir comprando» | Secundaria | Normal |
| «Cancelar», «Ver detalles» | Terciaria | Normal |
| «Vaciar carrito», «Bloquear tarjeta», en su pantalla | Terciaria | Peligrosa |
| «Vaciar carrito», «Bloquear tarjeta», en su confirmación | Primaria | Peligrosa |
| «Pedido urgente» | La que le toque por su peso en la pantalla | Alternativa |

## Una sola primaria

Como mucho hay **una** primaria por pantalla o diálogo: es la que dice qué se espera que haga el usuario ([qué destaca](jerarquia.md#qué-destaca)). Dos opciones igual de buenas son dos secundarias.

![Ficha de un armario de la fábrica: mal, con tres botones de colores compitiendo; bien, con «Fabricar» como única primaria, «Pedido urgente» secundaria y «Retirar del catálogo» terciaria a la izquierda](assets/botones-jerarquia.png)

## Acciones destructivas

Que una acción sea peligrosa no la hace importante. En la pantalla es terciaria; el rojo fuerte se guarda para su confirmación, donde sí es la acción principal y va en primaria.

## Orden

| Dónde | Colocación |
|---|---|
| Diálogo, formulario y ficha | A la derecha, «Cancelar» y después la primaria. La destructiva, a la izquierda del todo |
| Listado | «Nuevo...» arriba a la derecha, en la línea del título |

El orden en el HTML es el mismo que se ve, para que el foco del teclado lo siga. Entre dos botones van 8px ([agrupar](espaciado.md#agrupar)).

## Tamaños

| `size` | Letra | Relleno vertical y horizontal | Cuándo |
|---|---|---|---|
| `s` | 12px (`font-size-1`) | 4 y 8px (`padding-1` y `2`) | En una fila de una tabla, o en un elemento de una lista o una tarjeta pequeña |
| `m` | 14px (`font-size-2`) | 8 y 16px (`padding-2` y `4`) | Por defecto, también en el pie de un diálogo, un formulario o una ficha, aunque vayan en una tarjeta |
| `l` | 16px (`font-size-3`) | 12 y 32px (`padding-3` y `6`) | Solo en portadas |

El relleno crece más deprisa que la letra: así un botón grande parece grande y no uno normal ampliado.

![Los tamaños s, m y l del mismo botón](assets/botones-tamanos.png)

## Estados

Los tonos son los de la gama de la función ([qué tono en cada sitio](color.md#qué-tono-en-cada-sitio)).

| Estado | Primaria | Secundaria y terciaria |
|---|---|---|
| Hover | Tono 4 | Tono 4 y fondo teñido |
| Pulsado | Tono 3, sin sombra | Tono 3 y fondo teñido |
| Foco con teclado | Contorno de 2px (`width-2`), separado 2px | Igual |
| Desactivado | Gris, sin sombra | Gris; la terciaria, sin fondo |

El fondo teñido es `principal-blanco-6` en la función normal y el tono 9 de su color en las demás.

**Ocupado**, mientras la acción está en marcha: desactivado, para que no se pulse dos veces, y con el texto en gerundio («Guardando…»), sin que el botón cambie de sitio.

La [sombra](profundidad.md#sombras) de la primaria y la [duración de los cambios](profundidad.md#transiciones) están en Profundidad.

![Primaria, secundaria, terciaria y terciaria peligrosa en reposo, hover, pulsado, foco, desactivado y ocupado](assets/botones-estados.png)

## Texto

Un verbo que dice qué pasa al pulsar: «Guardar», no «Ok». Así se decide sin releer la pregunta. La excepción es la [confirmación](dialogos.md#confirmar-un-borrado) común, que siempre tiene «Cancelar» y «Aceptar»: la pregunta del título dice qué se acepta.
