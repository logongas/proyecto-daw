# Pone el DNI de otro trabajador Test Plan

## Application Overview

`ESC-24` de `/agents_plans/20261221-133310-0-banco-panel-trabajadores/spec.md` («Pone el DNI de otro trabajador»).
El Administrador (el trabajador inicial que trae la app: `admin@bancomislata.es` / `admin1234`) entra en el panel,
abre «Trabajadores» y da de alta por la interfaz la partida: Luis Martínez (23456789D, luis@bancomislata.es,
contraseña luis2026) y Carmen Soler (34567890V, carmen@bancomislata.es, contraseña carmen2026). Pulsa la fila de
Carmen Soler, se abre «Editar trabajador», cambia el DNI a «23456789D» y pulsa «Guardar»: el back responde 422, el
diálogo sigue abierto con lo escrito y sale «Ya hay un trabajador con ese DNI» en sus mensajes. Al cancelar y tras
recargar, Carmen sigue con `34567890V`. Al acabar (también si falla), el test borra a Carmen y a Luis por la
app, para que la base quede solo con el Administrador.

## Test Scenarios

### 1. Panel de trabajadores

**Seed:** `banco/front/e2e/seed.spec.ts`

#### 1.1. test-024-modifica-dni-repetido

**File:** `banco/front/e2e/panel-trabajadores/test-024-modifica-dni-repetido.spec.ts`

**Steps:**
  1. Abrir la portada (la deja así el seed)
    - expect: se ve el encabezado «Banco Mislata» (heading, nivel 1) y el enlace «Acceso de trabajadores» (link)
  2. Pulsar el enlace «Acceso de trabajadores»
    - expect: la URL es `/entrar` y se ve el encabezado «Entrar al panel» (heading, nivel 1)
  3. Escribir «admin@bancomislata.es» en «Email» (textbox), «admin1234» en «Contraseña» (textbox) y pulsar el botón «Entrar»
    - expect: la URL es `/panel` y se ve el encabezado «Panel de Banco Mislata» (heading, nivel 1), con «Administrador» en la cabecera
  4. Pulsar el link «Trabajadores» del menú lateral (navigation «Menú del panel»)
    - expect: la URL es `/panel/trabajadores` y se ven el encabezado «Trabajadores» (heading, nivel 1), el botón «Nuevo trabajador» y una tabla con las columnas «Nombre», «Apellidos», «DNI», «Email» y «Fecha de alta» (columnheader)
    - expect: no hay ninguna fila con «23456789D», «luis@bancomislata.es», «34567890V» ni «carmen@bancomislata.es»
  5. Partida: pulsar «Nuevo trabajador», escribir en el diálogo «Luis» en «Nombre», «Martínez» en «Apellidos», «23456789D» en «DNI», «luis@bancomislata.es» en «Email» y «luis2026» en «Contraseña», y pulsar «Guardar»
    - expect: el diálogo «Nuevo trabajador» se cierra y la tabla tiene una fila («23456789D») con las celdas «Luis», «Martínez», «23456789D», «luis@bancomislata.es» y una fecha de alta (dd/MM/yyyy)
  6. Partida: pulsar «Nuevo trabajador», escribir en el diálogo «Carmen» en «Nombre», «Soler» en «Apellidos», «34567890V» en «DNI», «carmen@bancomislata.es» en «Email» y «carmen2026» en «Contraseña», y pulsar «Guardar»
    - expect: el diálogo «Nuevo trabajador» se cierra y la tabla tiene una fila («34567890V») con las celdas «Carmen», «Soler», «34567890V», «carmen@bancomislata.es» y una fecha de alta (dd/MM/yyyy)
  7. Pulsar la fila de Carmen Soler (paso 1 del escenario)
    - expect: se abre el diálogo «Editar trabajador» (dialog, con heading nivel 2 «Editar trabajador»)
    - expect: el diálogo muestra «Fecha de alta» (term) con su fecha (definition) y los campos «Nombre» = «Carmen», «Apellidos» = «Soler», «DNI» = «34567890V», «Email» = «carmen@bancomislata.es» y «Contraseña» vacío, con el texto «Déjala vacía para no cambiarla»
    - expect: tiene los botones «Cancelar», «Guardar» y «Borrar»
  8. Cambiar «DNI» a «23456789D» y pulsar «Guardar» (paso 2 del escenario)
    - expect: el diálogo «Editar trabajador» sigue abierto
    - expect: dentro del diálogo hay un `alert` (el panel de mensajes) con el texto «Ya hay un trabajador con ese DNI»
    - expect: los campos conservan lo escrito: «Nombre» = «Carmen», «Apellidos» = «Soler», «DNI» = «23456789D», «Email» = «carmen@bancomislata.es»
  9. Pulsar «Cancelar» en el diálogo
    - expect: el diálogo «Editar trabajador» se cierra
    - expect: la fila de «carmen@bancomislata.es» tiene las celdas «Carmen», «Soler», «34567890V» y «carmen@bancomislata.es»; la fila de «luis@bancomislata.es» sigue con «Luis», «Martínez», «23456789D» y «luis@bancomislata.es»
  10. Recargar la página
    - expect: sigue en `/panel/trabajadores` con el encabezado «Trabajadores» (heading, nivel 1)
    - expect: la fila de «carmen@bancomislata.es» tiene las celdas «Carmen», «Soler», «34567890V» y «carmen@bancomislata.es» (Carmen sigue con su DNI); la fila de «23456789D» es la de Luis («luis@bancomislata.es») y es la única fila con «23456789D»

**Notes:**
  - Ningún elemento que usa el guion tiene `data-testid` (comprobado en el campo «DNI» y el botón «Guardar» del diálogo): se localizan por rol y nombre.
  - Localizadores validados: menú `page.getByRole('navigation', { name: 'Menú del panel' }).getByRole('link', { name: 'Trabajadores' })`; diálogos `page.getByRole('dialog', { name: 'Nuevo trabajador' })` y `page.getByRole('dialog', { name: 'Editar trabajador' })`, y dentro `getByRole('textbox', { name: 'DNI' })`, etc., y `getByRole('button', { name: 'Guardar' })` / `{ name: 'Cancelar' }` / `{ name: 'Borrar' }`; fila de Carmen `page.getByRole('row').filter({ hasText: '34567890V' })` (1 elemento; para comprobar tras el error, mejor filtrar por `carmen@bancomislata.es`, que no cambia) y de Luis `page.getByRole('row').filter({ hasText: '23456789D' })`; mensaje `page.getByRole('dialog', { name: 'Editar trabajador' }).getByRole('alert').filter({ hasText: 'Ya hay un trabajador con ese DNI' })` (1 elemento).
  - El `alert` del mensaje tiene su propio botón «Cerrar», así que en el diálogo hay dos botones «Cerrar» (el de la cabecera y el del mensaje): no usar `getByRole('button', { name: 'Cerrar' })` sin acotar. El texto del `listitem` del mensaje es «Error: Ya hay un trabajador con ese DNI»: comprobar con `toContainText` o `hasText`.
  - Los emails y contraseñas de Luis y Carmen no los fija el escenario: se usan los de los demás escenarios (luis@bancomislata.es / luis2026, carmen@bancomislata.es / carmen2026), distintos entre sí para que lo único repetido sea el DNI.
  - Al abrir los diálogos, el foco va a su botón «Cerrar», no al primer campo.
  - Red: «Guardar» del alta hace `POST /api/Trabajador` (200) y luego `GET /api/Trabajador` (200): esperar a que se cierre el diálogo y aparezca la fila. Al pulsar la fila, `GET /api/Trabajador/<id>` (200). «Guardar» de la edición hace `PUT /api/Trabajador/<id>`; esperar a que aparezca el `alert`.
  - Error provocado: en el paso 8, el `PUT /api/Trabajador/<id>` con el DNI de Luis responde 422 y la consola muestra «Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)» → `erroresEsperados: [/422/]`. Aparte de ese, sin errores en la consola ni respuestas 4xx/5xx en todo el recorrido.
  - El DNI y el email son únicos y el escenario fija sus valores exactos (no llevan `<timestamp>`): si quedan restos de una ejecución anterior, el paso 4 falla. Por eso la limpieza se hace siempre al acabar, también si el test falla.
  - Para limpiar (al acabar, también si falla, para que la base quede solo con el Administrador): si el diálogo «Editar trabajador» sigue abierto, cerrarlo con su «Cancelar»; para Carmen (`34567890V`) y Luis (`23456789D`), si existe su fila: pulsarla, se abre «Editar trabajador»; pulsar su botón «Borrar»; sale el alertdialog «¿Borrar a Carmen Soler?» (o «¿Borrar a Luis Martínez?») con los botones «Cancelar» y «Aceptar»; «Aceptar» borra (`DELETE /api/Trabajador/<id>`, 200), cierra los diálogos y la fila desaparece. Comprobado: tras recargar solo queda el Administrador.
