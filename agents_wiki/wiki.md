---
description: Carpetas por aplicación, estructura común, nombres reservados y formato de cada fichero
---

# Cómo funciona esta wiki

Cuenta cómo es ahora cada aplicación del proyecto y por qué. Su fuente es el código.

## Lo común a todas las aplicaciones

La carpeta `comun/` de la raíz tiene lo técnico que vale para todas las aplicaciones: lo de front y back a la vez, directamente en ella, y lo de cada parte, en `front/` y `back/`. Las páginas de una aplicación enlazan a ella y solo cuentan lo propio.

El diseño gráfico es común: cómo se ven las pantallas está en el tema [Diseño gráfico](comun/front/diseno-grafico/TEMA.md) y cómo se escribe el SASS/CSS, en el tema [Estilos](comun/front/estilos/TEMA.md). El `front/diseno-grafico.md` de cada aplicación solo tiene su color principal y la disposición de sus pantallas.

## Una carpeta por aplicación

Cada aplicación tiene su carpeta (`banco/`) y **todas tienen la misma estructura**:

```
<aplicacion>/
├─ index.md                  resumen de la aplicación y todas sus páginas
├─ dominio/                  qué hace y para quién; aquí no se habla de código
│  ├─ glosario.md
│  ├─ usuarios.md
│  ├─ ...                    una página por concepto y por proceso de esa aplicación
│  └─ pantallas/             tema: TEMA.md, assets/
├─ comun/                    lo técnico de front y back
│  ├─ ADR.md
│  ├─ arquitectura.md
│  ├─ api.md
│  ├─ compilar-y-arrancar.md
│  ├─ despliegue.md
│  ├─ e2e.md
│  ├─ git.md
│  └─ integraciones/         tema: TEMA.md, assets/
├─ front/
│  ├─ ADR.md
│  ├─ arquitectura.md
│  ├─ diseno-grafico.md      su color principal y la disposición de sus pantallas
│  ├─ glosario.md
│  ├─ componente/            tema: TEMA.md, templates/, examples/
│  └─ dialogo/               tema: TEMA.md, examples/
└─ back/
   ├─ ADR.md
   ├─ arquitectura.md
   ├─ glosario.md
   ├─ modelo-de-datos.md
   ├─ seguridad.md
   ├─ repository/            tema: TEMA.md, templates/, examples/
   └─ servicio/              tema: TEMA.md, examples/
```

Lo único propio de cada aplicación son las páginas de conceptos y procesos de `dominio/`.

## Ficheros

- `index.md`: en la raíz, la entrada de la wiki, que solo enlaza esta página, las de `comun/` y el `index.md` de cada aplicación. En la carpeta de cada aplicación, todas sus páginas, una por línea con su `description`.
- `wiki.md`: esta página. Solo en la raíz.
- `glosario.md`: las palabras propias de su carpeta. El código usa esos términos, no sinónimos.
- `ADR.md`: las decisiones de su carpeta, numeradas (`ADR-01`, `ADR-02`...) y sin reutilizar números.
- `TEMA.md`: la entrada de un tema, un asunto partido en varias páginas dentro de su carpeta. Desde fuera solo se enlaza el `TEMA.md`.
- Cualquier otro: una página sobre un concepto, en minúsculas y con `-` entre palabras.

## Formato

- Cada página, salvo los `index.md`, empieza con un frontmatter que solo lleva su `description`: la misma frase que la acompaña en el índice.
- Las rutas con `/` inicial parten de la raíz del repositorio; sin ella, de la carpeta del fichero.
- Al crear, mover o borrar una página, o al cambiar su `description`, se actualiza el `index.md` de su aplicación, o el de la raíz si es de `comun/`.
- Al añadir una aplicación, se enlaza su `index.md` desde el de la raíz.
- Un cambio en la estructura común se aplica a todas las aplicaciones y se refleja aquí.
