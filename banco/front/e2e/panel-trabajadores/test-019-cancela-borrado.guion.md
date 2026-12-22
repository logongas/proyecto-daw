# Cancela el borrado de Carmen Test Plan

## Application Overview

`ESC-19` de `/agents_plans/20261221-133310-0-banco-panel-trabajadores/spec.md` («Se arrepiente del borrado»).
El Administrador (el trabajador inicial que trae la app: `admin@bancomislata.es` / `admin1234`) entra en el panel,
abre «Trabajadores» y da de alta por la interfaz la partida: Carmen Soler (34567890V, carmen@bancomislata.es,
contraseña carmen2026). Pulsa «Trabajadores» del menú lateral, pulsa la fila de Carmen Soler (se abre el diálogo
«Editar trabajador»), pulsa «Borrar» y, en la confirmación «¿Borrar a Carmen Soler?», «Cancelar»: la
confirmación se cierra y sigue abierto el detalle de Carmen, sin borrar nada. Al cerrar el detalle Carmen sigue en el
listado, también tras recargar. Al acabar (también si falla), el test borra a Carmen por la app, para que la
base quede solo con el Administrador.

## Test Scenarios

### 1. Panel de trabajadores

**Seed:** `banco/front/e2e/seed.spec.ts`

#### 1.1. test-019-cancela-borrado

**File:** `banco/front/e2e/panel-trabajadores/test-019-cancela-borrado.spec.ts`

**Steps:**
  1. Abrir la portada (la deja así el seed)
    - expect: se ve el encabezado «Banco Mislata» (heading, nivel 1) y el enlace «Acceso de trabajadores» (link)
  2. Pulsar el enlace «Acceso de trabajadores»
    - expect: la URL es `/entrar` y se ve el encabezado «Entrar al panel» (heading, nivel 1)
  3. Escribir «admin@bancomislata.es» en «Email» (textbox), «admin1234» en «Contraseña» (textbox) y pulsar el botón «Entrar»
    - expect: la URL es `/panel` y se ve el encabezado «Panel de Banco Mislata» (heading, nivel 1)
  4. Partida: pulsar el link «Trabajadores» del menú lateral (navigation «Menú del panel»)
    - expect: la URL es `/panel/trabajadores` y se ven el encabezado «Trabajadores» (heading, nivel 1), el botón «Nuevo trabajador» y una tabla con las columnas «Nombre», «Apellidos», «DNI», «Email» y «Fecha de alta» (columnheader)
    - expect: no hay ninguna fila con «34567890V» ni con «carmen@bancomislata.es»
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
  10. Pulsar «Cancelar» en el alertdialog «¿Borrar a Carmen Soler?» (paso 4 del escenario)
    - expect: el alertdialog se cierra (no queda ningún alertdialog)
    - expect: sigue abierto el diálogo «Editar trabajador» con «Nombre» = «Carmen», «Apellidos» = «Soler», «DNI» = «34567890V» y «Email» = «carmen@bancomislata.es», y sus botones «Cancelar», «Guardar» y «Borrar»
  11. Pulsar «Cancelar» del diálogo «Editar trabajador» (para ver el listado)
    - expect: el diálogo «Editar trabajador» se cierra y en el listado sigue la fila de Carmen con las celdas «Carmen», «Soler», «34567890V» y «carmen@bancomislata.es»
  12. Recargar la página
    - expect: sigue en `/panel/trabajadores` con el encabezado «Trabajadores» (heading, nivel 1) y la fila de Carmen con las celdas «Carmen», «Soler», «34567890V» y «carmen@bancomislata.es»

**Notes:**
  - Ningún elemento que usa el guion tiene `data-testid` (comprobado en «Borrar» y en el «Cancelar» del alertdialog): se localizan por rol y nombre.
  - Localizadores validados: menú `page.getByRole('navigation', { name: 'Menú del panel' }).getByRole('link', { name: 'Trabajadores' })`; fila de Carmen `page.getByRole('row').filter({ hasText: '34567890V' })` (1 elemento); diálogos `page.getByRole('dialog', { name: 'Nuevo trabajador' })` y `page.getByRole('dialog', { name: 'Editar trabajador' })`, con sus botones dentro (`getByRole('button', { name: 'Borrar' })`, `{ name: 'Cancelar' }`); confirmación `page.getByRole('alertdialog', { name: '¿Borrar a Carmen Soler?' })` con `getByRole('button', { name: 'Cancelar' })` y `{ name: 'Aceptar' }`.
  - Hay dos botones «Cancelar» a la vez cuando está abierta la confirmación (el del alertdialog y el de «Editar trabajador»): buscarlos siempre dentro de su diálogo.
  - Tras «Cancelar» en la confirmación, `page.getByRole('alertdialog')` cuenta 0 y `page.getByRole('dialog')` cuenta 1 («Editar trabajador»); el foco vuelve al botón «Borrar».
  - «Cancelar» de la confirmación no hace ninguna petición a la red (ningún `DELETE /api/Trabajador/<id>`).
  - Al abrir los diálogos, el foco va a su botón «Cerrar»; en la confirmación, el foco va al propio alertdialog.
  - Pulsar «Trabajadores» del menú estando ya en `/panel/trabajadores` no cambia nada visible: el listado sigue igual.
  - En «Editar trabajador», «Contraseña» sale vacía (con el texto «Déjala vacía para no cambiarla») y hay un «Fecha de alta» de solo lectura (term/definition).
  - Red: «Guardar» del alta hace `POST /api/Trabajador` (200) y `GET /api/Trabajador` (200): esperar a que aparezca la fila. Al pulsar la fila, `GET /api/Trabajador/<id>` (200).
  - Sin errores en la consola ni respuestas 4xx/5xx en todo el recorrido.
  - El DNI y el email de Carmen son únicos y el escenario fija sus valores exactos (no llevan `<timestamp>`): si quedan restos de una ejecución anterior, el paso 4 falla. Por eso la limpieza se hace siempre al acabar, también si el test falla.
  - Para limpiar (al acabar, también si falla, para que la base quede solo con el Administrador): en `/panel/trabajadores` (entrando como Administrador si hace falta), si existe la fila con «34567890V»: pulsarla, se abre «Editar trabajador»; pulsar «Borrar»; sale el alertdialog «¿Borrar a Carmen Soler?»; «Aceptar» hace `DELETE /api/Trabajador/<id>` (200) y `GET /api/Trabajador` (200), cierra los diálogos y la fila desaparece. Comprobado: tras recargar solo queda el Administrador.
