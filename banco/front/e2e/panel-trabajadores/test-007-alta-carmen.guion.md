# Alta de Carmen Test Plan

## Application Overview

`ESC-07` de `/agents_plans/20261221-133310-0-banco-panel-trabajadores/spec.md` («Da de alta a Carmen»).
El Administrador (el trabajador inicial que trae la app: `admin@bancomislata.es` / `admin1234`) entra en el panel,
abre «Trabajadores» y comprueba que no hay restos de Carmen (la partida «Solo existe el Administrador»). Pulsa
«Nuevo trabajador», escribe «Carmen», «Soler», «34567890V», «carmen@bancomislata.es» y «carmen2026» y pulsa
«Guardar»: el diálogo se cierra y en el listado salen el Administrador y Carmen Soler, con su DNI, su email y la
fecha de alta de hoy (dd/MM/yyyy). Tras recargar, Carmen sigue ahí. Al acabar (también si falla), el test da de
borrado a Carmen por la app, para que la base quede solo con el Administrador.

## Test Scenarios

### 1. Panel de trabajadores

**Seed:** `banco/front/e2e/seed.spec.ts`

#### 1.1. test-007-alta-carmen

**File:** `banco/front/e2e/panel-trabajadores/test-007-alta-carmen.spec.ts`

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
    - expect: no hay ninguna fila con «34567890V» ni con «carmen@bancomislata.es» (partida: solo existe el Administrador)
  5. Pulsar «Nuevo trabajador» (paso 1 del escenario)
    - expect: se abre el diálogo «Nuevo trabajador» (dialog, con heading nivel 2 «Nuevo trabajador») con los campos «Nombre», «Apellidos», «DNI», «Email» y «Contraseña» (textbox) y los botones «Cancelar» y «Guardar»
  6. En el diálogo, escribir «Carmen» en «Nombre», «Soler» en «Apellidos», «34567890V» en «DNI», «carmen@bancomislata.es» en «Email» y «carmen2026» en «Contraseña», y pulsar «Guardar» (paso 2 del escenario)
    - expect: el diálogo «Nuevo trabajador» se cierra
    - expect: en la tabla siguen la fila del Administrador («12345678Z») y hay una fila de Carmen Soler
    - expect: la fila de Carmen tiene las celdas «Carmen», «Soler», «34567890V», «carmen@bancomislata.es» y la fecha de hoy (dd/MM/yyyy)
  7. Recargar la página
    - expect: sigue en `/panel/trabajadores` con el encabezado «Trabajadores» (heading, nivel 1)
    - expect: la tabla tiene la fila del Administrador («12345678Z») y la fila de Carmen con las celdas «Carmen», «Soler», «34567890V», «carmen@bancomislata.es» y la fecha de hoy (dd/MM/yyyy)

**Notes:**
  - Ningún elemento que usa el guion tiene `data-testid`: se localizan por rol y nombre.
  - Localizadores validados: menú `page.getByRole('navigation', { name: 'Menú del panel' }).getByRole('link', { name: 'Trabajadores' })`; diálogo `page.getByRole('dialog', { name: 'Nuevo trabajador' })` y dentro `getByRole('textbox', { name: 'Nombre' })`, etc., y `getByRole('button', { name: 'Guardar' })`; fila de Carmen `page.getByRole('row').filter({ hasText: '34567890V' })` (1 elemento). Las celdas son `cell` con el texto exacto.
  - Solo se comprueban las filas propias (Administrador por su DNI «12345678Z» y Carmen por «34567890V»), no el número total de filas.
  - Formato de la fecha de alta: `dd/MM/yyyy` (p. ej. «22/12/2026»). La «fecha de hoy» se calcula con la hora local del navegador (zona Europe/Madrid en esta máquina); puede fallar si el test cruza la medianoche. La fecha del Administrador es la del día en que se creó la base, no la de hoy: no se comprueba.
  - Al abrir el diálogo, el foco va al botón «Cerrar» del diálogo, no al primer campo. Tras «Guardar» la app hace `POST /api/Trabajador` (200) y luego `GET /api/Trabajador` (200): esperar a que se cierre el diálogo y aparezca la fila.
  - Al cargar «Trabajadores» la app hace `GET /api/Trabajador` (200); al cargar cualquier página, `GET /api/Sesion` (200). Tras «Entrar», `POST /api/Sesion` (200).
  - Sin errores en la consola ni respuestas 4xx/5xx en todo el recorrido.
  - El DNI y el email son únicos y el escenario fija sus valores exactos (no llevan `<timestamp>`): si quedan restos de una ejecución anterior, el paso 4 falla. Por eso la limpieza tiene que hacerse siempre al acabar, también si el test falla.
  - Para limpiar (al acabar, también si falla, para que la base quede solo con el Administrador): pulsar la fila de Carmen (`page.getByRole('row').filter({ hasText: '34567890V' })`), se abre el diálogo «Editar trabajador» (dialog); pulsar su botón «Borrar»; sale el alertdialog «¿Borrar a Carmen Soler?» con el texto «Se borrará el trabajador. Esto no se puede deshacer.» y los botones «Cancelar» y «Aceptar»; «Aceptar» hace `DELETE /api/Trabajador/<id>` (200), cierra los diálogos y la fila desaparece. Comprobado: tras recargar solo queda el Administrador.
