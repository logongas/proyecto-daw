---
description: "Cómo se escriben las variables de un componente (tokens de diseño y estado privado), sus modificadores, hover, pulsado, foco y desactivado, cómo queda en Angular y cómo se personaliza desde fuera, con el botón de ejemplo"
---

# Tokens de diseño

Las propiedades CSS de un componente no llevan las decisiones puestas: las leen de variables del propio componente, que son de dos clases.

| | Token de diseño | Estado privado |
|---|---|---|
| Nombre | `--<bloque>-<propiedad>` | `--<bloque>-privateState-<propiedad>` |
| Qué guarda | Una decisión del diseño | Cómo está el componente ahora |
| Valor | Uno solo: un [token de sistema](tokens-de-sistema.md) | Depende de los modificadores |
| Quién lo cambia | Quien personaliza el componente | Solo el propio componente |
| Ejemplo | `--boton-color-peligrosa` | `--boton-privateState-background-color` |

Vale para todo bloque `c-` y sus elementos, y para los componentes de layout, como `mlt-pagina`. Las [clases de layout](layouts.md) `l-` no tienen tokens ni estado.

**Si el valor depende de un modificador o de una pseudoclase, es estado.** `--boton-color-peligrosa` vale siempre rojo; `--boton-privateState-color` vale lo que toque según la función.

El ejemplo es el botón: [boton.scss](examples/src/app/shared/ui/componentes/boton/boton.scss) y [boton.ts](examples/src/app/shared/ui/componentes/boton/boton.ts).

## Variables de un componente

Un bloque se escribe en tres partes, en este orden: los **tokens de diseño**, así se ve de un vistazo todo lo que se puede cambiar; el **estado privado con su valor por defecto**; y las **propiedades**. Como cada token tiene un único valor, hay uno por cada variante: tres funciones son tres colores.

```scss
.c-boton {
  --boton-color-normal: var(--mlt-sys-color-principal-5);
  --boton-color-alternativa: var(--mlt-sys-color-alternativo-5);
  --boton-color-peligrosa: var(--mlt-sys-color-peligroso-5);
  --boton-font-size-s: var(--mlt-sys-font-size-1);
  --boton-font-size-m: var(--mlt-sys-font-size-2);
  --boton-gap: var(--mlt-sys-margin-2);
  --boton-width-foco: var(--mlt-sys-width-2);
  --boton-separacion-foco: var(--mlt-sys-width-2);
  // ...

  // Por defecto: función normal, importancia primaria, tamaño m y sin foco
  --boton-privateState-color: var(--boton-color-normal);
  --boton-privateState-background-color: var(--boton-privateState-color);
  --boton-privateState-font-size: var(--boton-font-size-m);
  --boton-privateState-outline-style: none;
  --boton-privateState-cursor: pointer;
  // ...

  display: inline-flex;
  gap: var(--boton-gap);
  font-size: var(--boton-privateState-font-size);
  background-color: var(--boton-privateState-background-color);
  outline: var(--boton-width-foco) var(--boton-privateState-outline-style) var(--boton-privateState-color);
  outline-offset: var(--boton-separacion-foco);
  cursor: var(--boton-privateState-cursor);
  // ...
}
```

- **Las propiedades solo leen el estado y los tokens de diseño del bloque.** Un `--mlt-sys-*` solo aparece para dar valor a un token de diseño, también en lo que no se piensa cambiar, como el `gap`. A mano quedan las palabras clave con las que se construye el componente (`inline-flex`, `solid`, `none`) y los [valores permitidos](tokens-de-sistema.md#ningún-valor-a-mano).
- **Toda variable de estado tiene su valor por defecto**, declarado en el bloque después de los tokens de diseño, aunque el componente ponga siempre un modificador de cada grupo.
- **El valor por defecto deja la propiedad como estaba** sin el estado, y eso no siempre es el valor inicial de CSS: puede que Material u otro estilo ya le dé uno. En la fila de `mlt-tabla`, un `transparent` por defecto pisaba el `background: inherit` de Material y se notaba en las esquinas. Con `initial`, la variable queda sin valor y se usa el de reserva de `var()`:

  ```scss
  --tabla-privateState-background-color: initial;
  // ...
  background-color: var(--tabla-privateState-background-color, inherit);
  ```

- En CSS las mayúsculas cuentan: `privatestate` sería otra variable.

## Los modificadores solo cambian el estado

**Un modificador solo cambia variables `--<bloque>-privateState-*`**, nunca un token ni una propiedad CSS. Vale para todos, también para los sencillos, como `c-tabla__celda--numerica`.

En el botón cada grupo de modificadores toca sus propias variables de estado, y por eso se combinan sin chocar:

| Grupo | Qué decide |
|---|---|
| `--funcion-normal`, `-alternativa`, `-peligrosa` | Qué tokens de color se usan |
| `--importancia-primaria`, `-secundaria`, `-terciaria` | Dónde va el color: fondo y borde, borde y texto, o solo texto |
| `--size-s`, `-m`, `-l` | La letra, el relleno vertical y el horizontal |

```scss
  &--funcion-peligrosa {
    --boton-privateState-color: var(--boton-color-peligrosa);
    --boton-privateState-color-hover: var(--boton-color-peligrosa-hover);
    // ... -activo y -tinte
  }
  &--importancia-secundaria {
    --boton-privateState-background-color: transparent;
    --boton-privateState-border-color: var(--boton-privateState-color);
    --boton-privateState-text-color: var(--boton-privateState-color);
    --boton-privateState-shadow: none;
  }
```

## Pseudoclases: hover, pulsado, foco y desactivado

`:hover`, `:active`, `:focus-visible` y `:disabled` son **modificadores que pone el navegador**, así que, como los demás, solo cambian el estado. Lo que una de ellas tiene que cambiar (el cursor, el trazo del foco) es una variable de estado que la propiedad lee ya en el bloque.

El color de cada situación es **un token de diseño que toma un tono de la paleta**: no se calcula con `brightness()` ni con `color-mix()`, para que salga siempre un color del sistema.

| Token | Tono | Cuándo |
|---|---|---|
| `--boton-color-<función>` | 5 | En reposo |
| `--boton-color-<función>-hover` | 4 | Con el ratón encima |
| `--boton-color-<función>-activo` | 3 | Pulsado |
| `--boton-color-<función>-tinte` | 9 (en la función normal, `principal-blanco-6`) | Fondo de la secundaria y la terciaria con el ratón encima |

Como `:hover` y `:active` no saben qué función tiene el botón, **el modificador de función deja preparado su color de hover** (`--boton-privateState-color-hover`) y `:hover` lo coge. Poner ahí `var(--boton-color-normal-hover)` pintaría del color principal también los botones peligrosos.

El anillo de foco es el `outline`, que se declara en el bloque o en el elemento con su estado por defecto; `:focus-visible` solo cambia ese estado.

```scss
  &:hover {
    --boton-privateState-color: var(--boton-privateState-color-hover);
  }
  &:focus-visible {
    --boton-privateState-outline-style: solid;
  }
  &:disabled {
    // ... fondo, borde, texto y sombra
    --boton-privateState-cursor: default;
  }
```

`:disabled` va después de `:hover` y `:active` para ganarles.

## En un componente de Angular

Las variantes son entradas del componente, y las clases se ponen en el `host` con un `computed`; quien lo usa no escribe ninguna clase `c-boton`.

```ts
@Component({
  selector: 'button[boton], a[boton]',
  templateUrl: './boton.html',
  styleUrl: './boton.scss',
  encapsulation: ViewEncapsulation.None,
  host: { '[class]': 'clases()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Boton {
  readonly importancia = input<'primaria' | 'secundaria' | 'terciaria'>('primaria');
  readonly funcion = input<'normal' | 'alternativa' | 'peligrosa'>('normal');
  readonly size = input<'s' | 'm' | 'l'>('m');
  protected readonly clases = computed(
    () =>
      `c-boton c-boton--funcion-${this.funcion()} c-boton--importancia-${this.importancia()} c-boton--size-${this.size()}`,
  );
}
```

```html
<button boton funcion="peligrosa" importancia="terciaria">Borrar</button>
```

- **`ViewEncapsulation.None` solo si el componente es un atributo sobre una etiqueta de otro**, como `button[boton]`: con la encapsulación normal, `.c-boton` no llega a esa etiqueta. Sus estilos pasan a ser globales, así que todo cuelga del bloque. Un componente con etiqueta propia no lo lleva.
- Quien usa el botón tiene que poner `Boton` en sus `imports`. Si no, sale sin estilo y Angular no avisa: lo detecta [boton-importado.spec.ts](examples/src/app/shared/ui/componentes/boton/boton-importado.spec.ts).

## Personalizar desde fuera

Un componente cambia otro que usa **redefiniendo sus tokens de diseño, nunca su estado**. Si en un botón secundario se redefine `--boton-privateState-background-color`, se pinta un fondo que debía ser transparente y el borde y el texto se quedan como estaban.

```scss
// En el .scss de c-aviso
.c-aviso .c-boton {
  --boton-color-normal: var(--mlt-sys-color-aviso-5);
  --boton-color-normal-hover: var(--mlt-sys-color-aviso-4);
  --boton-color-normal-activo: var(--mlt-sys-color-aviso-3);
  --boton-color-normal-tinte: var(--mlt-sys-color-aviso-9);
}
```

Aquí el `--mlt-sys-*` también da valor a un token de diseño, el del botón: no llega a ninguna propiedad.

El selector tiene que llegar al propio `.c-boton`: puesta solo en `.c-aviso`, la variable no vale, porque el botón la vuelve a definir.
