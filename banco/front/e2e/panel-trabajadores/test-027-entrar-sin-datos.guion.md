# Entrar sin escribir nada Test Plan

## Application Overview

`ESC-27` de `/agents_plans/20261221-133310-0-banco-panel-trabajadores/spec.md` («Entrar sin escribir nada»).
Desde la portada de Banco Mislata, «Acceso de trabajadores» lleva a «Entrar al panel». Al pulsar «Entrar» con
«Email» y «Contraseña» vacíos, la app no llama al back (no hay `POST /api/Sesion`), sigue en «Entrar al panel» y
muestra en los mensajes «Escribe el email» y «Escribe la contraseña». No se crea sesión: al ir a `/panel` sigue
en «Entrar al panel».

## Test Scenarios

### 1. Panel de trabajadores

**Seed:** `banco/front/e2e/seed.spec.ts`

#### 1.1. test-027-entrar-sin-datos

**File:** `banco/front/e2e/panel-trabajadores/test-027-entrar-sin-datos.spec.ts`

**Steps:**
  1. Abrir la portada (la deja así el seed)
    - expect: se ve el encabezado «Banco Mislata» (heading, nivel 1) y el enlace «Acceso de trabajadores» (link)
  2. Pulsar el enlace «Acceso de trabajadores»
    - expect: la URL es `/entrar` y se ve el encabezado «Entrar al panel» (heading, nivel 1)
    - expect: hay los campos «Email» (textbox) y «Contraseña» (textbox), vacíos, y el botón «Entrar» (button)
    - expect: no hay ningún mensaje (alert)
  3. Sin escribir nada, pulsar el botón «Entrar»
    - expect: la URL sigue siendo `/entrar` y se ve el encabezado «Entrar al panel» (heading, nivel 1)
    - expect: en los mensajes (alert) se ven «Escribe el email» y «Escribe la contraseña» (la lista tiene dos elementos: «Error: Escribe el email» y «Error: Escribe la contraseña»)
    - expect: no se ve el encabezado «Panel de Banco Mislata»
  4. Ir a la URL `/panel`
    - expect: la app lleva a `/entrar` y se ve el encabezado «Entrar al panel» sin ningún mensaje (no hay sesión)

**Notes:**
  - Ningún elemento que usa el guion tiene `data-testid`: se localizan por rol y nombre.
  - Los mensajes son un `div role="alert"` con un botón «Cerrar» y una lista; cada elemento lleva delante «Error:». Localizadores validados: `page.getByRole('alert')` (1 elemento), `page.getByRole('alert').getByRole('listitem')` (2 elementos), `page.getByRole('alert').filter({ hasText: 'Escribe el email' })` (1).
  - `page.getByRole('button', { name: 'Entrar' })` en `/entrar` da 1 elemento (el «Entrar» desactivado de la portada ya no está).
  - La validación es del front: al pulsar «Entrar» no se hace ninguna petición a la API (solo el `GET /api/Sesion`, 200, al cargar cada página). No hay errores en la consola ni respuestas 4xx/5xx.
  - El campo «Contraseña» es de type `password`; junto a él está el botón «Ver la contraseña».
  - El test no crea datos: no hay nada que limpiar.
