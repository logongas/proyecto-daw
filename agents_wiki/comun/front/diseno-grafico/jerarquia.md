---
description: "Cómo se hace que en una pantalla destaque lo importante: peso y color antes que tamaño, texto sobre color, etiquetas de los datos, títulos, iconos y líneas"
---

# Jerarquía

## Qué destaca

Antes de dar estilo, ordena lo que hay en la pantalla: **una** cosa principal, unas pocas secundarias y el resto. Cada nivel se ve distinto, para que se sepa dónde mirar primero.

- Si lo principal no destaca, atenúa lo demás en vez de agrandarlo: así todo sigue cabiendo.
- En un menú, las opciones inactivas van en `texto-secundario`, para que se vea cuál es la activa: texto e icono en `principal-5` y peso 600, sobre `principal-blanco-6` y con su [franja](profundidad.md#franja-de-color).
- El menú y la cabecera van en blanco (`superficie`) y el contenido sobre el [fondo de la página](profundidad.md#luz) (`fondo`): así se distingue el marco, que no cambia, de lo que se viene a ver.
- Solo hay un botón primario: las demás acciones pesan menos, para que se vea cuál es la esperada.

![Tabla de existencias: mal, con todo igual y todos los botones primarios; bien, con el nombre en 600, la referencia debajo en secundario y un solo botón primario](assets/jerarquia-tabla.png)

## Peso y color antes que tamaño

Para distinguir dos textos hay tres colores y dos pesos. Subir de tamaño es lo último, porque desplaza todo lo demás.

| Token `--mlt-sys-color-` | Para qué |
|---|---|
| `texto` | Lo que se viene a leer: datos y títulos |
| `texto-secundario` | Lo que acompaña: referencias, fechas, ayudas y etiquetas |
| `texto-deshabilitado` | Solo lo que no se puede usar: en otro sitio parece desactivado |

| Token `--mlt-sys-font-weight-` | Peso | Para qué |
|---|---|---|
| `1` | 400 | Texto normal |
| `2` | 600 | Lo que destaca: títulos, el nombre de cada fila, botones |

Nunca un peso menor de 400, que en pequeño se lee mal: para atenuar, color.

![Tarjeta de un sillón: mal, con todo grande; bien, ordenada con peso y color](assets/jerarquia-tarjeta.png)

## Texto sobre fondo de color

Sobre un fondo de color, el texto atenuado es un tono muy claro del mismo color: `principal-blanco-6` sobre `principal-5` (en cian, 4,7:1) y, en los demás colores semánticos, el tono 9 sobre el 5. Ni gris ni blanco translúcido, que parecen desactivados. El tono 8 no vale: no llega a AA en texto normal.

![Cabecera de cuenta en el color principal: mal, con el nombre y el IBAN en gris; bien, en principal-blanco-6](assets/jerarquia-sobre-color.png)

## Etiquetas de los datos

Una etiqueta compite con el dato, así que primero se intenta quitar.

- Sobra si el dato se entiende solo (un correo, un IBAN, un importe).
- Sobra si puede ir en la frase: «quedan 12 mesas» y no «Existencias: 12».
- Si hace falta, va pequeña (`font-size-1`) y en `texto-secundario`, con el dato en `texto`.
- En una ficha técnica es al revés, porque se busca por la etiqueta («Fondo», «Alto»): la etiqueta en `texto` y el dato atenuado.

Nada de esto vale para los campos de un formulario, que siempre llevan su etiqueta.

## Títulos

El nivel `h1`-`h6` es para la estructura del documento; el tamaño se elige aparte, según cuánto tiene que destacar. El reset iguala los seis niveles, así que el tamaño y el peso los da el componente.

Un título de sección suele ser un rótulo de 16px (`font-size-3`) en 600, no un cartel: lo que importa es el contenido que tiene debajo.

## Iconos y líneas

- Un icono macizo pesa más que el texto de al lado: va en `--mlt-sys-color-icono`, más claro, para igualarlos.
- Una línea que casi no se ve se engorda a 2px (`--mlt-sys-width-2`) antes que oscurecerla: se distingue sin endurecer la pantalla.
