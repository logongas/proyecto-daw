# Se arrepiente y vuelve a la portada Test Plan

## Application Overview

`ESC-05` de `/agents_plans/20261221-133310-0-banco-panel-trabajadores/spec.md` («Se arrepiente y vuelve a la portada»).
Desde la portada de Banco Mislata, «Acceso de trabajadores» lleva a «Entrar al panel»; sin escribir nada,
el botón «Cancelar» devuelve a la portada (`/`). No se entra en el panel ni se llama a `POST /api/Sesion`.
Al recargar sigue en la portada.

## Test Scenarios

### 1. Panel de trabajadores

**Seed:** `banco/front/e2e/seed.spec.ts`

#### 1.1. test-005-cancela-entrar

**File:** `banco/front/e2e/panel-trabajadores/test-005-cancela-entrar.spec.ts`

**Steps:**
  1. Abrir la portada (la deja así el seed)
    - expect: la URL es `/` y se ve el encabezado «Banco Mislata» (heading, nivel 1) y el enlace «Acceso de trabajadores» (link)
    - expect: no se ve el encabezado «Entrar al panel»
  2. Pulsar el enlace «Acceso de trabajadores»
    - expect: la URL es `/entrar` y se ve el encabezado «Entrar al panel» (heading, nivel 1)
    - expect: hay los campos «Email» (textbox) y «Contraseña» (textbox) y los botones «Cancelar» y «Entrar» (button)
  3. Pulsar el botón «Cancelar»
    - expect: la URL es `/` y se ve el encabezado «Banco Mislata» (heading, nivel 1) y el enlace «Acceso de trabajadores» (link)
    - expect: ya no se ve el encabezado «Entrar al panel»
  4. Recargar la página
    - expect: sigue en `/` con el encabezado «Banco Mislata» y el enlace «Acceso de trabajadores», sin el encabezado «Entrar al panel»

**Notes:**
  - Ningún elemento que usa el guion tiene `data-testid`: se localizan por rol y nombre.
  - En la portada hay también dos botones «Entrar» y «Hazte cliente», desactivados; en `/entrar` el botón «Entrar» es el del formulario. Tras volver a la portada, `getByRole('button', { name: 'Entrar' })` es el desactivado de la portada: comprobar la vuelta por la URL y los encabezados, no por ese botón.
  - «Cancelar» es un `button type="button"`: no envía el formulario (no hay `POST /api/Sesion`). Al cargar cualquier página la app hace `GET /api/Sesion` (200, también sin sesión).
  - El test no crea datos: no hay nada que limpiar.
  - Sin errores en la consola ni respuestas 4xx/5xx en todo el recorrido.
