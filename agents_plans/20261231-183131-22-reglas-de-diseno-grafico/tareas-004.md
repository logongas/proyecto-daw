---
description: Aplica el diseño a los componentes y pantallas del banco, renombra sus clases con c- y pone al día los ejemplos y plantillas del CRUD.
---

# Fase 4 · El banco con el estilo nuevo

Al acabar, todas las pantallas del banco siguen las reglas de la wiki, ningún componente tiene valores a mano y una aplicación nueva que copie los ejemplos sale ya con este aspecto.

En todas las tareas, `C` es `banco/front/src/app/shared/ui`. Se siguen los temas `agents_wiki/comun/front/estilos/` y `agents_wiki/comun/front/diseno-grafico/`: lee sus `TEMA.md` y la página de la pieza. En cada `.scss`:

- las clases llevan `c-` y son BEM, con un bloque por componente;
- lo que un diseñador cambiaría va en variables `--<bloque>-*` al principio, y las propiedades usan `--mlt-sys-*`, nunca `--mat-sys-*`, px ni rem;
- no se cambia ningún texto, rol, nombre accesible ni comportamiento, porque los e2e dependen de ellos.

- [✅] Pasar mensajes, etiquetas de datos y textos al estilo nuevo
  `C/componentes/mensajes`: bloque `c-mensajes`, con un modificador de la severidad más grave (`--error`, `--warning`, `--info`) que elige el color. Fondo de tono 9, franja izquierda de `width-3` e iconos en el tono 5 de `error`, `aviso` o `informacion`; relleno de 12 y 16px. La sección conserva su modificador para el color de su icono. Actualiza todos los selectores de `mensajes.spec.ts`, también la comparación exacta de `className`, y añade un test de que con un error y una información el panel es de error.
  `C/componentes/campo-lectura` (`c-campo-lectura`: etiqueta de 12px en secundario, dato de 16px), `texto` (`c-texto`: 16px, `max-width-3`) y `titulo` (`c-titulo`: 24px en `xl` y 20px si no, peso 600, icono de 24px en `icono`, descripción de 14px en secundario).
  Está hecho cuando `just test-offline-fast` pasa y en esas carpetas no queda ningún `--mat-sys-`.

- [✅] Pasar tabla, campo de edición, diálogo y página al estilo nuevo
  `C/componentes/tabla`: bloque `c-tabla`, `mat-card` con `appearance="raised"` (sombra 2 y sin borde), columna destacada en `font-weight-2`, numéricas a la derecha con `tabular-nums` y también su cabecera, y fila pulsable con fondo `fondo` en hover y contorno de 2px con el foco. La última fila, sin línea.
  `C/componentes/campo-edicion`: `appearance="outline"`, bloque `c-campo-edicion`, fondo `superficie` y esquinas del sistema en el `mat-form-field`.
  `C/componentes/dialogo`: bloque `c-dialogo`, relleno de 24px y 16px entre piezas.
  `C/dialogos/confirmacion`: ancho por defecto `var(--mlt-sys-max-width-1)` y botones a 8px.
  `C/layout/pagina`: relleno de 24px y 24px entre bloques.
  Está hecho cuando `just test-offline-fast` pasa y, en `C`, `grep -rnE '[0-9](px|rem)|--mat-sys-'` sobre `.scss`, `.html` y estilos en línea solo da lo que oculta el texto para lectores de pantalla.

- [✅] Rehacer el marco del panel: cabecera y menú lateral
  En `banco/front/src/app/shared/common`. `cabecera`: bloque `c-cabecera` sobre `superficie`, con sombra 1 para separarla del contenido, título de 20px en 600 y el nombre del usuario en 14px y secundario, a la derecha. Cambia los dos selectores de `cabecera.spec.ts`, también el de la línea 31, que con el nombre antiguo seguiría en verde sin comprobar nada.
  `main-layout`: bloque `c-main-layout` y menú de 240px (`width-10`) sobre el fondo de la página, sin caja.
  `menu-lateral`: bloque `c-menu-lateral`. La opción activa, con fondo `principal-9`, texto en 600 y franja izquierda de `width-3` en `principal-5`; las inactivas, en secundario. Las desactivadas, con el color `texto-deshabilitado` que ya pone el tema, sin `opacity` y conservando `pointer-events: none`. «Salir», alineado a la izquierda como los demás.
  Está hecho cuando `just test-offline-fast` pasa y el menú se ve bien con el ratón y con el teclado.

- [✅] Rehacer la portada, el login y las pantallas de trabajadores
  En `banco/front/src/app`. Sin `style=""` en ninguna plantilla.
  `login`: una tarjeta blanca centrada, de `max-width-1`, con sombra 2 y 32px de relleno; dentro, título, campos, mensajes y botones a la derecha.
  `portada`: contenido de `max-width-4` centrado; el título y el enlace «Acceso de trabajadores» en la misma línea, por la línea base, con el enlace como enlace discreto; el texto y los dos botones debajo.
  `trabajador-listado`: «Nuevo trabajador» en la línea del título, a la derecha. Si hace falta, `mlt-titulo` admite contenido a su derecha.
  `trabajador-detalle`: ancho `var(--mlt-sys-max-width-2)`. En `trabajador-formulario`, bloque `c-trabajador-formulario`, 16px entre campos y la nota de la contraseña a 4px de su campo, no a la misma distancia que los demás.
  Pasa después el repaso final de `diseno-grafico/TEMA.md` a cada pantalla y corrige lo que no cumpla.
  Está hecho cuando `just test-offline-fast` pasa y en `src/app` no queda ningún `--mat-sys-`, `style="` ni clase de componente sin `c-`.

- [✅] Poner al día los ejemplos y las plantillas del CRUD en la wiki
  En `agents_wiki/comun/front/crud/`. Copia del banco a `examples/base/` todos los ficheros de `shared/ui` que han cambiado. Aplica en `examples/producto/` y `templates/` lo mismo que en trabajadores: cabecera del listado, ancho del detalle, clases con `c-` (también la nota), separación de los campos y tests.
  Si `styles/` o el botón del banco han cambiado en esta fase, copia también `estilos/examples/`.
  Comprueba las plantillas: en una copia temporal del front del banco, genera un CRUD con `scripts/generar-crud.sh`, compílalo y pasa sus tests; bórrala al acabar.
  Está hecho cuando `diff -r` no da diferencias entre los ejemplos y el banco, y el CRUD generado compila y pasa.

- [✅] Comprobar que todo funciona
  Pasa `just build`, sin avisos, y `just test-offline-fast`. Arranca con `just start` y recorre portada, login vacío y con credenciales malas, inicio, listado, alta con errores, edición y borrado. Mira cada pantalla con el repaso final de la wiki, a 1280px y a 1920px de ancho, y maneja el login y el detalle solo con el teclado. No tiene que haber errores en la consola. Para la aplicación al acabar.

- [✅] Actualizar la wiki
  `comun/front/arquitectura.md` y `comun/front/crud/TEMA.md`: las medidas y estilos que aún fijan (anchos de diálogo, `gap`, `.nota`, `:host`) pasan a tokens y a enlaces a `diseno-grafico/`.
  `banco/front/diseno-grafico.md`: solo lo propio, que es su color principal (azul) y la disposición de sus pantallas; lo común, enlazado a los dos temas. `banco/front/arquitectura.md`: el diseño gráfico deja de estar pendiente, y los nombres de clases cambian.
  `wiki.md`: junto a `diseno-grafico.md`, en el árbol de cada aplicación, para qué queda: su color principal y la disposición de sus pantallas. Y la mención a los temas comunes.
  Iguala las `description` cambiadas en `banco/index.md` e `index.md`. Comprueba que los valores que dicen las páginas de `estilos/` y `diseno-grafico/` siguen siendo los del código, y que no quedan enlaces rotos en `agents_wiki/`.
