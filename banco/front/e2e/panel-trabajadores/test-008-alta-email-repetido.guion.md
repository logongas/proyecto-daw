# Alta con un email que ya existe Test Plan

## Application Overview

`ESC-08` de `/agents_plans/20261221-133310-0-banco-panel-trabajadores/spec.md` («Alta con un email que ya existe»).
El Administrador (el trabajador inicial que trae la app: `admin@bancomislata.es` / `admin1234`) entra en el panel,
abre «Trabajadores» y da de alta por la interfaz a Luis Martínez (`luis@bancomislata.es`), la partida del escenario.
Después pulsa «Nuevo trabajador», escribe «Luis», «Gómez», «45678901G», «luis@bancomislata.es» y «luisgomez1» y pulsa
«Guardar»: el back responde 422, el diálogo sigue abierto con lo escrito y sale «Ya hay un trabajador con ese email»
en sus mensajes. En el listado no hay ningún Luis Gómez y Luis Martínez sigue con `luis@bancomislata.es`, también tras
recargar. Al acabar (también si falla), el test borra a Luis Martínez por la app, para que la base quede solo con
el Administrador.

## Test Scenarios

### 1. Panel de trabajadores

**Seed:** `banco/front/e2e/seed.spec.ts`

#### 1.1. test-008-alta-email-repetido

**File:** `banco/front/e2e/panel-trabajadores/test-008-alta-email-repetido.spec.ts`

**Steps:**
  1. Abrir la portada (la deja así el seed)
    - expect: se ve el encabezado «Banco Mislata» (heading, nivel 1) y el enlace «Acceso de trabajadores» (link)
  2. Pulsar el enlace «Acceso de trabajadores»
    - expect: la URL es `/entrar` y se ve el encabezado «Entrar al panel» (heading, nivel 1)
  3. Escribir «admin@bancomislata.es» en «Email» (textbox), «admin1234» en «Contraseña» (textbox) y pulsar el botón «Entrar»
    - expect: la URL es `/panel` y se ve el encabezado «Panel de Banco Mislata» (heading, nivel 1)
  4. Pulsar el link «Trabajadores» del menú lateral (navigation «Menú del panel»)
    - expect: la URL es `/panel/trabajadores` y se ven el encabezado «Trabajadores» (heading, nivel 1), el botón «Nuevo trabajador» y una tabla con las columnas «Nombre», «Apellidos», «DNI», «Email» y «Fecha de alta» (columnheader)
    - expect: no hay ninguna fila con «luis@bancomislata.es», ni con «23456789D», ni con «45678901G»
  5. Partida: pulsar «Nuevo trabajador», escribir en el diálogo «Luis» en «Nombre», «Martínez» en «Apellidos», «23456789D» en «DNI», «luis@bancomislata.es» en «Email» y «luis2026» en «Contraseña», y pulsar «Guardar»
    - expect: el diálogo «Nuevo trabajador» se cierra y la tabla tiene una fila con «Luis», «Martínez», «23456789D», «luis@bancomislata.es» y la fecha de hoy (dd/MM/yyyy)
  6. Pulsar «Nuevo trabajador» (paso 1 del escenario)
    - expect: se abre el diálogo «Nuevo trabajador» (dialog, con heading nivel 2 «Nuevo trabajador») con los campos «Nombre», «Apellidos», «DNI», «Email» y «Contraseña» (textbox) vacíos y los botones «Cancelar» y «Guardar»
  7. En el diálogo, escribir «Luis» en «Nombre», «Gómez» en «Apellidos», «45678901G» en «DNI», «luis@bancomislata.es» en «Email» y «luisgomez1» en «Contraseña», y pulsar «Guardar» (paso 2 del escenario)
    - expect: el diálogo «Nuevo trabajador» sigue abierto
    - expect: los campos conservan lo escrito: «Nombre» = «Luis», «Apellidos» = «Gómez», «DNI» = «45678901G», «Email» = «luis@bancomislata.es», «Contraseña» = «luisgomez1»
    - expect: dentro del diálogo hay un `alert` (el panel de mensajes) con el texto «Ya hay un trabajador con ese email»
  8. Pulsar «Cancelar» en el diálogo
    - expect: el diálogo «Nuevo trabajador» se cierra
    - expect: no hay ninguna fila con «Gómez» ni con «45678901G»; la fila de «23456789D» tiene las celdas «Luis», «Martínez», «23456789D» y «luis@bancomislata.es»
  9. Recargar la página
    - expect: sigue en `/panel/trabajadores` con el encabezado «Trabajadores» (heading, nivel 1)
    - expect: no hay ninguna fila con «Gómez» ni con «45678901G»; la fila de «23456789D» tiene las celdas «Luis», «Martínez», «23456789D» y «luis@bancomislata.es», y es la única fila con «luis@bancomislata.es»

**Notes:**
  - Ningún elemento que usa el guion tiene `data-testid`: se localizan por rol y nombre.
  - Localizadores validados: menú `page.getByRole('navigation', { name: 'Menú del panel' }).getByRole('link', { name: 'Trabajadores' })`; diálogo `page.getByRole('dialog', { name: 'Nuevo trabajador' })` y dentro `getByRole('textbox', { name: 'Nombre' })`, etc., y `getByRole('button', { name: 'Guardar' })` / `{ name: 'Cancelar' }`; mensaje `page.getByRole('dialog', { name: 'Nuevo trabajador' }).getByRole('alert').filter({ hasText: 'Ya hay un trabajador con ese email' })` (1 elemento); fila de Luis Martínez `page.getByRole('row').filter({ hasText: '23456789D' })` (1 elemento). Las celdas son `cell` con el texto exacto.
  - El `alert` del mensaje tiene su propio botón «Cerrar», así que en el diálogo hay dos botones «Cerrar» (el de la cabecera y el del mensaje): no usar `getByRole('button', { name: 'Cerrar' })` sin acotar. El texto del `listitem` del mensaje es «Error: Ya hay un trabajador con ese email» (lleva delante «Error:»): comprobar con `toContainText` o `hasText`, no con texto exacto.
  - La contraseña de Luis Martínez no la fija el escenario: se usa «luis2026» (8 caracteres o más, como en ESC-06). Su DNI, «23456789D» (válido y distinto del «45678901G» de Luis Gómez).
  - Al abrir el diálogo, el foco va al botón «Cerrar» del diálogo, no al primer campo. Tras «Guardar» con éxito la app hace `POST /api/Trabajador` (200) y luego `GET /api/Trabajador` (200): esperar a que se cierre el diálogo y aparezca la fila. Tras «Guardar» con el email repetido el mensaje tarda lo que tarda el `POST`: esperar a que aparezca el `alert`.
  - Error provocado: al guardar a Luis Gómez con el email repetido, el back responde 422 a `POST /api/Trabajador` y la consola muestra «Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)» → `erroresEsperados: [/422/]`. Aparte de ese, sin errores en la consola ni respuestas 4xx/5xx en todo el recorrido.
  - El DNI y el email son únicos y el escenario fija sus valores exactos (no llevan `<timestamp>`): si quedan restos de una ejecución anterior, el paso 4 falla. Por eso la limpieza tiene que hacerse siempre al acabar, también si el test falla.
  - Para limpiar (al acabar, también si falla, para que la base quede solo con el Administrador): si el diálogo «Nuevo trabajador» sigue abierto, cerrarlo con su «Cancelar»; pulsar la fila de Luis Martínez (`page.getByRole('row').filter({ hasText: '23456789D' })`), se abre el diálogo «Editar trabajador»; pulsar su botón «Borrar»; sale el alertdialog «¿Borrar a Luis Martínez?» con el texto «Se borrará el trabajador. Esto no se puede deshacer.» y los botones «Cancelar» y «Aceptar»; «Aceptar» borra (`DELETE /api/Trabajador/<id>`), cierra los diálogos y la fila desaparece. Comprobado: tras recargar solo queda el Administrador. Luis Gómez no se llega a crear, así que no hay que borrarlo.
