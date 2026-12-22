# Cancela el alta Test Plan

## Application Overview

`ESC-12` de `/agents_plans/20261221-133310-0-banco-panel-trabajadores/spec.md` («Cancela el alta»).
El Administrador (el trabajador inicial que trae la app: `admin@bancomislata.es` / `admin1234`) entra en el panel,
abre «Trabajadores» y comprueba que solo está su fila y que no hay ninguna de Carmen (la partida «Solo existe el
Administrador»). Pulsa «Nuevo trabajador», escribe «Carmen» en «Nombre» y pulsa «Cancelar»: el diálogo se cierra,
vuelve al listado y no sale Carmen. Tras recargar, Carmen sigue sin salir. Cancelar no hace ninguna petición al back.

## Test Scenarios

### 1. Panel de trabajadores

**Seed:** `banco/front/e2e/seed.spec.ts`

#### 1.1. test-012-cancela-alta

**File:** `banco/front/e2e/panel-trabajadores/test-012-cancela-alta.spec.ts`

**Steps:**
  1. Abrir la portada (la deja así el seed)
    - expect: se ve el encabezado «Banco Mislata» (heading, nivel 1) y el enlace «Acceso de trabajadores» (link)
  2. Pulsar el enlace «Acceso de trabajadores»
    - expect: la URL es `/entrar` y se ve el encabezado «Entrar al panel» (heading, nivel 1)
  3. Escribir «admin@bancomislata.es» en «Email» (textbox), «admin1234» en «Contraseña» (textbox) y pulsar el botón «Entrar»
    - expect: la URL es `/panel` y se ve el encabezado «Panel de Banco Mislata» (heading, nivel 1)
  4. Pulsar el link «Trabajadores» del menú lateral (navigation «Menú del panel»)
    - expect: la URL es `/panel/trabajadores` y se ven el encabezado «Trabajadores» (heading, nivel 1), el botón «Nuevo trabajador» y una tabla con las columnas «Nombre», «Apellidos», «DNI», «Email» y «Fecha de alta» (columnheader)
    - expect: la tabla tiene la fila del Administrador («Administrador», «Banco Mislata», «12345678Z», «admin@bancomislata.es»)
    - expect: no hay ninguna fila con «Carmen» (partida: solo existe el Administrador)
  5. Pulsar «Nuevo trabajador» (paso 1 del escenario)
    - expect: se abre el diálogo «Nuevo trabajador» (dialog, con heading nivel 2 «Nuevo trabajador») con los campos «Nombre», «Apellidos», «DNI», «Email» y «Contraseña» (textbox) y los botones «Cancelar» y «Guardar»
  6. En el diálogo, escribir «Carmen» en «Nombre» (paso 2 del escenario)
    - expect: el campo «Nombre» del diálogo tiene el valor «Carmen»
  7. Pulsar «Cancelar» en el diálogo (paso 2 del escenario)
    - expect: el diálogo «Nuevo trabajador» se cierra (no queda ningún `dialog`)
    - expect: sigue en `/panel/trabajadores`, con el encabezado «Trabajadores» y la fila del Administrador («12345678Z»)
    - expect: no hay ninguna fila con «Carmen»
  8. Recargar la página
    - expect: sigue en `/panel/trabajadores` con el encabezado «Trabajadores» (heading, nivel 1) y la fila del Administrador («12345678Z»)
    - expect: no hay ninguna fila con «Carmen»

**Notes:**
  - Ningún elemento que usa el guion tiene `data-testid`: se localizan por rol y nombre.
  - Localizadores validados: menú `page.getByRole('navigation', { name: 'Menú del panel' }).getByRole('link', { name: 'Trabajadores' })`; diálogo `page.getByRole('dialog', { name: 'Nuevo trabajador' })` y dentro `getByRole('textbox', { name: 'Nombre' })` y `getByRole('button', { name: 'Cancelar' })`; filas `page.getByRole('row').filter({ hasText: 'Carmen' })` (0 elementos antes, tras cancelar y tras recargar) y `page.getByRole('row').filter({ hasText: '12345678Z' })` (1 elemento).
  - En la página de «Entrar al panel» también hay un botón «Cancelar»; el del alta hay que buscarlo dentro del diálogo.
  - Al abrir el diálogo, el foco va al botón «Cerrar» del diálogo, no al primer campo. Al cerrarlo con «Cancelar», el foco vuelve al botón «Nuevo trabajador».
  - «Cancelar» cierra el diálogo al momento y no hace ninguna petición (ni `POST` ni un nuevo `GET /api/Trabajador`): para comprobar que no sale Carmen, esperar a que el diálogo desaparezca.
  - Solo se comprueban las filas propias (la de Carmen, que no tiene que estar, y la del Administrador por su DNI), no el número total de filas. En la observación eran 2 `row` (cabeceras y Administrador) antes y después.
  - En todo el recorrido solo hay `GET /api/Sesion`, `POST /api/Sesion` y `GET /api/Trabajador`, todos 200, y la consola no tiene errores. No hay errores provocados.
  - El test no crea nada, así que no hay nada que limpiar. Para limpiar, si por un fallo se llegara a crear a Carmen (al acabar, también si falla, para que la base quede solo con el Administrador): pulsar su fila (`page.getByRole('row').filter({ hasText: 'Carmen' })`), en el diálogo «Editar trabajador» pulsar «Borrar» y en el alertdialog «¿Borrar a …?» pulsar «Aceptar» (como en `test-007-alta-carmen`).
