# Modifica la contraseña de Carmen Test Plan

## Application Overview

`ESC-14` de `/agents_plans/20261221-133310-0-banco-panel-trabajadores/spec.md` («Cambia la contraseña»).
El Administrador (el trabajador inicial que trae la app: `admin@bancomislata.es` / `admin1234`) entra en el panel,
abre «Trabajadores» y da de alta por la interfaz la partida: Carmen Soler (34567890V, carmen@bancomislata.es,
contraseña carmen2026). Pulsa la fila de Carmen Soler, se abre «Editar trabajador», escribe la contraseña
«nuevaclave26» y pulsa «Guardar»: el diálogo se cierra y vuelve al listado, con Carmen igual que antes. Tras recargar
sigue igual. Después sale del panel e intenta entrar como Carmen con la contraseña antigua (`carmen2026`): no entra
(«La contraseña no es correcta»); con la nueva (`nuevaclave26`) sí entra en el panel, así que su contraseña pasa a
ser nuevaclave26. Al acabar (también si falla), el test vuelve a entrar como Administrador y borra a Carmen por
la app, para que la base quede solo con el Administrador.

## Test Scenarios

### 1. Panel de trabajadores

**Seed:** `banco/front/e2e/seed.spec.ts`

#### 1.1. test-014-modifica-contrasena

**File:** `banco/front/e2e/panel-trabajadores/test-014-modifica-contrasena.spec.ts`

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
    - expect: hay una fila de Carmen (la que tiene «34567890V») con las celdas «Carmen», «Soler», «34567890V», «carmen@bancomislata.es» y una fecha de alta (dd/MM/yyyy), que se anota para los pasos 8 y 9
  7. Pulsar la fila de Carmen Soler (paso 1 del escenario)
    - expect: se abre el diálogo «Editar trabajador» (dialog, con heading nivel 2 «Editar trabajador»)
    - expect: el diálogo muestra «Fecha de alta» (term) con la fecha anotada (definition) y los campos «Nombre» = «Carmen», «Apellidos» = «Soler», «DNI» = «34567890V», «Email» = «carmen@bancomislata.es» y «Contraseña» vacío, con el texto «Déjala vacía para no cambiarla»
    - expect: tiene los botones «Cancelar», «Guardar» y «Borrar»
  8. Escribir «nuevaclave26» en «Contraseña» y pulsar «Guardar» (paso 2 del escenario)
    - expect: el diálogo «Editar trabajador» se cierra y se ve el listado (heading «Trabajadores», nivel 1)
    - expect: la fila de Carmen («34567890V») sigue con las celdas «Carmen», «Soler», «34567890V», «carmen@bancomislata.es» y la misma fecha de alta anotada en el paso 6
  9. Recargar la página
    - expect: sigue en `/panel/trabajadores` con el encabezado «Trabajadores» (heading, nivel 1)
    - expect: la fila de Carmen («34567890V») tiene las celdas «Carmen», «Soler», «34567890V», «carmen@bancomislata.es» y la misma fecha de alta anotada en el paso 6
  10. Pulsar el botón «Salir» del menú lateral
    - expect: la URL es `/` y se ve el encabezado «Banco Mislata» (heading, nivel 1)
  11. Pulsar «Acceso de trabajadores», escribir «carmen@bancomislata.es» en «Email», «carmen2026» (la contraseña antigua) en «Contraseña» y pulsar «Entrar»
    - expect: sigue en `/entrar` con el encabezado «Entrar al panel» (heading, nivel 1)
    - expect: en los mensajes (alert) se ve «La contraseña no es correcta» (el elemento de la lista dice «Error: La contraseña no es correcta»)
  12. Cambiar «Contraseña» a «nuevaclave26» (el email sigue escrito) y pulsar «Entrar»
    - expect: la URL es `/panel` y se ve el encabezado «Panel de Banco Mislata» (heading, nivel 1), con el nombre «Carmen» en la cabecera (la contraseña es ahora nuevaclave26)

**Notes:**
  - Ningún elemento que usa el guion tiene `data-testid` (comprobado en el diálogo, el campo «Contraseña» y el botón «Guardar»): se localizan por rol y nombre.
  - Localizadores validados: fila de Carmen `page.getByRole('row').filter({ hasText: '34567890V' })` (1 elemento); diálogo `page.getByRole('dialog', { name: 'Editar trabajador' })` y dentro `getByRole('textbox', { name: 'Contraseña' })` y `getByRole('button', { name: 'Guardar' })`; mensajes `page.getByRole('alert').filter({ hasText: 'La contraseña no es correcta' })`. Menú: `page.getByRole('navigation', { name: 'Menú del panel' })` con el link «Trabajadores» y el button «Salir».
  - La contraseña no se ve en el listado ni en el diálogo (el campo sale siempre vacío): el cambio solo se comprueba entrando como Carmen (pasos 11 y 12).
  - Formato de la fecha de alta: `dd/MM/yyyy` (en la observación, «22/12/2026»). No se compara con la fecha de hoy: se lee de la fila de Carmen tras el alta.
  - Al abrir los diálogos, el foco va a su botón «Cerrar», no al primer campo.
  - Red: al pulsar la fila, `GET /api/Trabajador/<id>` (200); «Guardar» hace `PUT /api/Trabajador/<id>` (200) y luego `GET /api/Trabajador` (200): esperar a que se cierre el diálogo. «Salir» hace `DELETE /api/Sesion` (200) y lleva a `/`; «Entrar» hace `POST /api/Sesion`.
  - Error provocado: en el paso 11, el `POST /api/Sesion` con la contraseña antigua responde 422 y la consola muestra «Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)» → `erroresEsperados: [/422/]`. Esperar a que aparezca el alert antes de seguir. Sin más errores en la consola ni respuestas 4xx/5xx en el recorrido.
  - En la cabecera del panel sale solo el nombre del trabajador que ha entrado («Administrador» o «Carmen»).
  - El DNI y el email son únicos y el escenario fija sus valores exactos (no llevan `<timestamp>`): si quedan restos de una ejecución anterior, el paso 4 falla. Por eso la limpieza se hace siempre al acabar, también si el test falla.
  - Para limpiar (al acabar, también si falla, para que la base quede solo con el Administrador): si la sesión es la de Carmen, pulsar «Salir»; entrar como Administrador (`admin@bancomislata.es` / `admin1234`) por «Acceso de trabajadores»; pulsar «Trabajadores» del menú; pulsar la fila de Carmen (`getByRole('row').filter({ hasText: '34567890V' })`, si existe), se abre «Editar trabajador»; pulsar su botón «Borrar»; sale el alertdialog «¿Borrar a Carmen Soler?» con el texto «Se borrará el trabajador. Esto no se puede deshacer.» y los botones «Cancelar» y «Aceptar»; «Aceptar» borra, cierra los diálogos y la fila desaparece. Comprobado: tras recargar solo queda el Administrador.
