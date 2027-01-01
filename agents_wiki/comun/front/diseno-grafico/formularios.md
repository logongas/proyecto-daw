---
description: "Cómo se ven y se ordenan los formularios: el campo con su etiqueta, ayuda y foco, los grupos y anchos, los datos de solo lectura y las opciones en tarjetas"
---

# Formularios

Cómo se escribe en el código está en el tema [Estilos](../estilos/TEMA.md). Los botones del formulario, en [Botones](botones.md#orden).

Los mensajes de validación van todos en `mlt-mensajes`, no junto a cada campo ([arquitectura del front](../arquitectura.md#mlt-mensajes)).

## Campos

| Qué | Cómo |
|---|---|
| Aspecto | `mat-form-field` con `appearance="outline"` |
| Fondo | `--mlt-sys-color-superficie` |
| Borde | 1px (`width-1`) en `--mlt-sys-color-borde-campo`, con [esquinas](profundidad.md#esquinas) de 6px |
| Foco | Borde de 2px (`width-2`) en `--mlt-sys-color-principal-5` |
| Etiqueta | Se ve siempre, también con el campo lleno. Un `placeholder` no la sustituye, porque desaparece al escribir |
| Ayuda | Debajo del campo, en 12px (`font-size-1`) y `--mlt-sys-color-texto-secundario` |

Un campo en el que se puede escribir no lleva [sombra](profundidad.md#sombras) ni fondo gris: el gris dice «no se puede».

## Agrupar campos

- 16px (`margin-4`) entre campos y 32px (`margin-6`) entre grupos ([agrupar](espaciado.md#agrupar)).
- Si hay más de un grupo, cada uno lleva un título de 16px (`font-size-3`) en 600.
- Una sola columna, para que se rellene de arriba abajo. La excepción son los datos cortos que se leen juntos: fecha de inicio y de fin, código postal y municipio.
- El ancho de un campo da una pista del dato: un código postal no ocupa lo mismo que una dirección.
- El formulario entero mide como mucho 560px (`max-width-2`, [anchos](espaciado.md#anchos)). Si la explicación de cada grupo va en una columna aparte, ese máximo es el de la columna de los campos, que siguen en una sola.

## Datos de solo lectura

Un dato que no se puede cambiar no tiene caja ni borde: la etiqueta, en 12px (`font-size-1`) y `texto-secundario`, y el dato debajo, en 16px (`font-size-3`). Es lo que pinta `mlt-campo-lectura`.

Van juntos y antes de los campos, para leer primero sobre qué se actúa. Nunca son un campo desactivado, que parece algo que en otro momento sí se podría escribir.

![Nueva transferencia: mal, con los campos a todo el ancho, sin grupos, la cuenta y el saldo como campos desactivados y dos botones iguales; bien, con la cuenta y el saldo como datos, los grupos «Destinatario» y «Pago», importe y fecha en la misma línea, el importe con el foco y «Cancelar» terciaria](assets/formularios-transferencia.png)

## Opciones importantes

Si la elección es lo principal de la pantalla (el tipo de cuenta, la forma de envío), cada opción es una [tarjeta](profundidad.md#menos-bordes) que se pulsa entera, para que se comparen de un vistazo y sea fácil acertar:

- El nombre en 600, y la explicación y el precio en `texto-secundario`.
- La elegida lleva borde de 2px en `--mlt-sys-color-principal-5`, fondo `--mlt-sys-color-principal-blanco-6` y un icono de marca, para [no depender solo del color](color.md#no-depender-solo-del-color).
- Por dentro siguen siendo botones de radio, para poder elegir con el teclado.

Para una elección menor bastan los botones de radio normales.

![Forma de envío: mal, con botones de radio sueltos y todo el texto seguido; bien, con una tarjeta por opción y la elegida con borde, fondo teñido e icono de marca](assets/formularios-opciones.png)
