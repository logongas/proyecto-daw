---
description: Por qué los colores base cumplen WCAG AA con texto blanco, una aplicación solo cambia su color principal y ese color tiene una gama de blancos aparte
---

# Decisiones de diseño gráfico

## ADR-01 · Los colores base cumplen WCAG AA con texto blanco

**Contexto:** el naranja de los [apuntes del módulo](https://logongas.es/doku.php?id=clase:daw:diw:diseno-web-sistema-diseno) se queda en unos 2,5:1 con blanco.

**Decisión:** la base (tono 5) de cada gama de color llega a 4,5:1 con blanco. No vale para los grises: `gris-5` queda en 3,7:1 y no es fondo de botón.

**Alternativas descartadas:** ese naranja con letra oscura, porque la primaria alternativa sería el único botón con otro color de texto.

**Consecuencias:** una gama nueva se comprueba antes de añadirla.

## ADR-02 · Una aplicación solo cambia su color principal

**Contexto:** son empresas distintas y se quiere reconocer cada una.

**Decisión:** solo cambian la gama a la que apunta `principal` y la de sus blancos, `principal-blanco`.

**Alternativas descartadas:** un diseño por aplicación, porque multiplica el trabajo y ningún componente se podría copiar.

**Consecuencias:** ningún componente nombra un color físico.

## ADR-03 · El color principal tiene una gama de blancos aparte

**Contexto:** con nueve tonos en una sola gama, el `9` tiene que ser casi blanco para llevar texto encima. Una gama corporativa viva acaba en un tono intenso: con `#29AAFA` de fondo, el texto en el tono `5` se queda en 2,1:1.

**Decisión:** `principal` conserva su gama entera y los fondos teñidos salen de `principal-blanco`, una gama de blancos manchados con ese color.

**Alternativas descartadas:** aclarar los últimos tonos de la gama, porque deja de ser la corporativa; poner también el fondo de la página en un blanco manchado, porque todo queda demasiado corporativo y lo que se marca con el color destaca menos.

**Consecuencias:** una aplicación define dos gamas para su color. Los demás colores semánticos no la necesitan: su tono `9` ya es pálido.
