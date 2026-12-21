---
description: "Colores, tipografía, disposición y estilo de las pantallas"
---

# Diseño gráfico

El diseño gráfico propio del banco está **pendiente**: hoy es un prototipo con el tema de Material 3 por defecto, y esta página cuenta cómo se ve ahora. Cuando se haga, seguirá la estructura de estilos de la [arquitectura común del front](../../comun/front/arquitectura.md). Cómo están repartidos los estilos en `banco/front/src/styles/` lo cuenta la [arquitectura del front](arquitectura.md#diseño-gráfico).

## Colores y tipografía

- Tema claro (`color-scheme: light`) de `mat.theme` en `src/styles/s02_vendor/material/_sistema.scss`: paleta `azure` como primaria y `blue` como terciaria, densidad `0`. No hay `*-overrides`: los colores son los que genera Material.
- El fondo de la página es `--mat-sys-surface` y el texto `--mat-sys-on-surface`, con la tipografía `body-medium`.
- Letra Roboto (300, 400 y 500) e iconos Material Symbols Outlined, cargados de Google Fonts en `src/index.html`.
- Los títulos de página (`mlt-titulo tamanyo-xl`) usan `headline-medium`; el título de la cabecera del panel, `title-large`. Las notas de ayuda (la de la contraseña en el detalle del trabajador) van en `body-small` y `--mat-sys-on-surface-variant`.

## Disposición

- **Páginas** (`mlt-pagina`): todo en una columna, alineado a la izquierda, con `1.5rem` de margen y `1rem` entre bloques. Lo mismo vale para la portada, el login y las pantallas del panel.
- **Panel**: la cabecera (`mat-toolbar`) arriba a todo el ancho y, debajo, el menú lateral de `14rem`, siempre visible, y la zona central. Ocupa toda la altura de la ventana. No hay versión móvil.
- **Login**: el formulario tiene como mucho `28rem` de ancho.
- **Diálogos**: el detalle de un CRUD mide `32rem` de ancho y la confirmación `480px`, los dos con un máximo de `90vw`. El título y la × van en la misma línea.
- **Tablas** (`mlt-tabla`): a todo el ancho; la columna destacada (en trabajadores, el nombre) va en negrita `500` y las filas que se pueden pulsar se marcan con `--mat-sys-surface-container-low` al pasar el ratón.
- **Mensajes** (`mlt-mensajes`): un recuadro con esquinas de `8px` y fondo `--mat-sys-surface-container`; el icono de cada mensaje es del color de error, terciario o primario según sea un error, un aviso o una información.

## Botones y opciones desactivadas

- Todos los botones son `<button boton>` y se ven igual, también «Cancelar»: una píldora de `40px` de alto y radio `20px` con el color primario y el texto en `label-large` (`src/styles/s04_components/_boton.scss`). Desactivados (como «Hazte cliente» y «Entrar» de la portada) son grises, con los porcentajes de Material (12 % de fondo y 38 % de texto).
- Las opciones desactivadas del menú lateral se ven con opacidad `0.38` y no reaccionan al ratón.
