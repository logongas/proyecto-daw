---
description: "Cómo se ve qué está encima de qué y cómo se separan las zonas: la luz, las cinco sombras, los fondos, cuándo se usa un borde, la franja de color, las esquinas y las transiciones"
---

# Profundidad

## Luz

La luz viene de arriba: la sombra cae hacia abajo y lo que está más cerca es más claro. Así se ve la altura sin explicarla.

- La página es `--mlt-sys-color-fondo` (gris-9) y lo que está encima, `--mlt-sys-color-superficie` (blanco).
- La cabecera y el menú lateral son el marco y van en `superficie`. La zona de contenido va en `fondo`, y sobre él se ponen las tablas, las tarjetas y los formularios en `superficie`: un formulario no va suelto sobre el fondo, sino en una tarjeta o en un diálogo.
- Nada de relieves, brillos ni degradados: adornan sin decir nada.

## Sombras

La sombra se elige por la altura del elemento, no por cómo queda. Cuanto más arriba está, más desplazada y difuminada es.

| Token | Elemento |
|---|---|
| `--mlt-sys-shadow-1` | Botón primario |
| `--mlt-sys-shadow-2` | Tarjeta y tabla |
| `--mlt-sys-shadow-3` | Menú desplegable |
| `--mlt-sys-shadow-4` | Aviso flotante |
| `--mlt-sys-shadow-5` | Diálogo |

- Al pulsar un botón, pierde la sombra: parece que baja.
- Un campo no lleva sombra: no está por encima de su formulario.

![Los cinco niveles de sombra, cada uno con su elemento: botón primario, tarjeta, menú desplegable, aviso flotante y diálogo](assets/profundidad-sombras.png)

## Fondos

Para separar dos zonas, lo primero es cambiar el fondo entre `superficie` y `fondo`: separa sin añadir ninguna línea. Una zona hundida dentro de una tarjeta va en `--mlt-sys-color-fondo`.

## Menos bordes

Muchas líneas juntas compiten con el contenido. Para separar se prueba en este orden:

1. Más espacio.
2. Otro fondo.
3. Sombra.
4. Borde.

Llevan borde:

| Qué | Color |
|---|---|
| Campos | `--mlt-sys-color-borde-campo`, para que se vea dónde se escribe |
| Botones secundarios | El de su función |
| Línea entre filas | `--mlt-sys-color-borde` |
| Menú lateral, por el lado del contenido | `--mlt-sys-color-borde`, porque los dos fondos son muy claros |

Una tarjeta lleva sombra y no borde: nunca las dos cosas, porque dicen lo mismo. La excepción es la [tarjeta de opción](formularios.md#opciones-importantes) elegida, cuyo borde dice que está elegida.

![Elegir proveedor: mal, con todo rodeado de líneas; bien, con una tarjeta con sombra, cada proveedor sobre otro fondo y espacio entre ellos](assets/profundidad-bordes.png)

## Franja de color

Una línea de 4px (`--mlt-sys-width-3`) del color de acento marca lo activo o un aviso de un vistazo, sin depender solo del color del texto.

| Dónde | Lado |
|---|---|
| Opción activa del menú | Izquierda |
| Mensaje | Izquierda |
| Pestaña activa | Abajo |

Una por bloque: con varias ya no señala nada.

![Menú lateral: mal, con la opción activa marcada solo con el color principal; bien, con franja a la izquierda y fondo teñido](assets/profundidad-franja.png)

## Esquinas

- `--mlt-sys-border-radius-1` (6px) en todo: botones, campos, tarjetas y diálogos.
- `--mlt-sys-border-radius-2` (píldora), solo en las etiquetas de estado y en el círculo de un icono.
- Nunca se mezclan esquinas rectas y redondeadas: parece un descuido.

## Transiciones

Al pasar el ratón o recibir el foco, el color, el fondo y el borde cambian en 150ms (`--mlt-sys-duration-1`): se nota la respuesta sin hacer esperar. No se anima el tamaño ni la posición, que mueven lo que el usuario va a pulsar.
