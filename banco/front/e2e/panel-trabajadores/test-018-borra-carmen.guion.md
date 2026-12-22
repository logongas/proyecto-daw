# Borrado de Carmen Test Plan

## Application Overview

`ESC-18` de `/agents_plans/20261221-133310-0-banco-panel-trabajadores/spec.md` («Borra a Carmen»).
El Administrador (el trabajador inicial que trae la app: `admin@bancomislata.es` / `admin1234`) entra en el panel,
abre «Trabajadores» y da de alta por la interfaz la partida: Carmen Soler (34567890V, carmen@bancomislata.es,
contraseña carmen2026). Pulsa «Trabajadores» del menú lateral, pulsa la fila de Carmen Soler (se abre el diálogo
«Editar trabajador»), pulsa «Borrar» y, en la confirmación «¿Borrar a Carmen Soler?», «Aceptar»: los
diálogos se cierran y en el listado ya no sale Carmen, tampoco tras recargar. Después da de alta otro trabajador
(«Otra <timestamp>» «Prueba», 45678901G) con el email carmen@bancomislata.es y la app lo guarda. Al acabar (también si
falla), el test borra por la app a Carmen (si sigue) y al otro trabajador, para que la base quede solo con el
Administrador.

## Test Scenarios

### 1. Panel de trabajadores

**Seed:** `banco/front/e2e/seed.spec.ts`

#### 1.1. test-018-borra-carmen

**File:** `banco/front/e2e/panel-trabajadores/test-018-borra-carmen.spec.ts`

**Steps:**
  1. Abrir la portada (la deja así el seed)
    - expect: se ve el encabezado «Banco Mislata» (heading, nivel 1) y el enlace «Acceso de trabajadores» (link)
  2. Pulsar el enlace «Acceso de trabajadores»
    - expect: la URL es `/entrar` y se ve el encabezado «Entrar al panel» (heading, nivel 1)
  3. Escribir «admin@bancomislata.es» en «Email» (textbox), «admin1234» en «Contraseña» (textbox) y pulsar el botón «Entrar»
    - expect: la URL es `/panel` y se ve el encabezado «Panel de Banco Mislata» (heading, nivel 1)
  4. Partida: pulsar el link «Trabajadores» del menú lateral (navigation «Menú del panel»)
    - expect: la URL es `/panel/trabajadores` y se ven el encabezado «Trabajadores» (heading, nivel 1), el botón «Nuevo trabajador» y una tabla con las columnas «Nombre», «Apellidos», «DNI», «Email» y «Fecha de alta» (columnheader)
    - expect: no hay ninguna fila con «34567890V», ni con «45678901G», ni con «carmen@bancomislata.es»
  5. Partida: pulsar «Nuevo trabajador»
    - expect: se abre el diálogo «Nuevo trabajador» (dialog) con los campos «Nombre», «Apellidos», «DNI», «Email» y «Contraseña» (textbox) y los botones «Cancelar» y «Guardar»
  6. Partida: en el diálogo, escribir «Carmen» en «Nombre», «Soler» en «Apellidos», «34567890V» en «DNI», «carmen@bancomislata.es» en «Email» y «carmen2026» en «Contraseña», y pulsar «Guardar»
    - expect: el diálogo «Nuevo trabajador» se cierra
    - expect: hay una fila de Carmen (la que tiene «34567890V») con las celdas «Carmen», «Soler», «34567890V» y «carmen@bancomislata.es»
  7. Pulsar el link «Trabajadores» del menú lateral (paso 1 del escenario)
    - expect: sigue en `/panel/trabajadores` con el encabezado «Trabajadores» (heading, nivel 1) y la fila de Carmen («34567890V»)
  8. Pulsar la fila de Carmen Soler (paso 2 del escenario)
    - expect: se abre el diálogo «Editar trabajador» (dialog, con heading nivel 2 «Editar trabajador») con «Nombre» = «Carmen», «Apellidos» = «Soler», «DNI» = «34567890V» y «Email» = «carmen@bancomislata.es»
    - expect: tiene los botones «Cancelar», «Guardar» y «Borrar»
  9. Pulsar el botón «Borrar» del diálogo «Editar trabajador» (paso 3 del escenario)
    - expect: se abre el alertdialog «¿Borrar a Carmen Soler?» (heading nivel 2 con ese texto) con el texto «Se borrará el trabajador. Esto no se puede deshacer.» y los botones «Cancelar» y «Aceptar»
  10. Pulsar «Aceptar» en el alertdialog (paso 4 del escenario)
    - expect: el alertdialog y el diálogo «Editar trabajador» se cierran
    - expect: sigue en `/panel/trabajadores` con el encabezado «Trabajadores» (heading, nivel 1); la fila del Administrador («12345678Z») sigue y no hay ninguna fila con «34567890V» ni con «carmen@bancomislata.es»
  11. Recargar la página
    - expect: sigue en `/panel/trabajadores` con el encabezado «Trabajadores» (heading, nivel 1); no hay ninguna fila con «34567890V» ni con «carmen@bancomislata.es»
  12. Pulsar «Nuevo trabajador», escribir «Otra <timestamp>» en «Nombre», «Prueba» en «Apellidos», «45678901G» en «DNI», «carmen@bancomislata.es» en «Email» y «otra2026» en «Contraseña», y pulsar «Guardar» (espera del escenario: se puede dar de alta otro trabajador con carmen@bancomislata.es)
    - expect: el diálogo «Nuevo trabajador» se cierra, sin mensajes de error
    - expect: hay una fila (la que tiene «45678901G») con las celdas «Otra <timestamp>», «Prueba», «45678901G» y «carmen@bancomislata.es»
  13. Recargar la página
    - expect: la fila con «45678901G» sigue, con las celdas «Otra <timestamp>», «Prueba», «45678901G» y «carmen@bancomislata.es»; no hay ninguna fila con «34567890V»

**Notes:**
  - Ningún elemento que usa el guion tiene `data-testid` (comprobado en «Borrar» y «Aceptar»): se localizan por rol y nombre.
  - Localizadores validados: menú `page.getByRole('navigation', { name: 'Menú del panel' }).getByRole('link', { name: 'Trabajadores' })`; fila de Carmen `page.getByRole('row').filter({ hasText: '34567890V' })`; fila del otro trabajador `page.getByRole('row').filter({ hasText: '45678901G' })`; filas con el email `page.getByRole('row').filter({ hasText: 'carmen@bancomislata.es' })` (1 tras el alta del otro); diálogos `page.getByRole('dialog', { name: 'Nuevo trabajador' })` y `page.getByRole('dialog', { name: 'Editar trabajador' })` con su `getByRole('button', { name: 'Borrar' })`; confirmación `page.getByRole('alertdialog', { name: '¿Borrar a Carmen Soler?' })` con `getByRole('button', { name: 'Aceptar' })`.
  - Los campos y botones de un diálogo se buscan dentro de él (`dialog.getByRole('textbox', { name: 'Nombre' })`...), validado al dar de alta al otro trabajador.
  - En «Editar trabajador», «Contraseña» sale vacía (con el texto «Déjala vacía para no cambiarla») y hay un «Fecha de alta» de solo lectura (term/definition).
  - Pulsar «Trabajadores» del menú estando ya en `/panel/trabajadores` no cambia nada visible: el listado sigue igual.
  - Al abrir los diálogos, el foco va a su botón «Cerrar»; en la confirmación, el foco va al propio alertdialog.
  - Red: al pulsar la fila, `GET /api/Trabajador/<id>` (200); «Aceptar» hace `DELETE /api/Trabajador/<id>` (200) y luego `GET /api/Trabajador` (200): esperar a que desaparezca la fila. «Guardar» del alta hace `POST /api/Trabajador` (200) y `GET /api/Trabajador` (200): esperar a que aparezca la fila.
  - El nombre del otro trabajador lleva `<timestamp>` (en la observación, «Otra 20261222014027»). El DNI 45678901G es válido (letra correcta) y distinto del de Carmen; el email es el exacto del escenario, que es lo que se prueba.
  - Sin errores en la consola ni respuestas 4xx/5xx en todo el recorrido.
  - El DNI y el email de Carmen son únicos y el escenario fija sus valores exactos (no llevan `<timestamp>`): si quedan restos de una ejecución anterior (Carmen o el otro trabajador con carmen@bancomislata.es), el paso 4 falla. Por eso la limpieza se hace siempre al acabar, también si el test falla.
  - Para limpiar (al acabar, también si falla, para que la base quede solo con el Administrador): en `/panel/trabajadores` (entrando como Administrador si hace falta), por cada fila con «34567890V» o «45678901G» que exista: pulsar la fila, se abre «Editar trabajador»; pulsar «Borrar»; sale el alertdialog «¿Borrar a <Nombre> <Apellidos>?» (p. ej. «¿Borrar a Otra <timestamp> Prueba?»); «Aceptar» hace `DELETE /api/Trabajador/<id>` (200), cierra los diálogos y la fila desaparece. Comprobado: tras recargar solo queda el Administrador.
