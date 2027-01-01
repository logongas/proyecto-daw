---
description: "Cómo se ven las tablas: cabecera, líneas y alto de fila, qué columna destaca, cuándo van dos datos en una celda, importes, estados, celdas vacías y filas que se pulsan"
---

# Tablas

Cómo se escribe en el código está en el tema [Estilos](../estilos/TEMA.md).

## Aspecto

La tabla va sobre `--mlt-sys-color-superficie`, con [sombra](profundidad.md#sombras) 2 (`--mlt-sys-shadow-2`) y sin borde.

| Qué | Cómo |
|---|---|
| Cabecera | 12px (`font-size-1`) en 600 y `texto-secundario`, discreta: lo que importa son los datos |
| Entre filas | Una línea de 1px (`width-1`) en `--mlt-sys-color-borde` |
| Entre columnas | Ninguna línea: la alineación ya las separa |
| Fondo de las filas | Uno solo, sin alternar dos colores ni hacer rejilla, que compiten con los datos |
| Alto de fila | 52px. 40px si se decide que sea [densa](espaciado.md#aire) |

## Columnas

- Destaca **una**, la que identifica la fila, en 600. Las demás, en 400 ([qué destaca](jerarquia.md#qué-destaca)).
- Dos datos que se leen juntos, sin necesidad de ordenar por uno de ellos, van en una celda: el nombre arriba y el IBAN debajo, en 12px (`font-size-1`) y `texto-secundario`. Mejor cuatro columnas con jerarquía que siete iguales.
- Las cantidades, a la derecha, con su cabecera también a la derecha ([alineación](tipografia.md#alineación-del-texto)).
- El estado es una [etiqueta](estados.md#etiquetas-de-estado), para encontrarlo de un vistazo.
- Una celda sin dato lleva «—»: vacía parece que no ha cargado.

![Cuentas de un banco: mal, con seis columnas iguales y dos botones de color en cada fila; bien, con cuatro columnas, el titular en 600 con el IBAN debajo, el estado como etiqueta, el saldo a la derecha y un icono de acciones](assets/tablas-cuentas.png)

## Filas que se pulsan

Se pulsa la fila entera, que es más fácil de acertar que un botón:

| Estado | Cómo se ve |
|---|---|
| Ratón encima | Cursor de mano y fondo `--mlt-sys-color-fondo` |
| Foco con teclado | Contorno de 2px (`width-2`) |

Si además hay acciones por fila, van a la derecha y son [botones](botones.md#tamaños) terciarios de tamaño `s` o un icono. Nunca un botón primario repetido en cada fila, porque solo hay [una primaria](botones.md#una-sola-primaria) por pantalla.
