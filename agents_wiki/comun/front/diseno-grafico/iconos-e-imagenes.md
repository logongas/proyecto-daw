---
description: "Cómo se usan los iconos y las fotos: tamaños y color de un icono, el icono dentro de un círculo o de una caja, proporción, recorte y contorno de las fotos de productos y el texto sobre una foto"
---

# Iconos e imágenes

Cómo se escribe en el código está en el tema [Estilos](../estilos/TEMA.md).

## Iconos

Son de Material Symbols Outlined.

### Tamaños

| Tamaño | Token | Dónde |
|---|---|---|
| 16px | `--mlt-sys-width-4` | Dentro de un texto pequeño |
| 20px | `--mlt-sys-width-5` | Botones y mensajes |
| 24px | `--mlt-sys-width-6` | Menús y títulos |

Un icono no se amplía: está dibujado para estos tamaños y, más grande, queda tosco.

Para llenar un hueco mayor, el icono de 24px va dentro de un círculo de 48px (`width-9`, `border-radius-2`), con el icono en `principal-5` y el fondo en `principal-blanco-6` o, en otro color semántico, en sus tonos `5` y `9`. En gris son `--mlt-sys-color-fondo` e `--mlt-sys-color-icono`, como en el [estado vacío](estados.md#vacío).

![Accesos rápidos del banco: mal, con iconos ampliados que llenan la tarjeta; bien, con el icono a su tamaño dentro de un círculo teñido](assets/iconos-accesos.png)

### En una caja

El color principal tiene que verse en todas las pantallas, aunque no haya ningún botón. Lo llevan estos iconos, que dicen dónde se está:

| Icono | Caja | Color |
|---|---|---|
| Logotipo, en la cabecera | 40px (`width-8`), esquinas de 6px | `texto-inverso` sobre `principal-5` |
| Usuario, en la cabecera | Círculo de 32px (`width-7`), con el icono de 20px | `principal-5` sobre `principal-blanco-6` |
| Título de página | 40px, esquinas de 6px y `shadow-1` | `principal-5` sobre `superficie`, porque `principal-blanco-6` casi no se distingue del fondo de la página |
| Título dentro de una tarjeta | 40px, esquinas de 6px | `principal-5` sobre `principal-blanco-6` |

La caja va a 12px del texto (`margin-3`).

### Junto a un texto

- A 8px del texto (`margin-2`).
- En `--mlt-sys-color-icono`, para que [no pese más que el texto](jerarquia.md#iconos-y-líneas). En un botón y en la opción activa del menú toma el color de su texto, y en un [mensaje](estados.md#mensajes), el tono `5`.
- Con `aria-hidden="true"`: el texto ya lo dice.

### Sin texto

Lleva `aria-label`, que es lo único que dice qué hace. Solo vale si el dibujo lo entiende cualquiera, como cerrar o ver la contraseña; si no, lleva texto.

## Fotos de productos

Cada foto llega con su tamaño y su forma, y la pantalla las iguala.

- Todas con la misma proporción, 4:3 en el catálogo, y `object-fit: cover`: las tarjetas quedan alineadas y ninguna foto se deforma.
- Contorno interior de 1px (`width-1`) muy suave, `gris-1` al 10 %, para que una foto de fondo blanco no se pierda en la tarjeta. Es un `box-shadow: inset` en una capa sobre la foto (el `::after` de su contenedor), porque en la propia `<img>` queda tapado. Un borde de color compite con el mueble.
- Sin foto, un hueco de la misma proporción en `--mlt-sys-color-fondo`, con un icono de 24px en `--mlt-sys-color-icono`: la tarjeta no cambia de forma.
- El `alt` es siempre el nombre del producto. El hueco sin foto lo lleva en `aria-label`, con `role="img"`.

El color del contorno no está en los tokens: se [añade](TEMA.md#solo-valores-del-sistema) como token de un solo tono.

![Catálogo de la tienda: mal, con cada foto a su proporción, las blancas sin límite y un producto sin foto ni hueco; bien, todas recortadas a 4:3, con un contorno suave y un hueco con un icono para la que falta](assets/imagenes-catalogo.png)

## Texto sobre una foto

Solo en portadas. En el resto, el texto va debajo de la foto.

Una foto tiene zonas claras y oscuras, así que entre ella y el texto va un velo de `gris-1` al 60 % y el texto en `--mlt-sys-color-texto-inverso`. Sobre lo más claro de una foto el blanco se queda en 4:1: el texto es de 24px o más (`font-size-6`), que es lo que [admite ese contraste](color.md#contraste).

El color del velo se añade como token de un solo uso cuando haga falta.
