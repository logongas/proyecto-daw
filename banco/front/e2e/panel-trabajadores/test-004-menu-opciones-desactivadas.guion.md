# Opciones del menú sin hacer desactivadas Test Plan

## Application Overview

`ESC-04` de `/agents_plans/20261221-133310-0-banco-panel-trabajadores/spec.md` («Las opciones del menú que no se
han hecho están desactivadas»).
El Administrador (el trabajador inicial que trae la app: `admin@bancomislata.es` / `admin1234`) entra en el panel
desde la portada. En el menú lateral «Menú del panel», las opciones «Clientes», «Bloqueados», «Límites», «Bancos» y
«Mis datos» son links desactivados (atenuados) y pulsarlas no hace nada: la URL sigue siendo `/panel`, se sigue
viendo el encabezado «Panel de Banco Mislata» con la bienvenida y no se hace ninguna petición a la API.

## Test Scenarios

### 1. Panel de trabajadores

**Seed:** `banco/front/e2e/seed.spec.ts`

#### 1.1. test-004-menu-opciones-desactivadas

**File:** `banco/front/e2e/panel-trabajadores/test-004-menu-opciones-desactivadas.spec.ts`

**Steps:**
  1. Abrir la portada (la deja así el seed)
    - expect: se ve el encabezado «Banco Mislata» (heading, nivel 1) y el enlace «Acceso de trabajadores» (link)
  2. Pulsar el enlace «Acceso de trabajadores»
    - expect: la URL es `/entrar` y se ve el encabezado «Entrar al panel» (heading, nivel 1)
  3. Escribir «admin@bancomislata.es» en «Email» (textbox), «admin1234» en «Contraseña» (textbox) y pulsar el botón «Entrar»
    - expect: la URL es `/panel` y se ve el encabezado «Panel de Banco Mislata» (heading, nivel 1) y la frase «Elige una opción del menú para empezar.» (paragraph)
    - expect: en el menú lateral (navigation «Menú del panel») los links «Clientes», «Bloqueados», «Límites», «Bancos» y «Mis datos» están desactivados (link con `aria-disabled="true"`: `toBeDisabled()`), y el link «Trabajadores» está activo (`toBeEnabled()`)
  4. Pulsar el link «Clientes» del menú
    - expect: no pasa nada: la URL sigue siendo `/panel` y se siguen viendo el encabezado «Panel de Banco Mislata» y la frase «Elige una opción del menú para empezar.»
  5. Pulsar el link «Bloqueados» del menú
    - expect: no pasa nada: la URL sigue siendo `/panel` y se siguen viendo el encabezado «Panel de Banco Mislata» y la frase «Elige una opción del menú para empezar.»
  6. Pulsar el link «Límites» del menú
    - expect: no pasa nada: la URL sigue siendo `/panel` y se siguen viendo el encabezado «Panel de Banco Mislata» y la frase «Elige una opción del menú para empezar.»
  7. Pulsar el link «Bancos» del menú
    - expect: no pasa nada: la URL sigue siendo `/panel` y se siguen viendo el encabezado «Panel de Banco Mislata» y la frase «Elige una opción del menú para empezar.»
  8. Pulsar el link «Mis datos» del menú
    - expect: no pasa nada: la URL sigue siendo `/panel` y se siguen viendo el encabezado «Panel de Banco Mislata» y la frase «Elige una opción del menú para empezar.»
    - expect: los cinco links siguen desactivados

**Notes:**
  - Ningún elemento que usa el guion tiene `data-testid`: se localizan por rol y nombre.
  - Las cinco opciones desactivadas son `<a mat-list-item role="link" aria-label="<texto>" aria-disabled="true">` sin `href`. Se localizan con `page.getByRole('navigation', { name: 'Menú del panel' }).getByRole('link', { name: 'Clientes', exact: true })` (validado: 1 elemento por cada una de las cinco, y también 1 para «Trabajadores»). `toBeDisabled()` vale con ellas (`isDisabled()` da `true`; en «Trabajadores», `false`).
  - Se ven atenuadas: el texto tiene opacidad 0.3 y el icono 0.38 (en «Trabajadores», 1). El `<a>` lleva la clase `mdc-list-item--disabled`.
  - Trampa: tienen `pointer-events: none`, así que `locator.click()` espera a que el elemento esté «enabled» y acaba en timeout. Se recorrió como un usuario: ratón al centro de cada opción (`boundingBox()`) y `page.mouse.click(x, y)`; el elemento bajo el ratón es un `<span>` dentro del `<a>` de la opción. `click({ force: true })` también vale. Después, comprobar que la URL y la página no cambian (no hay navegación que esperar).
  - Tras pulsar «Entrar» la app hace `POST /api/Sesion` (200) y navega a `/panel`: esperar a la URL o al encabezado. Al cargar la app hace `GET /api/Sesion` (200). Al pulsar las opciones desactivadas no se hace ninguna petición.
  - Sin errores en la consola ni respuestas 4xx/5xx en todo el recorrido.
  - El test no crea datos: no hay nada que limpiar.
