---
description: Qué puede hacer un layout, los que hay (l-flex y l-columns) con sus modificadores y cuándo es una clase de s05_layouts o un componente de shared/ui/layout
---

# Layouts

## Reglas

- **Un layout solo coloca**: la posición y el tamaño de sus áreas y el hueco entre ellas. Ni colores, ni letras, ni bordes, ni sombras; así cualquier componente puede ir dentro sin chocar.
- Tiene un padre, `l-x`, y unas áreas, `l-x__area`, que son sus hijos ([BEM](bem.md)).
- La clase del área es **optativa si no aporta nada**: solo se escribe cuando un área se coloca distinto que las demás.
- Un área puede ser a la vez un componente, o contener otro layout.
- Una clase `l-` **no tiene tokens de diseño ni estado**: sus propiedades leen los `--mlt-sys-*` directamente y sus modificadores cambian propiedades. Es la excepción a las reglas de [tokens de diseño](tokens-de-diseno.md).
- Los modificadores de `l-flex` **se llaman como la propiedad y su valor** (`--justify-content-flex-end`); en `--gap-N`, el valor es el número del token.

## Los que hay

| Clase | Qué hace |
|---|---|
| `l-flex` | Áreas en fila, centradas en vertical y separadas con `--mlt-sys-margin-3` |
| `l-flex--direction-column` | Una debajo de otra, a todo el ancho (`align-items: stretch`) |
| `l-flex--justify-content-flex-end` | Áreas al final de la fila |
| `l-flex--justify-content-space-between` | Reparte el hueco libre entre las áreas: la primera al principio y la última al final |
| `l-flex--gap-2` | Áreas separadas con `--mlt-sys-margin-2`, como los botones de una fila |
| `l-flex__area--margin-right-auto` | Lleva esa área al principio y empuja las siguientes al final |
| `l-columns` | Rejilla separada con `--mlt-sys-margin-5`; sin modificador, una columna |
| `l-columns--1` a `l-columns--12` | De una a doce columnas iguales |
| `l-columns__area--span2` | Esa área ocupa dos columnas |

```html
<div class="l-columns l-columns--2">
  <div class="l-columns__area--span2">...</div>
  <div>...</div>
  <div class="l-flex l-flex--direction-column">...</div>
</div>
```

Cuando hace falta otra colocación, se añade un modificador al layout que ya existe o, si es otra cosa, un layout nuevo.

## Clase o componente

| Cómo es el layout | Dónde va |
|---|---|
| Basta con poner clases en el HTML que ya hay | Un fichero `_l-<nombre>.scss` en `src/styles/s05_layouts/`, con su `@forward` en el `_index.scss` |
| Lleva plantilla propia, como `mlt-pagina` | Un componente de `shared/ui/layout/<nombre>/`, con su CSS dentro. Es un componente: su CSS sigue las reglas de [tokens de diseño](tokens-de-diseno.md) |

**Nunca las dos cosas** para el mismo layout: habría dos sitios que cambiar y acabarían siendo distintos.
