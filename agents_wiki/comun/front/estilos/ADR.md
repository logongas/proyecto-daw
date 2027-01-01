---
description: Por qué el CSS de un componente va en su componente de Angular, el reset en una capa CSS y la arquitectura de estilos la vigila stylelint, con las mismas reglas en todas las aplicaciones
---

# Decisiones de estilos

## ADR-01 · El CSS de un componente va en su componente de Angular

**Contexto:** el mismo bloque se podía escribir en `src/styles` o en el componente.

**Decisión:** las clases y variables de un componente van en su `.scss`, nunca en `styles` dentro del `.ts`. `src/styles` tiene tokens, variables, globales y layouts, y `s04_components` solo bloques sin componente de Angular.

**Alternativas descartadas:** CSS global por atributo, porque separa el aspecto de su componente. Permitir estilos en línea cuando son pocas reglas, porque nadie los saca cuando crecen.

**Consecuencias:** quien usa el botón lo importa. Como Angular no avisa si se olvida, lo comprueba un test.

## ADR-02 · El reset va en `@layer reset`

**Contexto:** un reset completo quita bordes, rellenos y fondos que Material necesita.

**Decisión:** el reset va dentro de una capa, porque lo que no está en ninguna siempre gana.

**Alternativas descartadas:** un reset mínimo, que deja los estilos del navegador, y uno sin capa, que depende del orden de carga.

**Consecuencias:** ningún componente deshace el reset.

## ADR-03 · La arquitectura de estilos la vigila stylelint con reglas propias

**Contexto:** nada comprobaba que los estilos siguieran este tema, y cada revisión a mano encontraba errores que la anterior no había visto.

**Decisión:** stylelint se pasa en `just test-offline-fast`, con `stylelint-config-recommended-scss` y reglas propias para lo que es nuestro: tokens, estado, BEM y Material. No se usa `stylelint-disable`: una excepción va en la configuración, con su motivo.

**Alternativas descartadas:** `stylelint-config-standard-scss`, porque casi todo lo que avisa es formato y choca con `privateState`. `stylelint-selector-bem-pattern`, porque no admite la versión actual de stylelint. ArchUnitTS, porque es para las dependencias entre ficheros y carpetas, y estas reglas miran el CSS de un solo fichero. Permitir `stylelint-disable`, porque es la salida fácil para callar un error.

**Consecuencias:** una regla nueva del tema que se pueda detectar se añade también a stylelint, con su test.

## ADR-04 · Stylelint y sus reglas están una sola vez para todas las aplicaciones

**Contexto:** las reglas tienen que ser las mismas en todas las aplicaciones. No son como el código de `examples/`, que se copia y cada aplicación puede cambiar.

**Decisión:** stylelint, su configuración y las reglas propias están en `/comun/front/stylelint/`, con su `package.json`, y se ejecutan desde allí sobre los estilos de cada aplicación. Cada front extiende la configuración común por su ruta relativa.

**Alternativas descartadas:** una copia en cada aplicación y otra en `examples/`, porque nada asegura que sigan iguales y un arreglo obliga a cambiarlas todas. Un workspace de pnpm, porque une las dependencias de todos los fronts en un solo `pnpm-lock.yaml`, y las aplicaciones son independientes.

**Consecuencias:** un cambio en una regla afecta a todas las aplicaciones a la vez. Un editor que avise de los errores de stylelint tiene que usar el de `/comun/front/stylelint/node_modules`, porque el front no lo tiene instalado.
