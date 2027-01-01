---
description: Tareas para revisar todo el SASS/CSS del front del banco contra la arquitectura de estilos, conseguir que stylelint detecte los mismos errores dentro de just test-offline-fast y corregirlos, con un agente principal para cada paso.
---

# Revisar los estilos del banco y vigilarlos con stylelint

Revisar todo el SASS/CSS del front del banco, sobre todo `src/styles` y el de los componentes de Angular, corregir lo que no siga la arquitectura y dejar stylelint dentro de `just test-offline-fast` para que los errores no vuelvan.

## Intención

La arquitectura de estilos está escrita en la wiki, pero nada comprueba que el código la cumpla: no hay ningún linter y solo lo ve quien revisa a mano. Ya hay incumplimientos (modificadores que cambian propiedades, valores a mano, piezas de Material estiladas desde un componente) y además la wiki se contradice en algunos puntos y se ha separado de los apuntes del módulo, que son los que mandan.

Cada vez que un agente revisa un fichero encuentra algo que el anterior no vio. Por eso se revisa en varias pasadas y, después, lo encontrado se convierte en reglas de un linter: lo que detecta una máquina se detecta siempre.

Al acabar:

- La wiki dice lo mismo que los apuntes, sin contradicciones.
- Los estilos del banco, y sus copias de la wiki, la cumplen.
- `just test-offline-fast` falla si alguien vuelve a incumplirla.
- La aplicación se ve igual que antes.

El trabajo lo hacen **tres agentes principales**, uno detrás de otro, que son las tareas 4, 5 y 6: uno busca los errores, otro hace que el linter los detecte y otro los corrige. Las demás tareas preparan el terreno o lo cierran.

## Contexto

### Los ficheros

En `banco/front/src` hay 37 `.scss` (`styles.scss`, 24 en `styles/` y 12 de componentes) y 6 componentes `.ts` con `styles:` en línea: `campo-lectura`, `texto`, `pagina`, `cargando`, `recurso` y `confirmacion`. Son **43 ficheros**. No hay `.css` ni `.sass`, ni `style=` o `[style]` en las plantillas, ni `<style>` en `index.html`.

### Las copias de la wiki

- `agents_wiki/comun/front/estilos/examples/src` (28 ficheros) y `agents_wiki/comun/front/crud/examples/base/src` (39) son idénticos, byte a byte, a los de `banco/front/src`. Son los que se copian en cada aplicación nueva. Nada comprueba que sigan iguales.
- `agents_wiki/comun/front/crud/examples/producto` y `agents_wiki/comun/front/crud/templates` no tienen equivalente en el banco. Cada uno lleva un `.scss` de formulario y plantillas HTML con clases `l-flex`.
- `agents_wiki/comun/front/diseno-grafico/assets/*.html` usa clases `l-*` y `g--*`. `scripts/capturar.sh` compila `scripts/imagenes.scss`, que carga los estilos de `estilos/examples`, en `assets/imagenes.css`. Ese CSS no se edita a mano.

### Las fuentes de las reglas

Mandan estas cinco páginas (con `&do=export_raw` se obtiene el texto original):

- [Tokens](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-tokens)
- [BEM](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-bem)
- [Globales](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-globales)
- [Layouts](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-layout)
- [Estructura de carpetas](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-estructura-carpetas)

Si BEM y Tokens chocan, manda Tokens: el ejemplo de BEM con modificadores que cambian propiedades es anterior a explicar el estado. De las páginas se toman las reglas, no los valores de las escalas ni los ejercicios.

### Stylelint

Se ha probado con una copia de los estilos en una carpeta temporal:

- `stylelint` 18.3.0 funciona con `stylelint-declaration-strict-value` 1.13.0 y con plugins propios escritos en un `.mjs` (`stylelint.createPlugin`).
- Con `customSyntax: 'postcss-angular'` (2.0.0), solo para los `.ts`, analiza el CSS de `styles:` en línea y da la línea correcta. En un `.ts` sin estilos salta `no-empty-source`: hay que desactivarla para los `.ts`.
- Todo el front tarda alrededor de 1 segundo.
- `stylelint-selector-bem-pattern` 5.0.0 pide stylelint 17, así que da un aviso de dependencia con la 18. El BEM se comprueba mejor con reglas propias.
- `stylelint-config-standard-scss` da más de 50 avisos de formato y choca con `privateState` (`custom-property-pattern`). Por eso se usa la configuración `recommended`, que no se ha llegado a probar.

### Los scripts

- `scripts/test-offline-fast.sh` pasa `mvn -q test` en el back y `pnpm exec ng test --watch=false` en el front, con `set -euo pipefail`.
- `scripts/setup.sh` instala el front con `pnpm install --frozen-lockfile`. Al ser stylelint una dependencia de desarrollo, **no hay que cambiarlo**: basta con `package.json` y `pnpm-lock.yaml`.

### Tests que dependen de clases

`boton.spec.ts`, `mensajes.spec.ts`, `cabecera.spec.ts` y `confirmacion.spec.ts` buscan clases `c-*`. Ningún test comprueba el aspecto.

## Las reglas que se aplican

Las confirmó el usuario. La tarea 2 las escribe en la wiki y a partir de ahí **la wiki es la referencia** de los agentes.

1. **Los modificadores solo cambian el estado** (`--<bloque>-privateState-*`), nunca una propiedad CSS ni un token. Vale para todo bloque `c-` y sus elementos, aunque el modificador sea sencillo (`c-tabla__celda--numerica`).
2. **Las pseudoclases de estado son modificadores**: `:hover`, `:active`, `:focus-visible` y `:disabled` solo cambian el estado. El `outline` del foco se declara en el bloque o en el elemento, con su estado por defecto.
3. **El estado tiene valor por defecto**, declarado en el bloque después de los tokens de diseño.
4. **Las propiedades de un bloque `c-` solo leen su estado y sus tokens de diseño.** Un `--mlt-sys-*` solo aparece para dar valor a un token de diseño del propio bloque. También vale para los componentes de layout, como `mlt-pagina`.
5. **Los layouts `l-` están exentos de las reglas 1 a 4**: no tienen tokens ni estado, sus modificadores cambian propiedades y leen `--mlt-sys-*`. Solo colocan.
6. **Los modificadores de `l-flex` se llaman como la propiedad y su valor.**
7. **El aspecto de Material va siempre en `s02_vendor/material/`**, con su override. Un componente no estila etiquetas `mat-*` ni quita rellenos de Material con CSS. La única excepción es usar un `mat.<componente>-overrides` en el `.scss` del componente cuando el valor depende de su estado, como en el menú lateral.
8. **Ningún valor a mano**, salvo `0`, `100%`, `auto`, `transparent` y las proporciones de un grid, a los que se suman `100vh`, los `z-index` `0` y `1`, y el patrón del texto oculto para lectores de pantalla (`1px` e `inset(50%)`). `monospace` no: tiene token.
9. **No se usa `stylelint-disable`.** Una excepción se escribe en la configuración de stylelint, con su motivo.

## Tareas

- [✅] Hacer las capturas de la aplicación antes de tocar nada
  Sirven para comprobar al final que la aplicación se ve igual, así que tienen que hacerse con el código sin cambiar.
  Mirar con `just info` si la aplicación está arrancada; si no, `just start`, y `just stop` al acabar solo si se ha arrancado aquí. No usar `just reset-database-develop`. El usuario para entrar y cómo lo hacen los tests están en `agents_wiki/banco/comun/e2e.md` y en `banco/front/e2e/`.
  Escribir en `.run/aspecto/` (no va a git) un script de Playwright que entre en la aplicación y guarde las capturas en la carpeta que se le pase, siempre con el mismo tamaño de ventana, sin animaciones y con las fuentes ya cargadas. Lanzarlo con `.run/aspecto/antes/`. Debe cubrir:
  - Login, también con el mensaje de error de una contraseña equivocada.
  - Portada, cabecera y menú lateral, con una opción activa y las desactivadas.
  - Listado de trabajadores.
  - Detalle de un trabajador en alta y en edición, y con errores de validación. No se guarda nada.
  - Diálogo de confirmación de borrado, cancelándolo.
  - Con el ratón encima y con el foco del teclado: los botones, una fila de la tabla y una opción del menú.

  Está hecho cuando el script, lanzado dos veces seguidas, da las mismas imágenes. Si algo cambia solo (una fecha, un identificador), se tapa en la captura.

- [✅] Adaptar el tema Estilos de la wiki a los apuntes
  Cargar antes el skill `k-wiki`. Leer las cinco páginas de «Las fuentes de las reglas» y escribir en `agents_wiki/comun/front/estilos/` las de «Las reglas que se aplican» de este plan. Como mínimo:
  - `tokens-de-diseno.md`: reglas 1 a 4. Quitar que el `gap` lee directamente el token de sistema, que el estado no necesita valor inicial y que `:focus-visible` añade propiedades. Corregir sus ejemplos.
  - `bem.md`: el ejemplo `&--secundario { color }` pasa a cambiar el estado. Cambiar los nombres de `l-flex`.
  - `layouts.md`: regla 5, los nombres nuevos de `l-flex` (ver la tarea siguiente) y `l-columns` de 1 a 12.
  - `globales.md`: cómo se hacen las clases `horizontal` y `vertical` y las responsivas (`@tablet`, `@desktop`, `@fulldesktop`, con el mapa `$breakpoints` y siempre después de las clases base), diciendo que se añaden cuando hagan falta y que hoy no se generan.
  - `tokens-de-sistema.md`: regla 8 con la lista completa de valores permitidos a mano, y el token `font-monospace`.
  - `material.md`: regla 7.
  - `TEMA.md`: que `_functions.scss` y `_mixins.scss` se crean cuando haya algo que poner.
  - `agents_wiki/comun/front/arquitectura.md`: la confirmación ya no usa `mat-dialog-actions { gap; padding }`, sino un override para el relleno y las clases de `l-flex` para la separación.

  No se cambian las escalas ni nada del tema Diseño gráfico. Buscar además cualquier otra frase del tema Estilos que contradiga las reglas.
  Está hecho cuando ninguna página de la wiki contradice a otra ni a las reglas de este plan. El código aún no las cumple: se corrige en las tareas siguientes.

- [✅] Adaptar la base de `src/styles` y las plantillas a los nombres nuevos
  En `banco/front/src`:
  - `_l-flex.scss`: renombrar los modificadores, cada uno con las mismas propiedades que tenía, para que nada cambie de aspecto:

    | Antes | Ahora |
    |---|---|
    | `l-flex--columna` | `l-flex--direction-column` (conserva `align-items: stretch`) |
    | `l-flex--final` | `l-flex--justify-content-flex-end` |
    | `l-flex--entre` | `l-flex--justify-content-space-between` |
    | `l-flex--junto` | `l-flex--gap-2` |
    | `l-flex__area--al-inicio` | `l-flex__area--margin-right-auto` |

  - `_l-columns.scss`: el bucle llega a 12. Se mantiene `minmax(0, 1fr)`.
  - `s01_utilities/_variables.scss` y `s03_base/_system-tokens.scss`: añadir el token `--mlt-sys-font-monospace` con la familia de la página de Tokens.
  - Cambiar los nombres en todas las plantillas del banco que los usan: `portada.html`, `trabajador-detalle.html` y `login.html`, y cualquier otra que salga al buscar.

  No se crean globales nuevos, ni `_functions.scss`, ni `_mixins.scss`. Las copias de la wiki se cambian en la tarea 8.
  Está hecho cuando no queda ningún nombre antiguo en `banco/front` y pasan `just build` y `just test-offline-fast`.

- [✅] Agente 1: buscar los errores de los estilos y anotarlos
  Este agente no revisa ficheros: lanza los subagentes, junta lo que encuentran y lo anota. **No se corrige nada en esta tarea.**

  **Lista de ficheros**: sacarla con `find`, sin fiarse de la cifra de este plan: todos los `.scss`, `.sass` y `.css` de `banco/front/src` y todos los `.ts` con `styles:`. Los `_index.scss` también cuentan.

  **Bucle**, hasta 5 pasadas. En cada una:
  1. Lanzar un subagente nuevo por cada fichero que siga en la lista. Pueden ir varios a la vez.
  2. Esperar a que acaben todos.
  3. Anotar lo nuevo, comprobando antes que es un error de verdad según la wiki y que no está ya.
  4. Quitar de la lista los ficheros en los que la pasada no ha encontrado nada nuevo.

  Se para cuando la lista queda vacía o al acabar la quinta pasada.

  **Qué se le dice a cada subagente**: que no modifique nada; la ruta de su único fichero; que lea entero el tema `agents_wiki/comun/front/estilos/` y, si es de un componente, su `.ts` y su `.html`; los errores ya anotados de ese fichero, para que busque otros; y que devuelva cada error con su línea, el código, la regla que incumple (página y apartado de la wiki) y cómo quedaría bien. Un gusto personal, sin una regla de la wiki detrás, no es un error.

  **Dónde se anota**: en `tareas/problemas_sass_css.md`, dentro de la carpeta de este plan. Es un anexo y esta tarea lo crea, aunque por lo demás no se toquen los planes. Solo escribe en él este agente, nunca los subagentes, para que no se pisen. Empieza por una cabecera YAML con su `description` y tiene:
  - Una tabla de pasadas: número, ficheros revisados y errores nuevos.
  - Un apartado por fichero con sus errores. Cada uno lleva un identificador que no cambia (`P-001`, `P-002`...), la línea, el código, la regla de la wiki, la corrección propuesta, la pasada en que salió, y los campos «Detección» y «Estado», que rellenan las tareas 5 y 6. Se empieza con «Estado: pendiente».
  - La lista de ficheros sin errores.

  Se guarda al acabar cada pasada, para no perder lo encontrado si algo se corta.
  Está hecho cuando todos los ficheros se han revisado al menos una vez, el bucle ha acabado por una de sus dos condiciones y el anexo está completo.

- [✅] Agente 2: hacer que stylelint detecte los mismos errores
  **No se corrige ningún estilo en esta tarea.** Al acabar, `just test-offline-fast` falla a propósito por los errores de stylelint; lo arregla la tarea 6.

  1. **Instalar** en `banco/front`, con `pnpm add -D`: `stylelint`, `stylelint-config-recommended-scss`, `postcss-angular` y los plugins que hagan falta, como `stylelint-declaration-strict-value`. Se commitean después `package.json` y `pnpm-lock.yaml`. Comprobar que `pnpm install --frozen-lockfile` sigue funcionando, que es lo que usa `just setup`.
  2. **Configurar** `banco/front/stylelint.config.mjs`: la configuración `recommended` y las reglas de la arquitectura, para los `.scss` y los `.ts` con estilos en línea. Cada excepción (por ejemplo `s01_utilities/_variables.scss`, donde sí van los valores) lleva un comentario con su motivo. Activar la opción que impide o avisa como error de los comentarios `stylelint-disable`.
  3. **Elegir cómo se detecta cada error** de `problemas_sass_css.md`, en este orden: una regla de stylelint, una de un plugin publicado y mantenido, o una regla propia en `banco/front/stylelint/`. Un plugin propio detecta el **tipo** de error, no un fichero o una línea concretos: está prohibido escribir reglas con nombres de ficheros o de bloques para que salga la cuenta. Los mensajes van en castellano y dicen qué hacer.
  4. **Probar cada regla propia** con `node --test`, con al menos un caso malo que detecta y uno bueno que no.
  5. **Añadirlo a `scripts/test-offline-fast.sh`**, en el front: primero los tests de las reglas propias y stylelint, y después `ng test`. El nombre de la receta y su código de salida no cambian. Cargar antes el skill `k-just`.
  6. **Comparar**: lanzar `just test-offline-fast` y cruzar lo que da stylelint con `problemas_sass_css.md`, fichero a fichero y línea a línea. Ajustar y repetir hasta que cada error anotado lo detecte una regla o esté marcado como no detectable.

  En el campo «Detección» de cada error se escribe la regla que lo detecta, o «No detectable» con el motivo. Solo es no detectable lo que depende del significado, como un nombre BEM que describe el contenido, o de mirar varios ficheros a la vez; que la regla sea difícil de escribir no vale.
  Si stylelint da un error que no estaba anotado, se mira: si es real, se añade al fichero con su identificador y «Pasada: linter»; si es un falso positivo, se ajusta la regla.
  Está hecho cuando todos los errores tienen su «Detección», todo lo que da stylelint está anotado, los tests de las reglas propias pasan y `just test-offline-fast` falla solo por stylelint. Como el script se para en stylelint, comprobar aparte que `pnpm exec ng test --watch=false` pasa.

- [✅] Agente 3: corregir los errores con un subagente por fichero
  Este agente no corrige: reparte, comprueba y anota.

  1. Lanzar stylelint y juntar, por fichero, lo que da con los errores no detectables de `problemas_sass_css.md`.
  2. Lanzar **un subagente por cada fichero con errores**, con todos los suyos. Cada uno cambia solo su fichero y, si hace falta, el `.ts` y el `.html` de su componente. Los de ficheros distintos pueden ir a la vez.
  3. Un error que obligue a tocar un fichero compartido (un override nuevo en `s02_vendor/material/` con su `@forward`, un token en `_variables.scss`) no lo hace el subagente por su cuenta: lo devuelve, y este agente encarga antes o después ese cambio a un solo subagente, sin nada a la vez.
  4. Volver a lanzar stylelint. Si quedan errores, otra vuelta con subagentes nuevos, hasta 5.

  **Qué se le dice a cada subagente**: los errores de su fichero con la regla y la corrección propuesta; que lea el tema `agents_wiki/comun/front/estilos/`; que **la aplicación tiene que verse exactamente igual**, también con el ratón encima, el foco y desactivado; que no cambie los nombres de clase que buscan los tests salvo que el error sea el propio nombre; y que no toque la configuración de stylelint, ni use `stylelint-disable`, ni relaje un test. Si cree que un error es un falso positivo, lo devuelve con el motivo.

  Un falso positivo lo decide este agente: ajusta la regla, añade su caso a los tests de las reglas y comprueba que los demás errores de ese tipo se seguirían detectando.
  En `problemas_sass_css.md`, «Estado» pasa a «Corregido» o a «Falso positivo» con su motivo.
  Está hecho cuando no queda ningún error pendiente, tampoco de los no detectables, y pasan `just build` y `just test-offline-fast`.

- [✅] Comparar las capturas de después con las de antes
  Lanzar el script de `.run/aspecto/`, sin cambiarlo, con la carpeta `.run/aspecto/despues/`, y la aplicación arrancada con el código nuevo (ver la primera tarea). Comparar cada pareja píxel a píxel y mirar las que no coincidan.
  Una diferencia de aspecto es un error de la tarea anterior: se corrige en el código, cumpliendo las reglas, y se repiten las capturas. Si el script ya no encuentra un elemento porque se ha renombrado su clase, se adapta solo ese selector.
  Si `.run/aspecto/antes/` no existe (por ejemplo, porque el plan se aplica en otra máquina), se rehace con el código del último commit anterior al plan, en una copia temporal fuera del repositorio.
  Está hecho cuando no hay diferencias, o las que quedan son solo de suavizado de letra y están explicadas en el informe, y siguen pasando `just build` y `just test-offline-fast`. Al acabar, se borra `.run/aspecto/`.

- [✅] Llevar las correcciones a las copias de la wiki
  Las aplicaciones nuevas se crean copiando estos ficheros, así que tienen que nacer bien.
  - `agents_wiki/comun/front/estilos/examples/src` y `agents_wiki/comun/front/crud/examples/base/src`: copiar encima el fichero del banco en todos los que existen en los dos sitios. Antes de copiar, mirar en git que eran idénticos al empezar el plan. Añadir los ficheros nuevos que necesiten.
  - `agents_wiki/comun/front/estilos/examples`: añadir `stylelint.config.mjs` y la carpeta `stylelint/` con sus reglas y sus tests, para copiarlos en una aplicación nueva.
  - `agents_wiki/comun/front/crud/examples/producto` y `agents_wiki/comun/front/crud/templates`: aplicar las mismas reglas a su `.scss` y los nombres nuevos de `l-flex` a sus HTML, sin estropear los marcadores de las plantillas.
  - `agents_wiki/comun/front/diseno-grafico/assets/*.html`: cambiar los nombres de `l-flex` y volver a compilar `imagenes.css` con `scripts/capturar.sh`. Las imágenes no deben cambiar. No hay que corregir `imagenes.scss` con las reglas: es el estilo de los dibujos, no de una aplicación.

  Está hecho cuando `cmp` no encuentra diferencias entre las copias y el banco, no queda ningún nombre antiguo de `l-flex` en `agents_wiki` y stylelint, con la configuración del banco, no da errores en el `.scss` de `producto`. Además, generar un CRUD con `agents_wiki/comun/front/crud/scripts/generar-crud.sh` en una copia temporal del front, y comprobar que compila y pasa stylelint.

- [✅] Actualizar la wiki
  Cargar antes el skill `k-wiki`. Aplicar lo que dice la sección «Documentación» de este plan, mirando cómo ha quedado el código de verdad. Revisar también que lo escrito en la tarea 2 sigue siendo cierto.
  Está hecho cuando cada página de esa sección está al día, los ejemplos de código del tema Estilos coinciden con los ficheros de `examples/` y las `description` que hayan cambiado son iguales en `index.md`.

## Decisiones

- **Proyecto nuevo**: no continúa el plan de la web para dirigir el desarrollo.
- **Tres agentes principales**, con un subagente por fichero al buscar y al corregir. Al corregir se eligió uno por fichero, y no uno por error, porque dos subagentes en el mismo fichero se pisan.
- **Hasta 5 pasadas, fichero a fichero**: un fichero sale del bucle cuando una pasada no le encuentra nada nuevo. Evita hasta 215 subagentes, aceptando el riesgo de perder algún error.
- **`problemas_sass_css.md` va en la carpeta del plan** y se queda en git como registro.
- **Lo que el linter no puede detectar se marca con su motivo y se corrige igual.**
- **Lo que solo ve el linter** se añade a `problemas_sass_css.md` y también se corrige.
- **Mandan las cinco páginas de los apuntes**, en sus reglas. Las escalas son las del tema Diseño gráfico.
- **Solo `stylelint-config-recommended-scss`**, que busca errores de verdad y no opina del formato. **Candidata a ADR** (`agents_wiki/comun/front/estilos/ADR.md`), junto con las reglas propias y la prohibición de `stylelint-disable`.
- **El aspecto de Material va siempre en `s02_vendor`.**
- **`monospace` pasa a token**; `100vh`, los `z-index` y el texto oculto se permiten a mano, porque no hay nada que elegir.
- **Se renombran los modificadores de `l-flex`** por propiedad y valor, y `l-columns` llega a 12.
- **Las copias de la wiki se corrigen también**, para que las aplicaciones nuevas nazcan bien.
- **Se comprueba el aspecto con capturas** de antes y de después.
- **stylelint va antes que `ng test`** en el script, porque tarda alrededor de 1 segundo.
- **No hay fases**: entre las tareas 5 y 6 `just test-offline-fast` falla a propósito, y las dos van en el mismo plan.

## Documentación

- `agents_wiki/comun/front/estilos/` (`TEMA.md`, `bem.md`, `tokens-de-diseno.md`, `tokens-de-sistema.md`, `material.md`, `layouts.md` y `globales.md`): las reglas de este plan. Lo hace la tarea 2 y lo repasa la última.
- `agents_wiki/comun/front/estilos/stylelint.md`, página nueva: qué vigila stylelint, qué regla del tema comprueba cada regla propia, lo que no puede detectar y hay que mirar a mano, cómo se lanza suelto, cómo se añade una regla con su test y dónde van las excepciones. Con su línea en el índice de `TEMA.md`.
- `agents_wiki/comun/front/estilos/TEMA.md`, «Montarlo en una aplicación nueva»: instalar stylelint, copiar su configuración y sus reglas, y añadirlo a `test-offline-fast`.
- `agents_wiki/comun/front/estilos/ADR.md`, decisión nueva:

  > **ADR-03 · La arquitectura de estilos la vigila stylelint con reglas propias**
  >
  > **Contexto:** nada comprobaba que los estilos siguieran este tema, y cada revisión a mano encontraba errores que la anterior no había visto.
  >
  > **Decisión:** stylelint se pasa en `just test-offline-fast`, con `stylelint-config-recommended-scss` y reglas propias para lo que es nuestro: tokens, estado, BEM y Material. No se usa `stylelint-disable`: una excepción va en la configuración, con su motivo.
  >
  > **Alternativas descartadas:** `stylelint-config-standard-scss`, porque casi todo lo que avisa es formato y choca con `privateState`. `stylelint-selector-bem-pattern`, porque no admite la versión actual de stylelint. Permitir `stylelint-disable`, porque es la salida fácil para callar un error.
  >
  > **Consecuencias:** una regla nueva del tema que se pueda detectar se añade también a stylelint, con su test.

- `agents_wiki/comun/front/arquitectura.md`: la separación de los botones de la confirmación (tarea 2) y los nombres nuevos de `l-flex`.
- `agents_wiki/comun/front/crud/TEMA.md`: los nombres nuevos de `l-flex` y que `just test-offline-fast` pasa también stylelint.
- `agents_wiki/banco/comun/compilar-y-arrancar.md`: qué hace ahora `just test-offline-fast`.
- `agents_wiki/banco/front/arquitectura.md`: stylelint en las versiones y herramientas del front, y dónde están su configuración y sus reglas.
- `agents_wiki/index.md`: la `description` del tema Estilos, si cambia.

## Dudas pendientes

Ninguna.

## Descartado

- **Que los modificadores sencillos cambien propiedades**: los apuntes dicen que siempre cambian el estado.
- **Leer un token de sistema en una propiedad de un `c-`**: los apuntes solo admiten estado y tokens de diseño.
- **Una excepción para `:focus-visible`**: se prefiere una sola regla para todas las pseudoclases.
- **Siempre 5 pasadas de todos los ficheros**: 215 subagentes, casi todos sin nada nuevo que encontrar.
- **Un subagente por error al corregir**: se pisan en el mismo fichero.
- **`stylelint-config-standard-scss`**: avisa sobre todo de formato y choca con `privateState`.
- **`stylelint-selector-bem-pattern`**: pide stylelint 17.
- **Silenciar errores con `stylelint-disable`**: se ajusta la regla.
- **Tokens de `z-index` y de alto**: no hay nada que elegir en ellos.
- **Cambiar `just setup`**: ya instala las dependencias del front.

## Fuera de alcance

- Cambiar las escalas o los colores, o el tema Diseño gráfico más allá de los nombres de `l-flex` en sus HTML.
- Generar ahora los globales `horizontal`, `vertical` y responsivos, y los de los ejercicios de los apuntes.
- Crear `_functions.scss` y `_mixins.scss`.
- Linters para TypeScript o HTML, y pasar `prettier`.
- Modificar las páginas de los apuntes.
