# Alta con un DNI que ya existe Test Plan

## Application Overview

`ESC-23` de `/agents_plans/20261221-133310-0-banco-panel-trabajadores/spec.md` («Alta con un DNI que ya existe»).
El Administrador (el trabajador inicial que trae la app: `admin@bancomislata.es` / `admin1234`) entra en el panel,
abre «Trabajadores» y da de alta por la interfaz a Luis Martínez (DNI `23456789D`), la partida del escenario.
Después pulsa «Nuevo trabajador», escribe «Carmen», «Soler», «23456789D», «carmen@bancomislata.es» y «carmen2026» y
pulsa «Guardar»: el back responde 422, el diálogo sigue abierto con lo escrito y sale «Ya hay un trabajador con ese DNI»
en sus mensajes. En el listado no hay ninguna Carmen Soler y la fila de «23456789D» sigue siendo la de Luis Martínez,
también tras recargar. Al acabar (también si falla), el test borra a Luis Martínez por la app, para que la base
quede solo con el Administrador.

## Test Scenarios

### 1. Panel de trabajadores

**Seed:** `banco/front/e2e/seed.spec.ts`

#### 1.1. test-023-alta-dni-repetido

**File:** `banco/front/e2e/panel-trabajadores/test-023-alta-dni-repetido.spec.ts`

**Steps:**
  1. Abrir la portada (la deja así el seed)
    - expect: se ve el encabezado «Banco Mislata» (heading, nivel 1) y el enlace «Acceso de trabajadores» (link)
  2. Pulsar el enlace «Acceso de trabajadores»
    - expect: la URL es `/entrar` y se ve el encabezado «Entrar al panel» (heading, nivel 1)
  3. Escribir «admin@bancomislata.es» en «Email» (textbox), «admin1234» en «Contraseña» (textbox) y pulsar el botón «Entrar»
    - expect: la URL es `/panel` y se ve el encabezado «Panel de Banco Mislata» (heading, nivel 1)
  4. Pulsar el link «Trabajadores» del menú lateral (navigation «Menú del panel»)
    - expect: la URL es `/panel/trabajadores` y se ven el encabezado «Trabajadores» (heading, nivel 1), el botón «Nuevo trabajador» y una tabla con las columnas «Nombre», «Apellidos», «DNI», «Email» y «Fecha de alta» (columnheader)
    - expect: no hay ninguna fila con «23456789D», ni con «luis@bancomislata.es», ni con «carmen@bancomislata.es»
  5. Partida: pulsar «Nuevo trabajador», escribir en el diálogo «Luis» en «Nombre», «Martínez» en «Apellidos», «23456789D» en «DNI», «luis@bancomislata.es» en «Email» y «luis2026» en «Contraseña», y pulsar «Guardar»
    - expect: el diálogo «Nuevo trabajador» se cierra y la tabla tiene una fila con «Luis», «Martínez», «23456789D», «luis@bancomislata.es» y la fecha de hoy (dd/MM/yyyy)
  6. Pulsar «Nuevo trabajador» (paso 1 del escenario)
    - expect: se abre el diálogo «Nuevo trabajador» (dialog, con heading nivel 2 «Nuevo trabajador») con los campos «Nombre», «Apellidos», «DNI», «Email» y «Contraseña» (textbox) vacíos y los botones «Cancelar» y «Guardar»
  7. En el diálogo, escribir «Carmen» en «Nombre», «Soler» en «Apellidos», «23456789D» en «DNI», «carmen@bancomislata.es» en «Email» y «carmen2026» en «Contraseña», y pulsar «Guardar» (paso 2 del escenario)
    - expect: el diálogo «Nuevo trabajador» sigue abierto
    - expect: los campos conservan lo escrito: «Nombre» = «Carmen», «Apellidos» = «Soler», «DNI» = «23456789D», «Email» = «carmen@bancomislata.es», «Contraseña» = «carmen2026»
    - expect: dentro del diálogo hay un `alert` (el panel de mensajes) con el texto «Ya hay un trabajador con ese DNI»
  8. Pulsar «Cancelar» en el diálogo
    - expect: el diálogo «Nuevo trabajador» se cierra
    - expect: no hay ninguna fila con «Soler» ni con «carmen@bancomislata.es»; la fila de «23456789D» tiene las celdas «Luis», «Martínez», «23456789D» y «luis@bancomislata.es»
  9. Recargar la página
    - expect: sigue en `/panel/trabajadores` con el encabezado «Trabajadores» (heading, nivel 1)
    - expect: no hay ninguna fila con «Soler» ni con «carmen@bancomislata.es»; la fila de «23456789D» tiene las celdas «Luis», «Martínez», «23456789D» y «luis@bancomislata.es», y es la única fila con «23456789D»

**Notes:**
  - Ningún elemento de la página tiene `data-testid`: se localizan por rol y nombre.
  - Localizadores validados: menú `page.getByRole('navigation', { name: 'Menú del panel' }).getByRole('link', { name: 'Trabajadores' })`; diálogo `page.getByRole('dialog', { name: 'Nuevo trabajador' })` y dentro `getByRole('textbox', { name: 'Nombre' })`, etc., y `getByRole('button', { name: 'Guardar' })` / `{ name: 'Cancelar' }`; mensaje `page.getByRole('dialog', { name: 'Nuevo trabajador' }).getByRole('alert').filter({ hasText: 'Ya hay un trabajador con ese DNI' })` (1 elemento); fila de Luis Martínez `page.getByRole('row').filter({ hasText: '23456789D' })` (1 elemento). Las celdas son `cell` con el texto exacto.
  - El `alert` del mensaje tiene su propio botón «Cerrar», así que en el diálogo hay dos botones «Cerrar» (el de la cabecera y el del mensaje): no usar `getByRole('button', { name: 'Cerrar' })` sin acotar. El texto del `listitem` del mensaje es «Error: Ya hay un trabajador con ese DNI» (lleva delante «Error:»): comprobar con `toContainText` o `hasText`, no con texto exacto.
  - La contraseña y el email de Luis Martínez no los fija el escenario: se usan «luis2026» y «luis@bancomislata.es» (distinto del de Carmen, para que lo único repetido sea el DNI).
  - Al abrir el diálogo, el foco va al botón «Cerrar» del diálogo, no al primer campo. Tras «Guardar» con éxito la app hace `POST /api/Trabajador` (200) y luego `GET /api/Trabajador` (200): esperar a que se cierre el diálogo y aparezca la fila. Tras «Guardar» con el DNI repetido el mensaje tarda lo que tarda el `POST`: esperar a que aparezca el `alert`.
  - Error provocado: al guardar a Carmen con el DNI repetido, el back responde 422 a `POST /api/Trabajador` y la consola muestra «Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)» → `erroresEsperados: [/422/]`. Aparte de ese, sin errores en la consola ni respuestas 4xx/5xx en todo el recorrido.
  - El DNI y los emails son únicos y el escenario fija sus valores exactos (no llevan `<timestamp>`): si quedan restos de una ejecución anterior, el paso 4 falla. Por eso la limpieza tiene que hacerse siempre al acabar, también si el test falla.
  - Para limpiar (al acabar, también si falla, para que la base quede solo con el Administrador): si el diálogo «Nuevo trabajador» sigue abierto, cerrarlo con su «Cancelar»; pulsar la fila de Luis Martínez (`page.getByRole('row').filter({ hasText: '23456789D' })`), se abre el diálogo «Editar trabajador»; pulsar su botón «Borrar»; sale el alertdialog «¿Borrar a Luis Martínez?» con el texto «Se borrará el trabajador. Esto no se puede deshacer.» y los botones «Cancelar» y «Aceptar»; «Aceptar» borra (`DELETE /api/Trabajador/<id>`, 200), cierra los diálogos y la fila desaparece. Comprobado: tras recargar solo queda el Administrador. Carmen no se llega a crear, así que no hay que borrarla.
