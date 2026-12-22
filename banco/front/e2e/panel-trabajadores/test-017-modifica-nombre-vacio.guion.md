# Borra el nombre Test Plan

## Application Overview

`ESC-17` de `/agents_plans/20261221-133310-0-banco-panel-trabajadores/spec.md` («Borra el nombre»).
El Administrador (el trabajador inicial que trae la app: `admin@bancomislata.es` / `admin1234`) entra en el panel,
abre «Trabajadores» y da de alta por la interfaz la partida: Carmen Soler (34567890V, carmen@bancomislata.es,
contraseña carmen2026). Pulsa la fila de Carmen Soler, se abre «Editar trabajador», vacía «Nombre» y pulsa
«Guardar»: el front no envía nada al back, el diálogo sigue abierto y sale «Escribe el nombre» en sus mensajes. Al
cancelar y tras recargar, Carmen sigue llamándose Carmen Soler. Al acabar (también si falla), el test borra a
Carmen por la app, para que la base quede solo con el Administrador.

## Test Scenarios

### 1. Panel de trabajadores

**Seed:** `banco/front/e2e/seed.spec.ts`

#### 1.1. test-017-modifica-nombre-vacio

**File:** `banco/front/e2e/panel-trabajadores/test-017-modifica-nombre-vacio.spec.ts`

**Steps:**
  1. Abrir la portada (la deja así el seed)
    - expect: se ve el encabezado «Banco Mislata» (heading, nivel 1) y el enlace «Acceso de trabajadores» (link)
  2. Pulsar el enlace «Acceso de trabajadores»
    - expect: la URL es `/entrar` y se ve el encabezado «Entrar al panel» (heading, nivel 1)
  3. Escribir «admin@bancomislata.es» en «Email» (textbox), «admin1234» en «Contraseña» (textbox) y pulsar el botón «Entrar»
    - expect: la URL es `/panel` y se ve el encabezado «Panel de Banco Mislata» (heading, nivel 1), con «Administrador» en la cabecera
  4. Pulsar el link «Trabajadores» del menú lateral (navigation «Menú del panel»)
    - expect: la URL es `/panel/trabajadores` y se ven el encabezado «Trabajadores» (heading, nivel 1), el botón «Nuevo trabajador» y una tabla con las columnas «Nombre», «Apellidos», «DNI», «Email» y «Fecha de alta» (columnheader)
    - expect: no hay ninguna fila con «34567890V» ni con «carmen@bancomislata.es»
  5. Partida: pulsar «Nuevo trabajador»
    - expect: se abre el diálogo «Nuevo trabajador» (dialog) con los campos «Nombre», «Apellidos», «DNI», «Email» y «Contraseña» (textbox) y los botones «Cancelar» y «Guardar»
  6. Partida: en el diálogo, escribir «Carmen» en «Nombre», «Soler» en «Apellidos», «34567890V» en «DNI», «carmen@bancomislata.es» en «Email» y «carmen2026» en «Contraseña», y pulsar «Guardar»
    - expect: el diálogo «Nuevo trabajador» se cierra
    - expect: hay una fila de Carmen (la que tiene «34567890V») con las celdas «Carmen», «Soler», «34567890V», «carmen@bancomislata.es» y una fecha de alta (dd/MM/yyyy), que se anota para los pasos 9 y 10
  7. Pulsar la fila de Carmen Soler (paso 1 del escenario)
    - expect: se abre el diálogo «Editar trabajador» (dialog, con heading nivel 2 «Editar trabajador»)
    - expect: el diálogo muestra «Fecha de alta» (term) con la fecha anotada (definition) y los campos «Nombre» = «Carmen», «Apellidos» = «Soler», «DNI» = «34567890V», «Email» = «carmen@bancomislata.es» y «Contraseña» vacío
    - expect: tiene los botones «Cancelar», «Guardar» y «Borrar»
  8. Vaciar «Nombre» y pulsar «Guardar» (paso 2 del escenario)
    - expect: el diálogo «Editar trabajador» sigue abierto
    - expect: dentro del diálogo hay un `alert` (el panel de mensajes) con el texto «Escribe el nombre»
    - expect: los campos conservan lo escrito: «Nombre» vacío, «Apellidos» = «Soler», «DNI» = «34567890V», «Email» = «carmen@bancomislata.es»
  9. Pulsar «Cancelar» en el diálogo
    - expect: el diálogo «Editar trabajador» se cierra
    - expect: la fila de Carmen («34567890V») sigue con las celdas «Carmen», «Soler», «34567890V», «carmen@bancomislata.es» y la fecha de alta anotada en el paso 6
  10. Recargar la página
    - expect: sigue en `/panel/trabajadores` con el encabezado «Trabajadores» (heading, nivel 1)
    - expect: la fila de Carmen («34567890V») tiene las celdas «Carmen», «Soler», «34567890V», «carmen@bancomislata.es» y la fecha de alta anotada en el paso 6 (Carmen sigue llamándose Carmen Soler)

**Notes:**
  - Ningún elemento que usa el guion tiene `data-testid` (comprobado en el campo «Nombre» y el botón «Guardar» del diálogo): se localizan por rol y nombre.
  - Localizadores validados: menú `page.getByRole('navigation', { name: 'Menú del panel' }).getByRole('link', { name: 'Trabajadores' })`; fila de Carmen `page.getByRole('row').filter({ hasText: '34567890V' })` (1 elemento); diálogo `page.getByRole('dialog', { name: 'Editar trabajador' })` y dentro `getByRole('textbox', { name: 'Nombre' })`, `getByRole('button', { name: 'Guardar' })` / `{ name: 'Cancelar' }` / `{ name: 'Borrar' }`; mensaje `page.getByRole('dialog', { name: 'Editar trabajador' }).getByRole('alert').filter({ hasText: 'Escribe el nombre' })` (1 elemento).
  - Para vaciar «Nombre» basta con `fill('')` en el campo.
  - Mientras el diálogo está abierto, la tabla de detrás no es accesible por rol (`getByRole('row')` no la encuentra): comprobar la fila solo después de cerrar el diálogo.
  - El `alert` del mensaje tiene su propio botón «Cerrar», así que en el diálogo hay dos botones «Cerrar» (el de la cabecera y el del mensaje): no usar `getByRole('button', { name: 'Cerrar' })` sin acotar. El texto del `listitem` del mensaje es «Error: Escribe el nombre»: comprobar con `toContainText` o `hasText`.
  - La validación del nombre vacío la hace el front: al pulsar «Guardar» no sale ninguna petición `PUT /api/Trabajador/<id>`, ni errores en la consola ni respuestas 4xx/5xx. No hay errores provocados que declarar (sin `erroresEsperados`).
  - Formato de la fecha de alta: `dd/MM/yyyy` (en la observación, «22/12/2026»). No se compara con la fecha de hoy: se lee de la fila de Carmen tras el alta.
  - Al abrir los diálogos, el foco va a su botón «Cerrar», no al primer campo.
  - Red: «Guardar» del alta hace `POST /api/Trabajador` (200) y luego `GET /api/Trabajador` (200): esperar a que se cierre el diálogo y aparezca la fila. Al pulsar la fila, `GET /api/Trabajador/<id>` (200).
  - El DNI y el email son únicos y el escenario fija sus valores exactos (no llevan `<timestamp>`): si quedan restos de una ejecución anterior, el paso 4 falla. Por eso la limpieza se hace siempre al acabar, también si el test falla.
  - Para limpiar (al acabar, también si falla, para que la base quede solo con el Administrador): si el diálogo «Editar trabajador» sigue abierto, cerrarlo con su «Cancelar»; con la sesión del Administrador en `/panel/trabajadores` (si no, entrar como Administrador `admin@bancomislata.es` / `admin1234` por «Acceso de trabajadores» y pulsar «Trabajadores» del menú), pulsar la fila de Carmen (`getByRole('row').filter({ hasText: '34567890V' })`, si existe), se abre «Editar trabajador»; pulsar su botón «Borrar»; sale el alertdialog «¿Borrar a Carmen Soler?» con los botones «Cancelar» y «Aceptar»; «Aceptar» borra (`DELETE /api/Trabajador/<id>`), cierra los diálogos y la fila desaparece. Comprobado: tras recargar solo queda el Administrador.
