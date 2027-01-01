---
description: Qué vigila stylelint de este tema y con qué regla, lo que no detecta y hay que mirar a mano, cómo se lanza suelto, quién arregla sus errores, cómo se añade una regla con su test y dónde van las excepciones
---

# Stylelint

`just test-offline-fast` pasa stylelint a los `.scss`, los `.css` y los `.ts` (de estos solo mira que sus componentes no tengan ni estilos ni HTML en línea), y falla si algo no cumple este tema ([ADR-03](ADR.md#adr-03--la-arquitectura-de-estilos-la-vigila-stylelint-con-reglas-propias)). Parte de `stylelint-config-recommended-scss`, que busca errores y no opina del formato.

Las reglas son **las mismas para todas las aplicaciones** y están una sola vez, en `/comun/front/stylelint/`, con su propio `package.json` ([ADR-04](ADR.md#adr-04--stylelint-y-sus-reglas-están-una-sola-vez-para-todas-las-aplicaciones)):

- [stylelint.config.mjs](/comun/front/stylelint/stylelint.config.mjs): la configuración común.
- [reglas/](/comun/front/stylelint/reglas/index.mjs): las reglas propias, con sus tests.

Cada front tiene solo un `stylelint.config.mjs` que extiende la común, y no instala stylelint.

## Reglas propias

| Regla | Qué comprueba |
|---|---|
| `mlt/modificador-solo-estado` | Un modificador de un bloque `c-` solo cambia el estado: ni propiedades, ni tokens, ni `@include` ([tokens de diseño](tokens-de-diseno.md#los-modificadores-solo-cambian-el-estado)) |
| `mlt/pseudoclase-solo-estado` | Lo mismo con `:hover`, `:active`, `:focus`, `:focus-visible`, `:focus-within` y `:disabled` de un bloque o de `:host` ([pseudoclases](tokens-de-diseno.md#pseudoclases-hover-pulsado-foco-y-desactivado)) |
| `mlt/estado-con-valor-por-defecto` | Toda variable de estado tiene su valor por defecto, y los tokens de diseño van antes que el estado ([variables](tokens-de-diseno.md#variables-de-un-componente)) |
| `mlt/token-sistema-solo-en-token-diseno` | Un `--mlt-sys-*` solo da valor a un token de diseño de un bloque. No se aplica en `s02_vendor`, `s03_base`, `s05_layouts` ni `s06_global` |
| `mlt/sin-estilos-en-linea` | Un `@Component` no lleva `styles`, ni con una sola regla: su CSS va en su `.scss`, con `styleUrl` ([dónde va cada estilo](TEMA.md)) |
| `mlt/sin-plantilla-en-linea` | Un `@Component` no lleva `template`, ni con una sola etiqueta: su HTML va en su `.html`, con `templateUrl`. Si la plantilla está vacía, es una `@Directive`; un `<ng-content />` solo sí va en su `.html`. No se aplica en los `.spec.ts`, donde el componente de prueba es parte del test |
| `mlt/sin-valores-a-mano` | Ningún número ni color a mano, salvo [los permitidos](tokens-de-sistema.md#ningún-valor-a-mano). No se aplica en `_variables.scss` ni en `_system-tokens.scss`, donde se definen las escalas |
| `mlt/override-material-solo-con-estado` | Fuera de `s02_vendor`, cada entrada de un `mat.<componente>-overrides` lee una variable de estado ([Material](material.md#desde-un-componente)) |
| `mlt/bem-elementos-agrupados` | Dos elementos de un bloque no comparten una regla con `,`: son uno con un modificador ([BEM](bem.md#dos-elementos-que-son-el-mismo)) |
| `mlt/modificador-nombra-propiedad` | Los modificadores de `l-flex` se llaman como la propiedad y su valor ([layouts](layouts.md#reglas)) |

El resto se comprueba con reglas ya hechas:

| Regla | Qué comprueba |
|---|---|
| `selector-class-pattern` | Los nombres [BEM](bem.md#nombres) |
| `selector-disallowed-list` | No se estilan etiquetas `mat-*` ni clases `.mdc-*` y `.mat-mdc-*` |
| `scale-unlimited/declaration-strict-value` | Los colores (`*color`, `fill`, `stroke`) y la letra (`font`, `font-family`, `font-weight`) usan un token |
| `property-disallowed-list` | En `s05_layouts`, un [layout](layouts.md) solo coloca |
| `comment-word-disallowed-list` | No hay comentarios `stylelint-disable` ni `stylelint-enable` |

## Lo que hay que mirar a mano

Que stylelint pase no quiere decir que se cumpla el tema. No detecta lo que depende del significado o de mirar varios ficheros:

- Un nombre BEM que [nombra el contenido](bem.md#nombrar-el-contenido).
- Dos elementos con casi el mismo CSS escritos en reglas separadas.
- Dos bloques en la misma etiqueta de una plantilla.
- Una clase BEM puesta en una etiqueta de Material que quita un relleno (`padding: 0`) o repite lo que ya pone un override.
- Una entrada que falta en un override.
- Un componente que personaliza otro redefiniendo su estado en vez de sus tokens.

Y de lo que mira un solo fichero:

- El override de un componente tiene que leer una variable de estado, pero no se comprueba que algún modificador la cambie: un valor que no depende de nada pasa si se guarda en una variable `privateState`.
- Fuera de las propiedades de color y de letra (un override, un token, `border`, `box-shadow`, `background`) de los colores con nombre solo se reconocen los básicos (`black`, `white`, `red`, `blue`, `gray`...): `tomato` pasa. Tampoco se ve ahí una palabra como `bold`.
- El valor por defecto de un estado puede [pisar el que ya había](tokens-de-diseno.md#variables-de-un-componente), y eso solo se ve mirando la pantalla.

Para dar valor a un token de otro bloque desde fuera con un `--mlt-sys-*`, el selector tiene que nombrar ese bloque (`.c-aviso .c-boton`).

## Lanzarlo suelto

Todos los estilos de una aplicación, desde la carpeta de su front (`<aplicacion>/front`):

```bash
pnpm -C ../../comun/front/stylelint exec stylelint --config "$PWD/stylelint.config.mjs" "$PWD/src/**/*.{scss,css,ts}"
```

Los tests de las reglas propias, desde `/comun/front/stylelint`:

```bash
node --test "reglas/**/*.test.mjs"
```

Si falta `node_modules` en `/comun/front/stylelint`, lo instala `just setup`.

## Arreglar sus errores

**Los errores los arregla un subagente nuevo, a partir de la salida de stylelint**, nunca el agente que ha escrito la regla o el código: como ya sabe la solución, haría trampa y no se sabría si el mensaje del linter sirve para arreglarlo.

1. Lanzar stylelint y comprobar que detecta el error. Si es algo que se puede detectar y no lo detecta, primero se [añade la regla](#añadir-una-regla).
2. Lanzar el subagente con la orden de stylelint y la carpeta del front, sin decirle la solución ni darle pistas. Puede consultar lo que necesite: la wiki, el código, el historial de git. Lo que no hace es cambiar las reglas, la configuración ni los tests para que el error desaparezca. Al acabar dice qué mensajes le han parecido ambiguos y qué ha supuesto.
3. Volver a pasar `just build` y `just test-offline-fast`, y revisar sus cambios.
4. Si se ha equivocado porque un mensaje no era claro, se mejora el mensaje de la regla, no el código a mano, y se repite con otro subagente.

## Añadir una regla

Una regla nueva del tema que se pueda detectar se añade también aquí. Primero se mira si basta una de stylelint o de un plugin mantenido; si no:

1. Crear `/comun/front/stylelint/reglas/<nombre>.mjs` con `crearRegla` de [comun.mjs](/comun/front/stylelint/reglas/comun.mjs). El mensaje va en castellano y dice qué hacer. La regla detecta un **tipo** de error: no lleva nombres de ficheros ni de bloques escritos dentro.
2. Añadirla a [index.mjs](/comun/front/stylelint/reglas/index.mjs) y activarla en la configuración común como `mlt/<nombre>`.
3. Añadir a [reglas.test.mjs](/comun/front/stylelint/reglas/reglas.test.mjs) al menos un caso malo que detecta y uno bueno que no.
4. Pasarla a todas las aplicaciones. Si hay código que no la cumple, [arreglarlo con un subagente](#arreglar-sus-errores).

## Excepciones

**No se usa `stylelint-disable`**: no hace nada y además es un error. Una excepción se escribe en `overrides`, para los ficheros que sean, con un comentario que diga el motivo: en la configuración común si vale para cualquier aplicación, o en el `stylelint.config.mjs` del front si es solo suya. Un falso positivo se arregla en la regla, y su caso se añade a los tests.
