---
description: Deja en el banco los tokens, el tema de Material y el botón como componente, y en la wiki el tema estilos/ con sus ejemplos.
---

# Fase 1 · Base de estilos y botón

Al acabar, el banco usa la letra, los colores, las esquinas y las sombras del sistema, cada botón dice su importancia y la wiki explica cómo se escribe el SASS/CSS. Los demás componentes aún conservan sus clases y medidas: funcionan, porque `--mat-sys-*` apunta ya a nuestros tokens.

- [✅] Montar src/styles del banco con los tokens de sistema y el tema de Material
  En `banco/front/src`, sustituye `styles.scss` y las seis carpetas de `styles/` por el código de [tareas/valores.md](tareas/valores.md#código). Cada carpeta lleva su `_index.scss` con `@forward` de sus ficheros; el de `s04_components` queda vacío cuando el botón sea un componente, así que en esta tarea conserva todavía `_boton.scss` y lo carga desde su `_index.scss`, cambiando sus variables `v.$espacio-*` por tokens `--mlt-sys-padding-*`.
  Desaparecen `_components.scss`, `_flex.scss`, `_global.scss` y las variables `$espacio-*`. En `src/index.html`, cambia Roboto por `Inter:wght@400;600` en el enlace de Google Fonts y deja los iconos como están.
  Está hecho cuando `just build` y `just test-offline-fast` pasan y, en el navegador, `--mat-sys-primary` vale lo mismo que `--mlt-sys-color-principal-5` y la letra es Inter.

- [✅] Añadir los globales de color y tipografía y el layout por columnas
  En `banco/front/src/styles`, con bucles sobre las variables de `s01_utilities`, como `_g-espaciado.scss`:
  `s06_global/_g-color.scss` (`g--color-<color>` y `g--background-color-<color>` para los semánticos con sus nueve tonos y para los de un solo uso, no para los físicos) y `s06_global/_g-tipografia.scss` (`g--font-size-N`, `g--font-weight-N`). Cada clase cambia una sola propiedad, con un token y `!important`.
  `s05_layouts/_l-columns.scss`: `l-columns` con `display: grid`, `gap: var(--mlt-sys-margin-5)` y los modificadores `l-columns--1` a `--4`, y `l-columns__area--span2`. Un layout solo coloca: ni colores ni letra.
  Añádelos a los `_index.scss`. Está hecho cuando `just build` pasa sin avisos de tamaño y las clases salen en el CSS generado.

- [✅] Convertir el botón en un componente de Angular con función, importancia y tamaño
  En `banco/front/src/app/shared/ui/componentes/boton/`, sustituye la directiva por `boton.ts` y `boton.scss` del [anexo](tareas/valores.md#código): selector `button[boton], a[boton]`, `ViewEncapsulation.None`, clases en el `host` y entradas `funcion` (`normal`), `importancia` (`primaria`) y `size` (`m`), con esos valores por defecto. Añádele el comentario de clase que llevan los demás componentes.
  En el `.scss`, las variables `--boton-*` son los tokens de diseño y `--boton-privateState-*` el estado: un modificador solo cambia el estado.
  Borra `s04_components/_boton.scss` y deja vacío su `_index.scss`. En `angular.json`, sube `anyComponentStyle` a `8kB` de aviso y `12kB` de error.
  Escribe `boton.spec.ts`: clases por defecto, clases de cada función, importancia y tamaño, que funciona en un `<a>` y que conserva las clases que ya tuviera la etiqueta.
  Los botones se quedan sin estilo hasta la tarea siguiente: está hecho cuando `just build` y su test pasan.

- [✅] Importar el botón donde se usa y dar a cada uno su importancia y su orden
  En `banco/front/src/app`, añade `Boton` a los `imports` de estos componentes y cambia sus plantillas:
  `portada`: «Hazte cliente» primaria y «Entrar» secundaria. `login`: «Cancelar» terciaria y «Entrar» primaria. `trabajador-listado`: «Nuevo trabajador» primaria.
  `trabajador-detalle`: primero «Borrar» (solo en edit), terciaria peligrosa y con la clase `l-flex__area--al-inicio`; después «Cancelar», terciaria, y «Guardar», primaria. El contenedor lleva `l-flex l-flex--final`.
  `confirmacion`: «Cancelar» terciaria y «Aceptar» primaria. Añade a `ConfirmacionService.open` una opción `funcion?: 'normal' | 'peligrosa'`, por defecto `normal`, que llega a «Aceptar», y pásale `peligrosa` al borrar un trabajador.
  Escribe la importancia también en las primarias, aunque sea el valor por defecto. Actualiza el orden en `trabajador-detalle.spec.ts` (`['Borrar', 'Cancelar', 'Guardar']`, y revisa los clics por índice) y añade a `confirmacion.spec.ts` que «Aceptar» lleva la clase de función peligrosa cuando se pide.
  Añade el test del final del [anexo](tareas/valores.md#test-que-detecta-un-boton-sin-importar) como `boton-importado.spec.ts`, junto al botón, con `@types/node` instalado con `pnpm add -D` y `"node"` en `tsconfig.spec.json`. Comprueba que sabe fallar: quita un `import`, míralo en rojo y vuelve a ponerlo.
  Está hecho cuando `just test-offline-fast` pasa.

- [✅] Crear los ejemplos del tema estilos y quitar el botón de los del CRUD
  En `agents_wiki/comun/front/estilos/examples/` copia, idénticos a los del banco, `src/styles.scss`, `src/styles/` entera y `src/app/shared/ui/componentes/boton/` entera, tests incluidos.
  En `agents_wiki/comun/front/crud/examples/base/` borra `src/styles/` y `src/app/shared/ui/componentes/boton/`, y copia del banco los ficheros de `confirmacion` que han cambiado.
  En `crud/templates/` y `crud/examples/producto/`, aplica al detalle y al listado lo mismo que en el banco: importar `Boton`, importancia, función y orden, confirmación peligrosa al borrar, y los tests con el orden nuevo.
  Está hecho cuando `diff -r` no da diferencias entre cada fichero de `examples/` y el suyo del banco, y no queda ningún `<button boton>` sin su importancia en `agents_wiki/`.

- [✅] Escribir las páginas bem.md, layouts.md y globales.md del tema estilos
  En `agents_wiki/comun/front/estilos/`, con los apartados que fija el [diseño](diseno.md#tema-estilos). Páginas de los apuntes: `sistema-diseno-bem`, `sistema-diseno-layout` y `sistema-diseno-globales`.
  **bem.md**: prefijos `c-` (se ve), `l-` (solo coloca) y `g--` (global). `bloque__elemento--modificador`. Una sola clase de bloque o elemento por etiqueta, más sus modificadores; la excepción es el área de un layout, que puede ser a la vez un componente. Un fichero por bloque, con `&__` y `&--` anidados. El nombre dice qué pieza es y no qué contiene: `c-dato__valor` y no `c-saldo__euros`; la prueba es cambiar el texto y ver si el nombre aún vale. Dos elementos con casi el mismo CSS son uno con un modificador. Los ejemplos, del banco.
  **layouts.md**: solo posición y tamaño de las áreas; padre `l-x` y áreas `l-x__area`, optativas si no aportan nada. Tabla de `l-flex` y `l-columns` con sus modificadores. Es un fichero de `s05_layouts` si basta con clases, y un componente de `shared/ui/layout` si lleva plantilla propia, como `mlt-pagina`; nunca las dos cosas.
  **globales.md**: una clase, una propiedad, un token y `!important`. Sirven para un ajuste suelto en una plantilla, en vez de `style=""`. Si se repite el mismo ajuste, va en el componente. Tabla de familias y su fichero.
  Está hecho cuando los ejemplos usan solo clases y tokens que existen en `estilos/examples/`.

- [✅] Escribir las páginas tokens-de-sistema.md y tokens-de-diseno.md
  En `agents_wiki/comun/front/estilos/`, con los apartados del [diseño](diseno.md#tema-estilos). Página de los apuntes: `sistema-diseno-tokens`.
  **tokens-de-sistema.md**: toda propiedad con un valor elegible usa un token; valen a mano `0`, `100%`, `auto`, `transparent` y las proporciones de un grid. Tabla de familias con su forma y su rango: la de «Escalas» del [anexo](tareas/valores.md#escalas) más los colores. Tres clases de color: físicos (`azul-5`), que no se usan en ningún componente; semánticos con nueve tonos (`principal-5`), y de un solo uso (`texto`, `superficie`). Se generan con mapas en `_variables.scss` y bucles en `_system-tokens.scss`. Para añadir un valor se cambia el mapa, y las clases globales salen solas. Una aplicación cambia su color en `$colores-semanticos`, en la clave `principal`.
  **tokens-de-diseno.md**: `--<bloque>-<propiedad>` al principio del bloque, cada uno con un único valor, que es un token de sistema. `--<bloque>-privateState-<propiedad>` es el estado: si el valor depende de un modificador, es estado. Un modificador solo cambia el estado y las propiedades CSS solo leen estado y tokens. Hover y pulsado son tokens de la paleta (tonos 4 y 3), no `brightness()` ni `color-mix()`; el modificador de función deja preparado su color de hover. En Angular, clases en el `host` con un `computed`; `ViewEncapsulation.None` solo si el componente es un atributo sobre una etiqueta de otro. Desde fuera se cambian los tokens de diseño, nunca el estado. El ejemplo es el botón.
  No copies el `boton.scss` entero: enlaza el de `examples/` y enseña trozos.

- [✅] Escribir la página material.md
  En `agents_wiki/comun/front/estilos/material.md`. Página de los apuntes: `angular-material-tokens`.
  Equivalencias: token de sistema, de diseño, cómo se cambia uno y cómo se cambia todo, en nuestro sistema y en Material.
  Tabla de qué `--mlt-sys-*` va a cada `--mat-sys-*`, sacada de `_sistema.scss`: colores, tipos de letra (`headline-medium` es el título de página; `title-large`, el de diálogo; `body-large`, el texto y los campos; `body-medium`, las celdas; `body-small`, la ayuda), sombras y esquinas.
  Un fichero por componente de Material, con su `mat.<componente>-overrides` y solo tokens. Tabla de los que hay y qué cambian.
  Avisos: la paleta de `mat.theme` no se ve; `mat.theme-overrides` ignora sin avisar un nombre que no existe; un token de Material que no está en la documentación se busca en `node_modules/@angular/material/<componente>/_m3-<componente>.scss`.
  Prohibido: estilar `.mdc-*` y `.mat-mdc-*`, y poner valores literales en un override.

- [✅] Escribir el TEMA.md y el ADR.md del tema estilos
  En `agents_wiki/comun/front/estilos/`. Páginas de los apuntes: `sistema-diseno-estructura-carpetas` y `sass`.
  **TEMA.md**: índice de todos los ficheros; la regla de dónde va cada estilo, con el número de su ADR; tabla de las seis carpetas con qué lleva cada una y cómo se llaman sus ficheros (`_l-*.scss`, `_g-*.scss`, `_<componente>.scss` en `material/`); el orden de `styles.scss` y por qué el tema va ahí; `_index.scss` con `@forward`, y cómo importa un componente `s01_utilities` con `@use` si necesita una variable de SASS; el reset, con su ADR; y los pasos para una aplicación nueva: copiar `examples/src`, elegir la gama de `principal`, poner Inter y los iconos en `index.html`, subir `anyComponentStyle` e instalar `@types/node`.
  **ADR.md**: los dos ADR de [Documentación](tareas.md#documentación), con el formato de `k-wiki`.

- [✅] Comprobar que todo funciona
  Pasa `just build`, sin avisos de tamaño, y `just test-offline-fast`. Arranca con `just start`, mira la URL con `just info` y recorre portada, login (también con los campos vacíos), listado, detalle nuevo y editar, y la confirmación de borrar.
  Comprueba que la letra es Inter, que hay una sola primaria por pantalla o diálogo, que «Borrar» es rojo y está a la izquierda, que «Aceptar» es rojo al borrar, que se ven el hover y el foco con el teclado, y que no hay errores en la consola. Para la aplicación al acabar.

- [✅] Actualizar la wiki
  `comun/front/arquitectura.md`: `## styles/` queda en un párrafo que enlaza a `estilos/TEMA.md`; se quita la excepción de los botones y el botón entra en la tabla de componentes, con sus tres entradas; se corrigen el paso de `ng add` y la fila de `src/styles.scss`, porque el tema va ahí; el ancho y la separación de los diálogos; y las fuentes de `index.html`.
  `comun/front/crud/TEMA.md`: el tema `estilos/` entra en lo que hay que tener antes, sale `_boton.scss`, y los botones del listado y del detalle llevan importancia, función y orden.
  `banco/front/diseno-grafico.md` y `banco/front/arquitectura.md`: cuentan lo que hay ahora (letra, colores, botones y carpetas de `styles`).
  `banco/dominio/pantallas/trabajadores.md`: el orden «Borrar», «Cancelar», «Guardar».
  `index.md`: línea nueva de `estilos/TEMA.md` y la errata `si#` de la primera línea. Revisa que cada `description` cambiada es igual en su índice y que no queda ningún enlace a los ficheros borrados.
