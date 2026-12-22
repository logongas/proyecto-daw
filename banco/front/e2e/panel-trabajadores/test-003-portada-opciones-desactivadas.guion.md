# Opciones de clientes de la portada desactivadas Test Plan

## Application Overview

`ESC-03` de `/agents_plans/20261221-133310-0-banco-panel-trabajadores/spec.md` («Las opciones de clientes de la
portada están desactivadas»).
La portada de Banco Mislata tiene el encabezado «Banco Mislata», el enlace «Acceso de trabajadores» y los botones
«Hazte cliente» y «Entrar», los dos desactivados (atributo `disabled`, con el color atenuado). Pulsarlos no hace
nada: la página no cambia, la URL sigue siendo `/` y no se hace ninguna petición a la API. El escenario no necesita
login.

## Test Scenarios

### 1. Panel de trabajadores

**Seed:** `banco/front/e2e/seed.spec.ts`

#### 1.1. test-003-portada-opciones-desactivadas

**File:** `banco/front/e2e/panel-trabajadores/test-003-portada-opciones-desactivadas.spec.ts`

**Steps:**
  1. Abrir la portada (la deja así el seed)
    - expect: la URL es `/` y se ve el encabezado «Banco Mislata» (heading, nivel 1) y el enlace «Acceso de trabajadores» (link)
    - expect: se ven los botones «Hazte cliente» (button) y «Entrar» (button), los dos desactivados
  2. Pulsar el botón «Hazte cliente»
    - expect: no pasa nada: la URL sigue siendo `/` y se sigue viendo el encabezado «Banco Mislata» (heading, nivel 1)
    - expect: «Hazte cliente» y «Entrar» siguen desactivados
  3. Pulsar el botón «Entrar»
    - expect: no pasa nada: la URL sigue siendo `/`, se sigue viendo el encabezado «Banco Mislata» (heading, nivel 1) y no se ve el encabezado «Entrar al panel»
    - expect: «Hazte cliente» y «Entrar» siguen desactivados

**Notes:**
  - Ningún elemento que usa el guion tiene `data-testid`: se localizan por rol y nombre. Localizadores validados (1 elemento cada uno): `page.getByRole('button', { name: 'Hazte cliente' })` y `page.getByRole('button', { name: 'Entrar', exact: true })`.
  - Los dos botones son `<button type="button" disabled>`: `toBeDisabled()` vale para «se ven desactivados» (además se pintan atenuados, con el texto y el fondo semitransparentes).
  - Trampa: `locator.click()` sobre un botón desactivado espera a que se active y acaba en timeout. Para pulsarlo como un usuario, usar `click({ force: true })` (o mover el ratón a su centro y hacer `page.mouse.down()`/`up()`, que es como se recorrió); luego comprobar que la URL y la página no cambian.
  - Al pulsar no se hace ninguna petición a la API ni hay mensajes en la consola: no hay errores 4xx/5xx ni `console.error`.
  - El test no crea datos: no hay nada que limpiar.
