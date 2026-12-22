# Alta con todo vacío Test Plan

## Application Overview

`ESC-11` de `/agents_plans/20261221-133310-0-banco-panel-trabajadores/spec.md` («Alta con todo vacío»).
El Administrador (el trabajador inicial que trae la app: `admin@bancomislata.es` / `admin1234`) entra en el panel,
abre «Trabajadores» y comprueba que solo está su fila (la partida «Solo existe el Administrador»). Pulsa
«Nuevo trabajador» y, sin escribir nada, pulsa «Guardar»: el diálogo sigue abierto con los campos vacíos y salen
en sus mensajes «Escribe el nombre», «Escribe los apellidos», «Escribe el DNI», «Escribe el email» y «Escribe la
contraseña». La validación es solo del front: no se hace ninguna petición al back. Tras cancelar y tras recargar,
el listado sigue teniendo las mismas filas que al empezar.

## Test Scenarios

### 1. Panel de trabajadores

**Seed:** `banco/front/e2e/seed.spec.ts`

#### 1.1. test-011-alta-vacia

**File:** `banco/front/e2e/panel-trabajadores/test-011-alta-vacia.spec.ts`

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
    - expect: se apunta el número de filas (`row`) de la tabla en este momento, para compararlo después
  5. Pulsar «Nuevo trabajador» (paso 1 del escenario)
    - expect: se abre el diálogo «Nuevo trabajador» (dialog, con heading nivel 2 «Nuevo trabajador») con los campos «Nombre», «Apellidos», «DNI», «Email» y «Contraseña» (textbox) vacíos y los botones «Cancelar» y «Guardar»
    - expect: dentro del diálogo no hay ningún `alert`
  6. En el diálogo, sin escribir nada, pulsar «Guardar» (paso 2 del escenario)
    - expect: el diálogo «Nuevo trabajador» sigue abierto y los cinco campos siguen vacíos
    - expect: dentro del diálogo hay un `alert` (el panel de mensajes) con cinco `listitem`: «Escribe el nombre», «Escribe los apellidos», «Escribe el DNI», «Escribe el email» y «Escribe la contraseña»
  7. Pulsar «Cancelar» en el diálogo
    - expect: el diálogo «Nuevo trabajador» se cierra
    - expect: la tabla tiene la fila del Administrador («12345678Z») y el mismo número de filas que en el paso 4
  8. Recargar la página
    - expect: sigue en `/panel/trabajadores` con el encabezado «Trabajadores» (heading, nivel 1)
    - expect: la tabla tiene la fila del Administrador («12345678Z») y el mismo número de filas que en el paso 4 (no se ha dado de alta nadie)

**Notes:**
  - Ningún elemento de la página tiene `data-testid`: se localizan por rol y nombre.
  - Localizadores validados: menú `page.getByRole('navigation', { name: 'Menú del panel' }).getByRole('link', { name: 'Trabajadores' })`; diálogo `page.getByRole('dialog', { name: 'Nuevo trabajador' })` y dentro `getByRole('textbox', { name: 'Nombre' })`, etc., y `getByRole('button', { name: 'Guardar' })` / `{ name: 'Cancelar' }`; cada mensaje `dialogo.getByRole('alert').getByRole('listitem').filter({ hasText: 'Escribe el nombre' })` (1 elemento cada uno; 5 `listitem` en total). Las filas se buscan con `page.getByRole('row').filter({ hasText: '…' })`.
  - El texto de cada `listitem` lleva delante «Error:» («Error: Escribe el nombre»): comprobar con `toContainText` o `hasText`, no con texto exacto.
  - El `alert` del mensaje tiene su propio botón «Cerrar», así que en el diálogo hay dos botones «Cerrar» (el de la cabecera y el del mensaje): no usar `getByRole('button', { name: 'Cerrar' })` sin acotar.
  - El campo «Contraseña» tiene al lado el botón «Ver la contraseña»; no hace falta usarlo.
  - Al abrir el diálogo, el foco va al botón «Cerrar» del diálogo, no al primer campo.
  - «No se da de alta nadie» se comprueba comparando el número de filas de la tabla antes (paso 4) y después (pasos 7 y 8) dentro del mismo test, no con un número fijo. En la observación eran 2 `row` (la de cabeceras y la del Administrador).
  - La validación es solo del front: al pulsar «Guardar» no se hace ninguna petición a `/api/Trabajador` (ni `POST`) y los mensajes salen al momento. No hay errores provocados: ni 4xx ni `console.error`. En todo el recorrido solo hay `GET /api/Sesion`, `POST /api/Sesion` y `GET /api/Trabajador`, todos 200, y la consola no tiene errores.
  - No se crea nada, así que no hay nada que limpiar; si por un fallo se llegara a crear algún trabajador, para limpiar: pulsar su fila, en el diálogo «Editar trabajador» pulsar «Borrar» y en el alertdialog «¿Borrar a …?» pulsar «Aceptar» (como en `test-007-alta-carmen`).
