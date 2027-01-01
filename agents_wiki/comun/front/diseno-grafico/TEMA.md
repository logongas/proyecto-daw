---
description: "Cómo se tienen que ver las pantallas de cualquier aplicación y qué valor se usa en cada caso: el carácter, qué cambia cada aplicación, cómo se diseña una pantalla, jerarquía, espaciado, tipografía, color, profundidad, botones, formularios, tablas, diálogos, estados, iconos e imágenes, y el repaso final de una pantalla"
---

# Diseño gráfico

## Índice

| Fichero | Qué contiene |
|---|---|
| [jerarquia.md](jerarquia.md) | Cómo se hace que en una pantalla destaque lo importante: peso y color antes que tamaño, texto sobre color, etiquetas de los datos, títulos, iconos y líneas |
| [espaciado.md](espaciado.md) | Cuánto espacio se deja y cuánto ocupa cada bloque: la escala, cómo se agrupa, cuándo se admite una pantalla densa, los anchos máximos y la alineación |
| [tipografia.md](tipografia.md) | Qué letra se usa, qué tamaño y peso lleva cada texto, el interlineado, el largo de línea, la alineación de textos y números, las mayúsculas y los enlaces |
| [color.md](color.md) | Qué colores hay y para qué es cada uno: las gamas y cómo se añade otra, los colores semánticos, qué tono va en cada sitio, los grises, cuánto color se usa, el contraste y no depender solo del color |
| [profundidad.md](profundidad.md) | Cómo se ve qué está encima de qué y cómo se separan las zonas: la luz, las cinco sombras, los fondos, cuándo se usa un borde, la franja de color, las esquinas y las transiciones |
| [botones.md](botones.md) | Cómo se ven y cuál se usa en cada caso: las nueve combinaciones de importancia y función, una sola primaria, las acciones destructivas, el orden, los tamaños, los estados y el texto |
| [formularios.md](formularios.md) | Cómo se ven y se ordenan los formularios: el campo con su etiqueta, ayuda y foco, los grupos y anchos, los datos de solo lectura y las opciones en tarjetas |
| [tablas.md](tablas.md) | Cómo se ven las tablas: cabecera, líneas y alto de fila, qué columna destaca, cuándo van dos datos en una celda, importes, estados, celdas vacías y filas que se pulsan |
| [dialogos.md](dialogos.md) | Cómo se ven los diálogos: su aspecto, los dos anchos, el orden de los botones y la confirmación de un borrado |
| [estados.md](estados.md) | Cómo se ve lo que no es el contenido normal: una pantalla sin datos o sin resultados, la espera, los mensajes, las etiquetas de estado y lo desactivado |
| [iconos-e-imagenes.md](iconos-e-imagenes.md) | Cómo se usan los iconos y las fotos: tamaños y color de un icono, el icono dentro de un círculo o de una caja, proporción, recorte y contorno de las fotos de productos y el texto sobre una foto |
| [ADR.md](ADR.md) | Por qué los colores base cumplen WCAG AA con texto blanco, una aplicación solo cambia su color principal y ese color tiene una gama de blancos aparte |
| [assets/](assets/color-gamas.png) | Las imágenes de las páginas: el HTML de cada una, su captura PNG y los estilos compilados que comparten |
| [scripts/](scripts/capturar.sh) | `capturar.sh`, que rehace las capturas desde los HTML, e `imagenes.scss`, los estilos de esos HTML |

Cómo se escribe en el código lo que aquí se decide está en el tema [Estilos](../estilos/TEMA.md).

## Carácter

Las aplicaciones son sobrias: fondo gris azulado muy claro, superficies blancas, un color de acento, letra neutra y esquinas de 6px.

Los textos son claros y directos, tratan de tú y dicen qué ha pasado y qué hacer, sin exclamaciones ni bromas: es dinero de otros.

## Solo valores del sistema

Si un valor no está en una escala, no se usa, para que todas las pantallas salgan iguales. Si de verdad hace falta, se añade a la escala y vale para todos.

## Qué cambia cada aplicación

Solo la gama de `principal` y la de sus blancos (`principal-blanco`), que cada aplicación dice en su propia página ([ADR-02](ADR.md#adr-02--una-aplicación-solo-cambia-su-color-principal)). Todo lo demás es común.

## Cómo se diseña una pantalla

1. Empieza por la tarea, no por el menú ni la cabecera: qué datos y qué acción hacen falta, por ejemplo, para una transferencia.
2. Primero sin color, solo con espacio, peso y tamaño: así la jerarquía no depende del color.
3. Haz lo mínimo que sirva, míralo funcionando y corrígelo.
4. No dibujes nada que no funcione todavía, salvo que la especificación lo pida desactivado.

## Repaso final

Antes de dar por hecha una pantalla:

- ¿Se ve de un vistazo qué es lo principal? [Qué destaca](jerarquia.md#qué-destaca).
- ¿Hay una sola primaria? [Una sola primaria](botones.md#una-sola-primaria).
- ¿Hay más espacio entre grupos que dentro? [Agrupar](espaciado.md#agrupar).
- ¿Algún bloque es más ancho de lo que necesita? [Anchos](espaciado.md#anchos).
- ¿Las cantidades van a la derecha? [Alineación del texto](tipografia.md#alineación-del-texto).
- ¿Sobra algún color o algún borde? [Cantidad de color](color.md#cantidad-de-color) y [menos bordes](profundidad.md#menos-bordes).
- ¿Se entiende sin color? [No depender solo del color](color.md#no-depender-solo-del-color).
- ¿Todos los valores son tokens? [Solo valores del sistema](#solo-valores-del-sistema).
- ¿Qué se ve vacía, cargando y con error? [Vacío](estados.md#vacío), [cargando](estados.md#cargando) y [mensajes](estados.md#mensajes).
- ¿Se maneja con el teclado y se ve el foco? [Estados de los botones](botones.md#estados), [campos](formularios.md#campos) y [filas que se pulsan](tablas.md#filas-que-se-pulsan).
