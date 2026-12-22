# Alta con un DNI de letra equivocada Test Plan

## Application Overview

`ESC-22` de `/agents_plans/20261221-133310-0-banco-panel-trabajadores/spec.md` («Alta con un DNI de letra equivocada»).
El Administrador (el trabajador inicial que trae la app: `admin@bancomislata.es` / `admin1234`) entra en el panel,
abre «Trabajadores» y comprueba que no hay restos de Carmen (la partida «Solo existe el Administrador»). Pulsa
«Nuevo trabajador», escribe «Carmen», «Soler», «34567890A», «carmen@bancomislata.es» y «carmen2026» y pulsa
«Guardar»: el back responde 422, el diálogo sigue abierto con lo escrito y sale «El DNI no es válido» en sus
mensajes (la letra que corresponde a 34567890 es la V, no la A). Tras cancelar y tras recargar, en el listado no hay
ninguna Carmen Soler.

## Test Scenarios

### 1. Panel de trabajadores

**Seed:** `banco/front/e2e/seed.spec.ts`

#### 1.1. test-022-alta-dni-letra-mal

**File:** `banco/front/e2e/panel-trabajadores/test-022-alta-dni-letra-mal.spec.ts`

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
    - expect: no hay ninguna fila con «34567890A», ni con «Soler», ni con «carmen@bancomislata.es» (partida: solo existe el Administrador)
  5. Pulsar «Nuevo trabajador» (paso 1 del escenario)
    - expect: se abre el diálogo «Nuevo trabajador» (dialog, con heading nivel 2 «Nuevo trabajador») con los campos «Nombre», «Apellidos», «DNI», «Email» y «Contraseña» (textbox) y los botones «Cancelar» y «Guardar»
  6. En el diálogo, escribir «Carmen» en «Nombre», «Soler» en «Apellidos», «34567890A» en «DNI», «carmen@bancomislata.es» en «Email» y «carmen2026» en «Contraseña», y pulsar «Guardar» (paso 2 del escenario)
    - expect: el diálogo «Nuevo trabajador» sigue abierto
    - expect: los campos conservan lo escrito: «Nombre» = «Carmen», «Apellidos» = «Soler», «DNI» = «34567890A», «Email» = «carmen@bancomislata.es», «Contraseña» = «carmen2026»
    - expect: dentro del diálogo hay un `alert` (el panel de mensajes) con el texto «El DNI no es válido»
  7. Pulsar «Cancelar» en el diálogo
    - expect: el diálogo «Nuevo trabajador» se cierra
    - expect: la tabla tiene la fila del Administrador («12345678Z») y no hay ninguna fila con «34567890A» ni con «Soler»
  8. Recargar la página
    - expect: sigue en `/panel/trabajadores` con el encabezado «Trabajadores» (heading, nivel 1)
    - expect: la tabla tiene la fila del Administrador («12345678Z») y no hay ninguna fila con «34567890A» ni con «Soler»

**Notes:**
  - Ningún elemento que usa el guion tiene `data-testid`: se localizan por rol y nombre.
  - Localizadores validados: menú `page.getByRole('navigation', { name: 'Menú del panel' }).getByRole('link', { name: 'Trabajadores' })`; diálogo `page.getByRole('dialog', { name: 'Nuevo trabajador' })` y dentro `getByRole('textbox', { name: 'Nombre' })`, etc., y `getByRole('button', { name: 'Guardar' })` / `{ name: 'Cancelar' }`; mensaje `page.getByRole('dialog', { name: 'Nuevo trabajador' }).getByRole('alert').filter({ hasText: 'El DNI no es válido' })` (1 elemento). Las filas se buscan con `page.getByRole('row').filter({ hasText: '…' })`.
  - El `alert` del mensaje tiene su propio botón «Cerrar», así que en el diálogo hay dos botones «Cerrar» (el de la cabecera y el del mensaje): no usar `getByRole('button', { name: 'Cerrar' })` sin acotar. El texto del `listitem` del mensaje es «Error: El DNI no es válido» (lleva delante «Error:»): comprobar con `toContainText` o `hasText`, no con texto exacto.
  - La validación de la letra del DNI la hace el back: al pulsar «Guardar» la app hace `POST /api/Trabajador`, que responde 422; esperar a que aparezca el alert antes de comprobar lo demás. Tras recargar, `GET /api/Sesion` y `GET /api/Trabajador` (200).
  - Error provocado: al guardar con el DNI «34567890A», el back responde 422 a `POST /api/Trabajador` y la consola muestra «Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)» → `erroresEsperados: [/422/]`. Aparte de ese, sin errores en la consola ni respuestas 4xx/5xx en todo el recorrido (`GET /api/Sesion`, `POST /api/Sesion` y `GET /api/Trabajador`, todos 200).
  - Al abrir el diálogo, el foco va al botón «Cerrar» del diálogo, no al primer campo; tras «Guardar» el foco se queda en «Guardar».
  - Solo se comprueban las filas propias (Administrador por su DNI «12345678Z» y la ausencia de Carmen por «34567890A» y «Soler»), no el número total de filas.
  - El escenario fija los valores exactos (no llevan `<timestamp>`). La app no da de alta a Carmen, así que no hay nada que limpiar; si por un fallo se llegara a crear, para limpiar (al acabar, también si falla): pulsar la fila de «34567890A», en el diálogo «Editar trabajador» pulsar «Borrar» y en el alertdialog «¿Borrar a Carmen Soler?» pulsar «Aceptar» (como en `test-007-alta-carmen`).
