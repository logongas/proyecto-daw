# No se puede borrar a sí mismo Test Plan

## Application Overview

`ESC-20` de `/agents_plans/20261221-133310-0-banco-panel-trabajadores/spec.md` («No se puede borrar a sí mismo»).
El Administrador (el trabajador inicial que trae la app: `admin@bancomislata.es` / `admin1234`) entra en el panel,
abre «Trabajadores» y da de alta por la interfaz la partida: Luis Martínez (23456789D, luis@bancomislata.es,
contraseña luis2026). Sale del panel y entra como Luis. Luis pulsa «Trabajadores» del menú lateral, pulsa su propia
fila (se abre «Editar trabajador»), pulsa «Borrar» y, en la confirmación «¿Borrar a Luis Martínez?»,
«Aceptar»: la confirmación se cierra, el diálogo «Editar trabajador» sigue abierto con sus datos y muestra en los
mensajes «No puedes borrarte a ti mismo». Tras cerrar el diálogo y recargar, Luis sigue en el listado y sigue
conectado (su nombre en la cabecera del panel). Al acabar (también si falla), el test sale, entra como Administrador
y borra a Luis por la app, para que la base quede solo con el Administrador.

## Test Scenarios

### 1. Panel de trabajadores

**Seed:** `banco/front/e2e/seed.spec.ts`

#### 1.1. test-020-borra-a-si-mismo

**File:** `banco/front/e2e/panel-trabajadores/test-020-borra-a-si-mismo.spec.ts`

**Steps:**
  1. Abrir la portada (la deja así el seed)
    - expect: se ve el encabezado «Banco Mislata» (heading, nivel 1) y el enlace «Acceso de trabajadores» (link)
  2. Pulsar el enlace «Acceso de trabajadores»
    - expect: la URL es `/entrar` y se ve el encabezado «Entrar al panel» (heading, nivel 1)
  3. Escribir «admin@bancomislata.es» en «Email» (textbox), «admin1234» en «Contraseña» (textbox) y pulsar el botón «Entrar»
    - expect: la URL es `/panel` y se ve el encabezado «Panel de Banco Mislata» (heading, nivel 1), con «Administrador» en la cabecera
  4. Partida: pulsar el link «Trabajadores» del menú lateral (navigation «Menú del panel»)
    - expect: la URL es `/panel/trabajadores` y se ven el encabezado «Trabajadores» (heading, nivel 1), el botón «Nuevo trabajador» y una tabla con las columnas «Nombre», «Apellidos», «DNI», «Email» y «Fecha de alta» (columnheader)
    - expect: no hay ninguna fila con «23456789D» ni con «luis@bancomislata.es»
  5. Partida: pulsar «Nuevo trabajador»
    - expect: se abre el diálogo «Nuevo trabajador» (dialog) con los campos «Nombre», «Apellidos», «DNI», «Email» y «Contraseña» (textbox) y los botones «Cancelar» y «Guardar»
  6. Partida: en el diálogo, escribir «Luis» en «Nombre», «Martínez» en «Apellidos», «23456789D» en «DNI», «luis@bancomislata.es» en «Email» y «luis2026» en «Contraseña», y pulsar «Guardar»
    - expect: el diálogo «Nuevo trabajador» se cierra
    - expect: hay una fila de Luis (la que tiene «23456789D») con las celdas «Luis», «Martínez», «23456789D» y «luis@bancomislata.es»
  7. Partida: pulsar el botón «Salir» del menú lateral
    - expect: la URL es `/` y se ve el encabezado «Banco Mislata» (heading, nivel 1)
  8. Partida: pulsar «Acceso de trabajadores», escribir «luis@bancomislata.es» en «Email», «luis2026» en «Contraseña» y pulsar «Entrar»
    - expect: la URL es `/panel` y se ve el encabezado «Panel de Banco Mislata» (heading, nivel 1), con «Luis» en la cabecera
  9. Pulsar el link «Trabajadores» del menú lateral (paso 1 del escenario)
    - expect: la URL es `/panel/trabajadores` con el encabezado «Trabajadores» (heading, nivel 1) y la fila de Luis («23456789D»)
  10. Pulsar la fila de Luis Martínez (paso 2 del escenario)
    - expect: se abre el diálogo «Editar trabajador» (dialog, con heading nivel 2 «Editar trabajador») con «Nombre» = «Luis», «Apellidos» = «Martínez», «DNI» = «23456789D» y «Email» = «luis@bancomislata.es»
    - expect: tiene los botones «Cancelar», «Guardar» y «Borrar»
  11. Pulsar el botón «Borrar» del diálogo «Editar trabajador» (paso 3 del escenario)
    - expect: se abre el alertdialog «¿Borrar a Luis Martínez?» (heading nivel 2 con ese texto) con el texto «Se borrará el trabajador. Esto no se puede deshacer.» y los botones «Cancelar» y «Aceptar»
  12. Pulsar «Aceptar» en el alertdialog (paso 4 del escenario)
    - expect: el alertdialog «¿Borrar a Luis Martínez?» se cierra
    - expect: el diálogo «Editar trabajador» sigue abierto, con «Nombre» = «Luis» y «DNI» = «23456789D»
    - expect: dentro del diálogo, en los mensajes (alert) se ve «No puedes borrarte a ti mismo» (el elemento de la lista dice «Error: No puedes borrarte a ti mismo»)
  13. Pulsar «Cancelar» del diálogo «Editar trabajador»
    - expect: el diálogo se cierra; sigue en `/panel/trabajadores` y la fila de Luis («23456789D») sigue
  14. Recargar la página
    - expect: sigue en `/panel/trabajadores` con el encabezado «Trabajadores» (heading, nivel 1) y «Luis» en la cabecera del panel (sigue conectado)
    - expect: la fila de Luis («23456789D») sigue con las celdas «Luis», «Martínez», «23456789D» y «luis@bancomislata.es»

**Notes:**
  - Ningún elemento que usa el guion tiene `data-testid` (comprobado en «Borrar»): se localizan por rol y nombre.
  - Localizadores validados: menú `page.getByRole('navigation', { name: 'Menú del panel' })` con el link «Trabajadores» y el button «Salir»; fila de Luis `page.getByRole('row').filter({ hasText: '23456789D' })` (1 elemento); diálogo `page.getByRole('dialog', { name: 'Editar trabajador' })` con su `getByRole('button', { name: 'Borrar' })`; confirmación `page.getByRole('alertdialog', { name: '¿Borrar a Luis Martínez?' })` con `getByRole('button', { name: 'Aceptar' })`; mensaje `page.getByRole('dialog', { name: 'Editar trabajador' }).getByRole('alert').filter({ hasText: 'No puedes borrarte a ti mismo' })` (1 elemento). Tras «Aceptar», `page.getByRole('alertdialog')` da 0.
  - Los campos y botones de un diálogo se buscan dentro de él (`dialog.getByRole('textbox', { name: 'Nombre' })`...).
  - En la cabecera del panel sale solo el nombre del trabajador que ha entrado («Administrador» o «Luis»).
  - Al abrir los diálogos, el foco va a su botón «Cerrar»; en la confirmación, al propio alertdialog. Tras el error, el foco vuelve a «Borrar».
  - Red: «Guardar» del alta hace `POST /api/Trabajador` (200) y `GET /api/Trabajador` (200); «Salir» hace `DELETE /api/Sesion` (200); «Entrar» hace `POST /api/Sesion` (200); al pulsar la fila, `GET /api/Trabajador/<id>` (200); «Aceptar» hace `DELETE /api/Trabajador/<id>`, que responde 422: esperar a que aparezca el alert antes de seguir.
  - Error provocado: en el paso 12, el `DELETE /api/Trabajador/<id>` responde 422 y la consola muestra «Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)» → `erroresEsperados: [/422/]`. Sin más errores en la consola ni respuestas 4xx/5xx en el recorrido.
  - El DNI 23456789D es el de Luis en el resto de escenarios del fichero; el escenario fija el email y la contraseña exactos. No llevan `<timestamp>`: si quedan restos de una ejecución anterior, el paso 4 falla. Por eso la limpieza se hace siempre al acabar, también si el test falla.
  - Para limpiar (al acabar, también si falla, para que la base quede solo con el Administrador): si hay un diálogo abierto, cerrarlo («Cancelar»); si la sesión es la de Luis, pulsar «Salir»; entrar como Administrador (`admin@bancomislata.es` / `admin1234`) por «Acceso de trabajadores»; pulsar «Trabajadores» del menú; pulsar la fila de Luis (`getByRole('row').filter({ hasText: '23456789D' })`, si existe), se abre «Editar trabajador»; pulsar «Borrar»; sale el alertdialog «¿Borrar a Luis Martínez?»; «Aceptar» hace `DELETE /api/Trabajador/<id>` (200), cierra los diálogos y la fila desaparece. Comprobado: tras recargar solo queda el Administrador.
