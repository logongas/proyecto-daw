# Salir del panel Test Plan

## Application Overview

`ESC-21` de `/agents_plans/20261221-133310-0-banco-panel-trabajadores/spec.md` («Sale del panel»).
Un trabajador que está en el panel de Banco Mislata (entra desde la portada con «Acceso de
trabajadores» y el email y la contraseña del Administrador, el trabajador inicial que trae la app:
`admin@bancomislata.es` / `admin1234`) pulsa «Salir» en el menú lateral: la sesión se cierra y vuelve
a la portada. Si después vuelve a la dirección del panel (`/panel`), la app le lleva a «Entrar al panel»
(`/entrar`).

## Test Scenarios

### 1. Panel de trabajadores

**Seed:** `banco/front/e2e/seed.spec.ts`

#### 1.1. test-021-sale-del-panel

**File:** `banco/front/e2e/panel-trabajadores/test-021-sale-del-panel.spec.ts`

**Steps:**
  1. Abrir la portada (la deja así el seed)
    - expect: la URL es `/` y se ve el encabezado «Banco Mislata» (heading, nivel 1) y el enlace «Acceso de trabajadores» (link)
  2. Pulsar el enlace «Acceso de trabajadores»
    - expect: la URL es `/entrar` y se ve el encabezado «Entrar al panel» (heading, nivel 1)
    - expect: hay los campos «Email» (textbox) y «Contraseña» (textbox) y los botones «Cancelar» y «Entrar» (button)
  3. Escribir «admin@bancomislata.es» en «Email», «admin1234» en «Contraseña» y pulsar el botón «Entrar»
    - expect: la URL es `/panel` y se ve el encabezado «Panel de Banco Mislata» (heading, nivel 1)
    - expect: en la cabecera se ve el texto «Administrador»
    - expect: el menú lateral (navigation «Menú del panel») tiene el botón «Salir» (button)
  4. Pulsar el botón «Salir» del menú «Menú del panel»
    - expect: la URL es `/` y se ve el encabezado «Banco Mislata» (heading, nivel 1) y el enlace «Acceso de trabajadores» (link)
    - expect: ya no se ve el encabezado «Panel de Banco Mislata» ni el botón «Salir»
  5. Ir a la dirección del panel (`/panel`, la que tenía al estar dentro)
    - expect: la app le lleva a `/entrar` y se ve el encabezado «Entrar al panel» (heading, nivel 1) con los campos «Email» y «Contraseña»
    - expect: no se ve el encabezado «Panel de Banco Mislata»

**Notes:**
  - Ningún elemento que usa el guion tiene `data-testid` (comprobado en «Salir» y «Administrador»): se localizan por rol y nombre.
  - «Salir» es un button dentro de la navegación «Menú del panel»: `page.getByRole('button', { name: 'Salir' })` (1 elemento en el panel, 0 en la portada).
  - «Administrador» no tiene rol: `page.getByText('Administrador', { exact: true })`.
  - En la portada hay también un botón «Entrar» desactivado; en `/entrar` el botón «Entrar» es el del formulario. Comprobar las vueltas por la URL y los encabezados.
  - Tras pulsar «Entrar» la app hace `POST /api/Sesion` (200) y navega a `/panel`: esperar a la URL o al encabezado. Al pulsar «Salir» hace `DELETE /api/Sesion` (200) y navega a `/`: esperar a la URL. Al cargar cualquier página hace `GET /api/Sesion` (200, también sin sesión).
  - El paso 5 es un `page.goto('/panel')` (carga completa): la app redirige sola a `/entrar`, esperar a esa URL.
  - El test no crea datos: no hay nada que limpiar.
  - Sin errores en la consola ni respuestas 4xx/5xx en todo el recorrido.
