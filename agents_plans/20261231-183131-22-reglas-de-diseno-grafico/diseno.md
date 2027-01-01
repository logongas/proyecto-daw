---
description: Qué páginas y apartados tendrá la wiki para el diseño gráfico común y para montar el SASS/CSS, de dónde sale cada uno y qué decisiones de diseño están tomadas.
---

# Organización de las reglas de diseño gráfico en la wiki

Decide qué páginas de la wiki contarán el diseño gráfico común a todas las aplicaciones, qué apartados tiene cada una y de qué fuente sale. No escribe las páginas ni cambia el banco: eso lo detalla otro plan que parte de este.

## Intención

El issue #22 dice que no hay ningún diseño gráfico definido y que las pantallas son muy feas. Pide unas reglas comunes para todas las aplicaciones y aplicarlas a lo que ya hay en el banco.

Hoy el banco usa el tema de Material por defecto. Su única escala propia es la de espacios, las demás medidas están escritas a mano y todos los botones se ven igual, también «Cancelar» y «Borrar». La wiki no tiene ninguna página común de diseño gráfico, así que cada pantalla nueva sale igual de fea.

Se quiere que un agente que haga una pantalla de cualquier aplicación encuentre en la wiki dos cosas:

1. **El estilo**: cómo se tiene que ver, con reglas concretas e imágenes de lo que está mal y lo que está bien.
2. **La arquitectura del SASS/CSS**: dónde va cada estilo y cómo se usan los tokens de sistema y de diseño.

Es mucha información. Por eso primero se organiza y después, en otro plan, se escribe.

## Contexto

### Fuentes

**Fuente A: los apuntes del módulo**, en <https://logongas.es/doku.php?id=clase:daw:diw:start>. Cada página se abre con `https://logongas.es/doku.php?id=clase:daw:diw:<página>`, y con `&do=export_raw` se obtiene su texto original. En este plan se citan así:

| Cita | Página |
|---|---|
| A1 | `diseno-web-introduccion` |
| A2 | `diseno-web-sistema-diseno` |
| A3 | `css-basico` |
| A8 | `sass` |
| A10 | `angular-material-tokens` |
| A12 | `angular-atributos-componentes` |
| A15 | `sistema-diseno-bem` |
| A16 | `sistema-diseno-tokens` |
| A17 | `sistema-diseno-globales` |
| A18 | `sistema-diseno-layout` |
| A19 | `sistema-diseno-estructura-carpetas` |

**Fuente B**: un documento que el usuario indica al agente cuando se escriba la wiki. Aquí solo se citan sus páginas. Lo que importa son sus imágenes, porque en ellas está el buen gusto.

**Cuánto manda cada fuente:**

- En la arquitectura del SASS/CSS **manda la fuente A**. Si la wiki actual dice otra cosa, se corrige la wiki.
- En el diseño visual las dos fuentes son **una guía, no una verdad absoluta**. Mandan las decisiones de este plan.

### Reglas para usar la fuente B

- La wiki **nunca la nombra ni la enlaza**. A1 sí la nombra en «Normas de diseño»: esa mención no se traslada.
- No se copia ni se captura ninguna imagen suya, ni se traduce o cita su texto. Se toma la idea y se explica con palabras propias.
- Las imágenes de la wiki son originales: contenido y composición nuevos, con pantallas de banco, tienda y fábrica.

### Cómo está hoy el proyecto

- Solo existe la aplicación `banco`. Las reglas comunes solo se pueden aplicar allí.
- `banco/front/src/styles/` tiene las seis capas `s01` a `s06`, casi vacías. No hay ningún token `--mlt-sys-*` ni ningún `*-overrides`, y los componentes usan directamente `--mat-sys-*`.
- El CSS del botón es global y está en `banco/front/src/styles/s04_components/_boton.scss`. Tiene una sola variante.
- `agents_wiki/comun/front/crud/examples/base/` es una copia idéntica de `shared/ui` y de `_boton.scss` del banco, y es la base que se copia en cada aplicación nueva. No incluye el resto de `src/styles`.
- Ningún test comprueba colores ni medidas. Varios buscan `button[boton]`, y `mensajes.spec.ts` compara clases exactas (`.mensajes__*`), así que fallaría si se renombran con BEM.
- No hay ningún linter de estilos.

### Dónde chocan la wiki y la fuente A

| Asunto | Wiki actual | Fuente A, que es la que vale |
|---|---|---|
| `mat.theme` | En `s02_vendor/material/_sistema.scss` | En `styles.scss`; `_sistema.scss` solo tiene el mapa de tokens de Material |
| Carga de cada carpeta | Un fichero suelto por capa | Un `_index.scss` con `@forward` en cada carpeta |
| Nombres | `_flex.scss`, `_global.scss` | `_l-flex.scss`, `_g-espaciado.scss`... |
| Botón | CSS global por atributo, sin importar nada | Componente `button[boton], a[boton]` con su `.scss` y `ViewEncapsulation.None`, que se importa |

## Mapa de la wiki

Dos temas nuevos en `agents_wiki/comun/front/`:

```
comun/front/
├─ diseno-grafico/        cómo se tiene que ver
│  ├─ TEMA.md
│  ├─ ADR.md
│  ├─ jerarquia.md
│  ├─ espaciado.md
│  ├─ tipografia.md
│  ├─ color.md
│  ├─ profundidad.md
│  ├─ botones.md
│  ├─ formularios.md
│  ├─ tablas.md
│  ├─ dialogos.md
│  ├─ estados.md
│  ├─ iconos-e-imagenes.md
│  └─ assets/             <nombre>.html y su captura <nombre>.png
└─ estilos/               cómo se monta el SASS/CSS
   ├─ TEMA.md
   ├─ ADR.md
   ├─ bem.md
   ├─ tokens-de-sistema.md
   ├─ tokens-de-diseno.md
   ├─ material.md
   ├─ layouts.md
   ├─ globales.md
   └─ examples/           src/styles completo y el componente botón
```

Reparto entre los dos temas: `diseno-grafico/` dice **qué valor o qué aspecto** se usa y cuándo; `estilos/` dice **cómo se escribe** en el código. Ninguno repite lo del otro: se enlazan por su `TEMA.md`.

Criterio para todas las páginas: **solo reglas, valores y elecciones propias**. No se explica lo que un agente ya sabe de CSS, SASS o Angular.

### Tema `diseno-grafico/`

#### `TEMA.md`

| Apartado | Qué hay | Fuente |
|---|---|---|
| Índice | Cada página del tema con una frase | — |
| Carácter | Sobrio: qué aspecto general tienen las aplicaciones y el tono de sus textos | B 20-26; A1 «Otras normas»; Decisiones |
| Solo valores del sistema | Si un valor no está en una escala no se usa; si hace falta, se añade a la escala | A2 «Limitar las opciones»; B 28-32 |
| Qué cambia cada aplicación | Solo su color principal, que dice en su propia página | Decisiones |
| Cómo se diseña una pantalla | Empezar por la tarea y no por el marco; no dibujar funciones que no existen | B 8-19 |
| Repaso final | Lista corta para comprobar una pantalla antes de darla por hecha, con enlace a cada página | Todas las páginas del tema |

#### `jerarquia.md`

| Apartado | Qué hay | Fuente |
|---|---|---|
| Qué destaca | Una sola cosa principal por pantalla; el resto se atenúa a propósito | B 36-37, 46-47; A1 «Jerarquía» |
| Peso y color antes que tamaño | Los tres colores de texto y los dos pesos, y cuándo se usa cada uno | B 38-41; A1 «Jerarquía» |
| Texto sobre fondo de color | Un tono del mismo color, nunca gris ni blanco translúcido | B 42-44 |
| Etiquetas de los datos | Cuándo sobra la etiqueta y cómo se atenúa. No vale para los campos de un formulario | B 48-52; A1 «Etiquetas» |
| Títulos | El nivel `h1`-`h6` es semántico y no decide el tamaño | B 54-55 |
| Iconos y líneas | Bajar el contraste de lo pesado y subir el grosor de lo débil | B 56-59 |

#### `espaciado.md`

| Apartado | Qué hay | Fuente |
|---|---|---|
| Escala | Los valores permitidos y para qué se usa cada tramo | A2 «Tamaños»; B 70-74; Decisiones |
| Agrupar | Más espacio alrededor de un grupo que dentro de él, con valores de título, campo y bloque | B 96-99; A1 «Espacio en blanco» |
| Aire | Se empieza con espacio de sobra; cuándo se admite una pantalla densa | B 66-69 |
| Anchos | Cada bloque ocupa lo que necesita: máximos de login, formulario, texto y diálogo | B 76-90; A1 «Ancho» |
| Alineación | Ejes verticales comunes y textos de distinto tamaño por la línea base | A1 «Alineación»; B 118-120 |

#### `tipografia.md`

| Apartado | Qué hay | Fuente |
|---|---|---|
| Letra | Familia, pesos y cómo se carga | Decisiones; B 108-112 |
| Escala | Tamaños permitidos y cuál lleva cada texto: título, cuerpo, tabla, ayuda | A2 «Tamaños»; B 102-107; Decisiones |
| Interlineado y longitud | Valores según el tamaño y máximo de caracteres por línea | B 114-116, 122-125; A1 «Ancho» |
| Alineación del texto | Texto a la izquierda y números a la derecha, con cifras tabulares | A1 «Alineación del texto»; B 128-131 |
| Mayúsculas y espacio entre letras | Solo en etiquetas pequeñas y cabeceras de tabla | B 132-134; A1 «Tipografías» |
| Enlaces | Cuándo llevan color y cuándo basta el peso | B 126-127 |

#### `color.md`

| Apartado | Qué hay | Fuente |
|---|---|---|
| Gamas | Los colores con sus nueve tonos y cómo se obtienen | A2 «Colores»; A16 «Tokens de sistema»; B 138-157 |
| Colores semánticos | Principal, alternativo, peligroso, éxito, aviso, información, error, deshabilitado, texto y fondo: a qué gama apuntan y cuándo se usan | A2 «Colores» |
| Qué tono en cada sitio | Tono de fondo, texto, borde, botón, hover y pulsado | B 142-151; A16 «Oscurecer al pasar el ratón» |
| Grises | Azulados, y nunca negro puro | B 158-161 |
| Cantidad de color | Casi todo blanco y gris; el acento, solo en la acción principal, lo activo y lo seleccionado | B 142-147 |
| Contraste | Mínimos de WCAG AA y combinaciones ya comprobadas | B 162-165; Decisiones |
| No depender solo del color | Icono, texto o signo junto al color | A1 «No usar solo el color»; B 166-168 |

#### `profundidad.md`

| Apartado | Qué hay | Fuente |
|---|---|---|
| Luz | Lo que está encima es más claro y la sombra cae hacia abajo | A1 «La luz viene del cielo»; B 172-179 |
| Sombras | Los cinco niveles y qué elemento lleva cada uno | A2 «Sombras»; B 180-189 |
| Fondos | Separar zonas con el tono del fondo antes que con sombra | B 190-193, 228-233 (solo el cambio de fondo) |
| Menos bordes | Cuándo se usa un borde y cuándo espacio, fondo o sombra | A1 «Menos bordes»; B 238-241 |
| Franja de color | Marcar lo activo o un aviso con una línea del color de acento | B 224-227 |
| Esquinas | El radio de cada elemento, siempre el mismo | A2 «Tamaños»; Decisiones |
| Transiciones | Duración única para los cambios de hover y foco | Decisiones |

#### `botones.md`

| Apartado | Qué hay | Fuente |
|---|---|---|
| Importancia y función | La tabla de las nueve combinaciones con su imagen: primaria con fondo, secundaria con borde, terciaria solo texto | A2 «Botones»; Decisiones |
| Cuál elegir | Cuándo se usa cada combinación, con acciones reales de las aplicaciones | A2 «Ejemplos»; B 60-62 |
| Una sola primaria | Como mucho una por pantalla o diálogo | B 60-62; Decisiones |
| Acciones destructivas | Terciaria en la pantalla y primaria peligrosa en su confirmación | B 60-62; Decisiones |
| Orden y colocación | Dónde van los botones y en qué orden | Decisiones |
| Tamaños | `s`, `m` y `l`; el relleno no crece en proporción a la letra | A16 «Añadiendo el tamaño»; B 92-95 |
| Estados | Hover, foco, pulsado, desactivado y ocupado | A16 «Oscurecer al pasar el ratón»; Decisiones |

#### `formularios.md`

| Apartado | Qué hay | Fuente |
|---|---|---|
| Campos | Aspecto del campo, su etiqueta siempre visible y el foco | Decisiones; B 172-179 |
| Agrupar campos | Separación dentro de un grupo y entre grupos, y ancho según el dato | B 76-82, 96-99 |
| Datos de solo lectura | Cómo se distinguen de un campo editable | B 48-52 |
| Opciones importantes | Cuándo convertir unos botones de radio en tarjetas | B 242-246 |

La posición de los mensajes no cambia: van todos en `mlt-mensajes`, como dice la arquitectura común.

#### `tablas.md`

| Apartado | Qué hay | Fuente |
|---|---|---|
| Aspecto | Cabecera, separación entre filas y densidad | B 36-37, 66-69, 238-241 |
| Columnas | Qué columna destaca, importes a la derecha y cuándo juntar dos datos en una celda | B 128-131, 242-246 |
| Filas que se pulsan | Hover, foco y acciones discretas en cada fila | B 36-37, 126-127 |

#### `dialogos.md`

| Apartado | Qué hay | Fuente |
|---|---|---|
| Aspecto | Fondo, sombra, esquinas, título y pie | B 180-184, 238-241; A2 «Sombras» |
| Anchos | Los tamaños permitidos y cuándo se usa cada uno | Decisiones |
| Botones del diálogo | Orden e importancia, y el diálogo de borrar | B 60-62; A2 «Ejemplos»; Decisiones |

#### `estados.md`

| Apartado | Qué hay | Fuente |
|---|---|---|
| Vacío | Qué falta y un botón para crear lo primero; distinto de «sin resultados» en una búsqueda | A1 «Estados vacíos»; B 234-237 |
| Cargando | Qué se ve mientras se espera | Decisiones |
| Mensajes | Aspecto de error, aviso, información y éxito en `mlt-mensajes` | A2 «Colores»; B 162-168, 224-227 |
| Etiquetas de estado | Fondo pálido y texto oscuro del mismo color («Enviado», «Pendiente») | B 162-165 |
| Desactivado | Cómo se ve lo que no se puede usar | A2 «Colores» |

#### `iconos-e-imagenes.md`

| Apartado | Qué hay | Fuente |
|---|---|---|
| Iconos | Tamaños permitidos, color y no ampliar uno pequeño | A2 «Limitar las opciones»; B 208-213 |
| Fotos de productos | Proporción fija, recorte y contorno | B 214-217 |
| Texto sobre una foto | Un velo oscuro entre la foto y el texto | A1 «Texto sobre imágenes»; B 202-207 |

#### `assets/`

- Cada imagen es un HTML con los tokens reales y su captura PNG, los dos con el mismo nombre. La página enseña el PNG; el HTML sirve para rehacerlo.
- Casi todas son parejas **mal/bien** de la misma pantalla con los mismos datos, para que solo cambie lo que se explica.
- Datos inventados de banco, tienda o fábrica.
- Como mínimo, una para cada regla que se entiende mejor viéndola. Lista de partida:

| Página | Imagen |
|---|---|
| `jerarquia.md` | Tabla de stock plana y con jerarquía; tarjeta de producto; cabecera de cuenta con el IBAN en gris y en azul claro |
| `espaciado.md` | Alta de beneficiario con espacio ambiguo y agrupado; ajustes de la cuenta estirados y en dos columnas |
| `tipografia.md` | Extracto con importes mal y bien alineados; ficha de producto con los tamaños anotados |
| `color.md` | Movimientos con demasiados colores y con uno; las gamas; ingresos y gastos con y sin signo |
| `profundidad.md` | Los cinco niveles de sombra; selección de proveedor con y sin bordes; menú con franja en lo activo |
| `botones.md` | Las nueve combinaciones, los estados y los tamaños; ficha de artículo con tres botones compitiendo y con jerarquía |
| `formularios.md` | Nueva transferencia, mal y bien |
| `tablas.md` | Cuentas con seis columnas iguales y con cuatro columnas ordenadas |
| `dialogos.md` | Anular un pedido: la pantalla y su confirmación |
| `estados.md` | Órdenes de fabricación vacías; etiquetas de estado saturadas y pálidas |
| `iconos-e-imagenes.md` | Accesos rápidos con iconos ampliados y en un círculo; catálogo con fotos dispares y recortadas |

### Tema `estilos/`

#### `TEMA.md`

| Apartado | Qué hay | Fuente |
|---|---|---|
| Índice | Cada página del tema con una frase | — |
| Dónde va cada estilo | La regla principal: el CSS de un componente, con sus clases y sus variables, va en el componente de Angular; en `src/styles` va lo que es de toda la aplicación | Decisión del usuario; A19 «El SCSS de los componentes» |
| Las carpetas de `src/styles` | Qué tiene cada una de las seis y cómo se llaman sus ficheros. `s04_components` solo lleva bloques que no tienen componente de Angular, y puede estar vacía | A19 «Las carpetas de styles», «Angular Material» |
| `styles.scss` | El orden de carga y el tema de Material | A19 «Angular Material» |
| Módulos y reset | `_index.scss` con `@forward`, cómo importa un componente `s01_utilities` y qué reset se usa | A19; A8 «@use», «@forward», «Ficheros parciales»; A3 «Reset CSS» |
| Montarlo en una aplicación nueva | Qué se copia de `examples/` y qué se cambia | Decisiones |

#### `bem.md`

| Apartado | Qué hay | Fuente |
|---|---|---|
| Nombres | Bloque, elemento y modificador, y los prefijos `c-`, `l-` y `g--` | A15 «Bloques y Elementos», «Modificadores» |
| Reglas | Una clase de bloque o elemento por etiqueta, con la excepción del área de un layout | A15 «Modificadores»; A18 «Reglas de Layout» |
| Cómo se escribe | Un bloque por fichero, con `&__` y `&--` anidados | A15 «Mejorando BEM con SASS» |
| Errores habituales | Nombrar el contenido en vez del componente; dos elementos que son el mismo | A15 «Los peligros de BEM» |

#### `tokens-de-sistema.md`

| Apartado | Qué hay | Fuente |
|---|---|---|
| Ningún valor a mano | Toda propiedad usa un token | A16 «Números mágicos» |
| Familias | La lista cerrada de `--mlt-sys-*`, con su forma y su rango | A16 «Tokens de sistema»; Decisiones |
| Colores físicos y semánticos | Los componentes usan siempre los semánticos | A16 «Tokens de sistema» |
| Cómo se generan | Mapas en `s01_utilities/_variables.scss` y bucles en `s03_base/_system-tokens.scss` | A16 «Mejorando los tokens con SASS» |
| Añadir o cambiar un token | Dónde se toca y cómo cambia una aplicación su color principal | A2 «Limitar las opciones»; Decisiones |

#### `tokens-de-diseno.md`

| Apartado | Qué hay | Fuente |
|---|---|---|
| Variables de un componente | `--<bloque>-<propiedad>`, al principio del bloque y con un token de sistema por defecto | A16 «Tokens de diseño» |
| Función, importancia y tamaño | Los modificadores y el estado `--<bloque>-privateState-*`; un modificador solo cambia el estado | A16 «Añadiendo la función y la importancia», «Añadiendo el tamaño», «Padding vertical y horizontal» |
| Hover y pulsado | Un token para cada estado, tomado de la paleta y no calculado | A16 «Oscurecer al pasar el ratón», ejercicio 2 |
| En un componente de Angular | Clases en el `host`, entradas `funcion`, `importancia` y `size`, y cuándo se usa `ViewEncapsulation.None` | A12 «La propiedad host», «ViewEncapsulation» |
| Personalizar desde fuera | Cómo cambia un componente las variables de otro que usa | A16 «Tokens de diseño» |

#### `material.md`

| Apartado | Qué hay | Fuente |
|---|---|---|
| Equivalencias | Nuestros tokens de sistema y de diseño frente a los de Material | A16 «Comparación con Angular Material»; A10 |
| Tokens de sistema de Material | La tabla de qué `--mlt-sys-*` va a cada `--mat-sys-*`, en `_sistema.scss` | A19 «Angular Material»; la tabla no está en ninguna fuente y hay que hacerla |
| Un componente de Material | Un fichero por componente con su `mat.<componente>-overrides` | A10 «Design Tokens»; A19 |
| Prohibido | Estilar `.mdc-*` y `.mat-mdc-*`, y poner valores literales en un override | Wiki actual, `comun/front/arquitectura.md#styles` |

#### `layouts.md`

| Apartado | Qué hay | Fuente |
|---|---|---|
| Reglas | Un layout solo coloca: ni colores ni letras; padre y áreas | A18 «Reglas de Layout» |
| Los que hay | `l-flex` y `l-columns`, con sus modificadores | A18 «Bloque de layout con flex», «Bloques de layout con grid» |
| Clase o componente | Cuándo es un fichero de `s05_layouts` y cuándo un componente de `shared/ui/layout`; nunca los dos | A19 «El SCSS de los componentes» |

#### `globales.md`

| Apartado | Qué hay | Fuente |
|---|---|---|
| Qué es un global | Cambia una sola cosa, usa un token de sistema y lleva `!important` | A17 «Utility Clases» |
| Cuándo se usan | En vez de `style=""`, sin abusar; si se repite, va en el componente | A17 «Utility Clases» |
| Los que hay | Familias de `g--` y sus ficheros en `s06_global` | A17 «Mejorando los globales con SASS» y ejercicio 1 (colores); A19 |

#### `examples/`

- `src/styles.scss` y las seis carpetas de `src/styles`, completas y con los valores decididos.
- El componente botón entero: `boton.ts`, `boton.scss` y su test.
- Es **la única copia** en la wiki. Tiene que ser idéntica a la del banco cuando se aplique el estilo.

### Páginas que ya existen y cambian

| Página | Qué cambia |
|---|---|
| `comun/front/arquitectura.md` | El apartado `styles/` se reduce a un enlace al tema `estilos/`. Se quita la excepción de los botones: el botón es un componente más y se importa. Se revisan `s04_components` y la creación del proyecto, porque el tema va en `styles.scss` |
| `comun/front/crud/TEMA.md` | Entre lo que hay que tener antes, el tema `estilos/` con su botón. Las medidas y estilos que fija pasan a enlaces a `diseno-grafico/` |
| `comun/front/crud/examples/` y `templates/` | Se quitan `_boton.scss` y `boton.ts`. Los componentes usan BEM y tokens `--mlt-sys-*`, importan el botón y dicen su importancia y su función |
| `banco/front/diseno-grafico.md` | Solo lo propio del banco: su color principal y la disposición de sus pantallas. Lo común, enlazado |
| `banco/front/arquitectura.md` | El apartado de diseño gráfico deja de decir que falta por hacer |
| `index.md`, `banco/index.md` y `wiki.md` | Los dos temas nuevos en el índice de la raíz, las descripciones que cambien y para qué queda el `diseno-grafico.md` de cada aplicación |

Mientras el estilo no esté aplicado al banco, sus dos páginas tienen que seguir contando cómo es ahora: se cambian en el mismo trabajo que el código.

## Decisiones

### Dichas o elegidas por el usuario

- **Dos bloques**, el estilo y la arquitectura del SASS/CSS, cada uno en su tema de `comun/front/`, con páginas cortas: quien hace un botón solo abre la del botón.
- **El CSS de un componente va en su componente de Angular**, con sus clases y sus variables. `src/styles` tiene los tokens, las variables, los globales y los layouts, y `s04_components` no lleva nada que tenga su componente. **Candidata a ADR** en `comun/front/estilos/ADR.md`.
- **Los botones** siguen la tabla de A2: importancia (primaria, secundaria, terciaria) por función (normal, alternativa, peligrosa). Vale la forma, no necesariamente sus colores.
- **La arquitectura del SASS/CSS es la de la fuente A.** El diseño visual lo decide el agente.
- **Las imágenes** se hacen en HTML y se guardan con su captura PNG.
- **La fuente B** no se nombra en la wiki; en el plan, solo con esa etiqueta y sus páginas.
- **La wiki no lleva lo que el agente ya sabe**: ni responsivo, ni drag & drop, ni páginas de animaciones o de SASS.
- **Los ejemplos de `src/styles` y del botón** van solo en `estilos/examples/`.
- **Lo de Angular** ya está en la wiki y no se vuelve a sacar de los apuntes.

### Visuales, tomadas por el agente por encargo del usuario

- **Carácter sobrio**: fondo de página gris azulado muy claro (`#F5F7FA`), superficies blancas, un solo color de acento y texto casi negro azulado, nunca negro.
- **Colores base** (tono 5 de su gama). Contraste calculado con texto blanco:

  | Uso | Color | Contraste |
  |---|---|---|
  | Principal | Azul `#0B5CAD` (hover `#094A8C`) | 6,7:1 (hover 8,9:1) |
  | Alternativo | Naranja `#B4490F` | 5,4:1 |
  | Peligroso | Rojo `#C53030` | 5,5:1 |

  Los tres pasan también de 4,5:1 como texto sobre el fondo de página. El naranja de A2 no vale con letra blanca: se queda en unos 2,5:1. **Candidata a ADR** en `comun/front/diseno-grafico/ADR.md`.
- **Textos**: normal `#1F2933` (13,8:1 sobre el fondo de página) y secundario `#52606D` (6:1). Borde de un campo: `#7B8794` (3,7:1 sobre blanco).
- **Contraste mínimo**: WCAG AA. 4,5:1 en texto; 3:1 en texto grande (24px, o 18,66px en negrita) y en bordes de campos e iconos.
- **Letra Inter**, con pesos 400 y 600. Es neutra, legible en tamaños pequeños y tiene cifras tabulares para los importes.
- **Escalas**, con la numeración de A16 y valores no lineales, para que cada salto se note:
  - Padding y margen, de 0 a 10: 0, 4, 8, 12, 16, 24, 32, 48, 64, 96 y 128px.
  - Letra, de 1 a 11: 12, 14, 16, 18, 20, 24, 30, 36, 48, 60 y 72px.
- **Esquinas de 6px** en botones, campos, tarjetas y diálogos. Solo las etiquetas de estado son píldoras.
- **Sombras**: las cinco de A2, de botón a diálogo. Las tarjetas llevan sombra y no borde.
- **Una sola primaria** por pantalla o diálogo, a la derecha del grupo. «Cancelar» es terciaria.
- **Acción destructiva**: terciaria peligrosa en la pantalla y primaria peligrosa en el diálogo que la confirma.
- **Todo es común a las aplicaciones** salvo el color principal, que cada una puede apuntar a otra gama. **Candidata a ADR** en `comun/front/diseno-grafico/ADR.md`.
- **Solo tema claro.**
- **Tokens de sistema nuevos** con la forma de nombre de A16: sombra (`--mlt-sys-shadow-1` a `5`), peso de letra, interlineado y duración. A16 no los tiene, y sin ellos quedarían valores a mano.

## Dudas pendientes

Las resuelve el plan de detalle:

- Los nueve tonos exactos de cada gama. Aquí solo está decidida la base.
- La tabla de equivalencias entre `--mlt-sys-*` y `--mat-sys-*`, que ninguna fuente trae.
- La importancia por defecto de `<button boton>` cuando no se indica.
- Si `mlt-mensajes` y los demás componentes renombran sus clases con el prefijo `c-`. BEM lo pide, y obliga a cambiar `mensajes.spec.ts` en el mismo trabajo.
- Cómo se detecta un componente que usa `boton` y olvida importarlo: Angular no da ningún error y sale un botón sin estilo.
- Cómo conviven el reset y Material: el de A3 quita bordes, rellenos y fondos.

## Descartado

- **Un solo tema** con el estilo y el SASS juntos: mezcla dos preguntas distintas.
- **Menos páginas y más largas**: obligan a leer de más para una sola pieza.
- **Páginas de responsivo, drag & drop, animaciones y SASS**: es conocimiento general y carga la wiki. Lo único propio de las dos últimas va en `profundidad.md` y en el `TEMA.md` de `estilos/`.
- **Globales con sufijo de pantalla** (`@tablet`, `@desktop`): son parte de lo responsivo.
- **El naranja de A2 con letra blanca**: no llega al contraste mínimo.
- **El botón global en `s04_components`**, como dice hoy la wiki: contradice la regla del usuario y la fuente A.
- **El `src/styles` en `crud/examples/base` o en los dos temas**: el primero lo separa de su explicación y el segundo obliga a mantener dos copias.
- **Imágenes en SVG o solo en PNG**: el SVG no usa los tokens y el PNG solo no se puede rehacer.
- **Solapar elementos, degradados, patrones y titulares enormes** (B 194-198, parte de 228-233 y 92-93): son de páginas comerciales, no de aplicaciones de gestión.

## Fuera de alcance

- Escribir las páginas de la wiki y dibujar las imágenes: va en el plan de detalle.
- Aplicar el estilo a los componentes y pantallas del banco: se hará cuando se definan las tareas.
- El diseño gráfico de las demás aplicaciones, que aún no existen en el repositorio.
- El modo oscuro.
