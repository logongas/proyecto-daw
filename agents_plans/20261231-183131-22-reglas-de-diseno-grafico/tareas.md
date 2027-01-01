---
description: Tareas en cuatro fases para escribir en la wiki el diseño gráfico común y la arquitectura del SASS/CSS, con sus imágenes, y aplicarlo al front del banco.
sources:
  - resource: diseno.md
---

# Tareas de las reglas de diseño gráfico

Lleva a cabo lo que decide [diseno.md](diseno.md): escribe los temas `estilos/` y `diseno-grafico/` de la wiki común y deja el banco con ese estilo.

## Intención

La de [diseno.md](diseno.md#intención): hoy no hay ningún diseño definido, todas las pantallas salen igual de feas y no hay dónde mirar cómo hacerlas bien.

Este plan añade el orden para conseguirlo. Primero el código base, porque las imágenes y los ejemplos de la wiki usan los tokens reales. Después las páginas, porque son la guía para arreglar las pantallas. Y al final el banco, que además comprueba que las reglas sirven.

## Contexto

### Cómo se usa este plan

- Cada tarea lleva ya las reglas que hay que escribir, con sus valores. **No hace falta consultar las fuentes de [diseno.md](diseno.md#fuentes)** para el diseño visual. De los apuntes del módulo se puede leer la página que cite una tarea.
- Los valores exactos y el código ya probado están en [tareas/valores.md](tareas/valores.md).
- Las reglas de las tareas están resumidas: en la wiki se redactan bien, pero sin añadir teoría que un agente ya sabe.

### Normas para todo lo que se escriba en la wiki

- **La única fuente que se puede nombrar son los apuntes del módulo** (`logongas.es`). No se nombra, cita ni enlaza ningún libro, tampoco los que nombran los apuntes. No se copia texto ni imágenes de nadie.
- La wiki no menciona los planes, ni cuenta cómo era algo antes.
- Se carga el skill `k-wiki` antes de tocarla. Cada página empieza por un frontmatter que solo lleva `description`, y esa frase es idéntica en el índice. Desde fuera de un tema solo se enlaza su `TEMA.md`.
- `diseno-grafico/` dice qué valor o aspecto se usa y cuándo; `estilos/`, cómo se escribe. Ninguno repite al otro.
- Una regla se escribe así: qué se hace, con qué token y, en media línea, por qué.

### Lo averiguado del código

- `boton` es hoy una directiva que nadie importa; su aspecto es CSS global. Lo usan `portada`, `login`, `trabajador-detalle`, `confirmacion` y `trabajador-listado`. No hay ningún `<a boton>`.
- `agents_wiki/comun/front/crud/examples/base/src/app` es idéntico a sus ficheros del banco y tiene que seguir siéndolo. `generar-crud.sh` no nombra `_boton.scss` ni `boton.ts`.
- Al renombrar las clases a `c-` fallan `mensajes.spec.ts` y `cabecera.spec.ts`. En este último, la línea 31 usa `toBeNull()`, así que seguiría en verde sin comprobar nada si no se cambia el selector.
- Los e2e buscan por rol y nombre: solo `mat-toolbar` va por CSS. No dependen de ninguna clase.
- El CSS del botón ocupa 5,5 kB y el aviso de `anyComponentStyle` salta a los 4 kB.
- La primera línea de `agents_wiki/index.md` tiene una errata: `si# Wiki de proyecto-daw`.

### Lo comprobado con una prueba

- El reset en `@layer reset` convive con Material.
- `mat.theme-overrides` con el mapa del anexo cambia colores, letra, esquinas y sombras de todos los componentes que usa el banco.
- Una opción desactivada de `mat-list` lleva un fondo gris propio: se quita con `list-item-disabled-state-layer-opacity: 0`.
- `<button mat-list-item>` («Salir») sale centrado: necesita `text-align: start`.
- El campo `outline` es transparente: sobre el fondo de la página hay que darle `superficie`.

## Fases

1. [Fase 1 · Base de estilos y botón](tareas-001.md): `src/styles` del banco con los tokens y el tema, el botón como componente y el tema `estilos/` de la wiki con sus ejemplos.
2. [Fase 2 · Fundamentos del diseño](tareas-002.md): el script de capturas y las páginas de jerarquía, espaciado, tipografía, color y profundidad, con sus imágenes.
3. [Fase 3 · Piezas de la pantalla](tareas-003.md): las páginas de botones, formularios, tablas, diálogos, estados e iconos, con sus imágenes, y el repaso final.
4. [Fase 4 · El banco con el estilo nuevo](tareas-004.md): componentes y pantallas del banco, clases con `c-` y ejemplos y plantillas del CRUD.

## Decisiones

Se mantienen todas las de [diseno.md](diseno.md#decisiones). Con ellas se resuelven sus dudas pendientes:

- **El plan incluye el banco**, no solo la wiki.
- **Un botón sin importancia es primario**, de función normal y tamaño `m`, como en los apuntes. Por eso todo botón que no sea el principal tiene que decir la suya.
- **Un test detecta el `Boton` sin importar**, porque Angular no avisa. **Candidata a ADR** en `comun/front/estilos/ADR.md`, junto con el botón como componente.
- **Todas las clases de los componentes llevan `c-`**, también las que ya existen.
- **Inter se carga de Google Fonts** en `index.html`, como los iconos.
- **Las capturas las hace un script** en `diseno-grafico/scripts/`.
- **Cuatro fases.**
- **El reset va en una capa CSS.** **Candidata a ADR** en `comun/front/estilos/ADR.md`.

Propuestas por el agente y aceptadas por el usuario:

- **Orden de los botones**: la acción destructiva a la izquierda, separada; a la derecha, «Cancelar» y después la primaria.
- **La confirmación puede ser peligrosa**, y entonces «Aceptar» sale en rojo. El texto no cambia.
- **Anchos máximos**: 400, 560, 640 y 960px, con el uso que dice el anexo.
- **El login**, en una tarjeta blanca centrada.
- **Verde y ámbar** para éxito y aviso, y las gamas completas del anexo.
- **Colores por uso con un solo tono** (`texto`, `fondo`, `superficie`, `borde`...), además de los semánticos con nueve.
- **El límite de `anyComponentStyle`** sube a 8 kB de aviso y 12 kB de error.

## Documentación

**Al acabar la fase 1**

- `comun/front/estilos/`: tema nuevo completo. Su `ADR.md` lleva:
  - **ADR-01 · El CSS de un componente va en su componente de Angular.** Contexto: el mismo bloque se podía escribir en `src/styles` o en el componente. Decisión: clases y variables van en el `.scss` del componente; `src/styles` tiene tokens, variables, globales y layouts, y `s04_components` solo bloques sin componente de Angular. Alternativa descartada: CSS global por atributo, porque separa el aspecto de su componente. Consecuencia: quien usa el botón lo importa; como Angular no avisa si se olvida, lo comprueba un test.
  - **ADR-02 · El reset va en `@layer reset`.** Contexto: un reset completo quita bordes, rellenos y fondos que Material necesita. Decisión: dentro de una capa, porque lo que no está en ninguna siempre gana. Alternativas descartadas: un reset mínimo, que deja los estilos del navegador, y uno sin capa, que depende del orden de carga. Consecuencia: ningún componente deshace el reset.
- `comun/front/arquitectura.md`, `comun/front/crud/TEMA.md`, `banco/front/diseno-grafico.md`, `banco/front/arquitectura.md`, `banco/dominio/pantallas/trabajadores.md`, `banco/index.md`, `index.md`.

**Al acabar la fase 2**

- `comun/front/diseno-grafico/`: `TEMA.md`, las cinco páginas de fundamentos y `ADR.md`, con:
  - **ADR-01 · Los colores base cumplen WCAG AA con texto blanco.** Contexto: el naranja de los apuntes se queda en unos 2,5:1. Decisión: la base de cada gama llega a 4,5:1 con blanco. Alternativa descartada: ese naranja con letra oscura, porque la primaria alternativa sería el único botón con otro color de texto. Consecuencia: una gama nueva se comprueba antes de añadirla.
  - **ADR-02 · Una aplicación solo cambia su color principal.** Contexto: son empresas distintas y se quiere reconocer cada una. Decisión: solo cambia la gama a la que apunta `principal`. Alternativa descartada: un diseño por aplicación, porque multiplica el trabajo y ningún componente se podría copiar. Consecuencia: ningún componente nombra un color físico.
- `index.md`, y los enlaces de `estilos/` a este tema.

**Al acabar la fase 3**

- Las seis páginas de piezas y el repaso final de `diseno-grafico/TEMA.md`.

**Al acabar la fase 4**

- `comun/front/arquitectura.md`, `comun/front/crud/TEMA.md`, `banco/front/diseno-grafico.md`, `banco/front/arquitectura.md`, `banco/index.md`, `wiki.md`.

## Dudas pendientes

Ninguna.

## Discrepancias con los planes anteriores

Con [diseno.md](diseno.md):

- Dice que `examples/` es la única copia del botón y que se quitan `_boton.scss` y `boton.ts` del CRUD. Se cumple, pero ya en la fase 1, porque desde ese momento son falsos.
- Su `assets/` solo lleva el HTML y el PNG. Se añaden los estilos compilados que usan los HTML y la carpeta `scripts/`.
- Da los contrastes sobre el fondo de página con alguna décima distinta. Valen los del anexo.

## Descartado

- **Importancia obligatoria al compilar**: funcionaba, pero el usuario prefiere que sin decir nada sea primaria, como en los apuntes.
- **Solo una regla en la wiki para el `Boton` sin importar**: depende de que alguien la recuerde.
- **Inter dentro de la aplicación**: añade una dependencia y los iconos seguirían viniendo de fuera.
- **Capturas a mano**: al cambiar un token se quedan viejas.
- **Dos fases, o ninguna**: la primera sería muy larga.
- **Arreglar las pantallas antes de escribir las páginas**: se harían sin guía y habría que repasarlas.

## Fuera de alcance

- El modo oscuro, el diseño para móvil y el de las demás aplicaciones.
- Cambiar textos, campos o funciones de las pantallas del banco.
- Hacer en el banco componentes que hoy no usa (etiqueta de estado, estado vacío, tarjetas de opción...). La wiki dice cómo son; se harán cuando una pantalla los necesite.
- Un linter de estilos.
