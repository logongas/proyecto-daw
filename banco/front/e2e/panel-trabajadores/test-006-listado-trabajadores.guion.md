# Listado de trabajadores Test Plan

## Application Overview

`ESC-06` de `/agents_plans/20261221-133310-0-banco-panel-trabajadores/spec.md` («Ve el listado de trabajadores»).
El Administrador (el trabajador inicial que trae la app: `admin@bancomislata.es` / `admin1234`) entra en el panel,
abre «Trabajadores» y da de alta por la interfaz, en este orden, a Carmen Soler y a Luis Martínez (la partida del
escenario). Después pulsa «Trabajadores» en el menú y ve el listado: sale ordenado por apellidos (Banco Mislata,
Martínez, Soler), no por orden de alta, con el nombre, los apellidos, el DNI, el email y la fecha de alta
(dd/MM/yyyy) de cada uno, y sin ninguna columna de contraseña. Al acabar, el test borra por la app a los dos
trabajadores que ha creado.

## Test Scenarios

### 1. Panel de trabajadores

**Seed:** `banco/front/e2e/seed.spec.ts`

#### 1.1. test-006-listado-trabajadores

**File:** `banco/front/e2e/panel-trabajadores/test-006-listado-trabajadores.spec.ts`

**Steps:**
  1. Abrir la portada (la deja así el seed)
    - expect: se ve el encabezado «Banco Mislata» (heading, nivel 1) y el enlace «Acceso de trabajadores» (link)
  2. Pulsar el enlace «Acceso de trabajadores»
    - expect: la URL es `/entrar` y se ve el encabezado «Entrar al panel» (heading, nivel 1)
  3. Escribir «admin@bancomislata.es» en «Email» (textbox), «admin1234» en «Contraseña» (textbox) y pulsar el botón «Entrar»
    - expect: la URL es `/panel` y se ve el encabezado «Panel de Banco Mislata» (heading, nivel 1)
  4. Pulsar el link «Trabajadores» del menú lateral (navigation «Menú del panel»)
    - expect: la URL es `/panel/trabajadores` y se ven el encabezado «Trabajadores» (heading, nivel 1), el botón «Nuevo trabajador» y una tabla con las columnas «Nombre», «Apellidos», «DNI», «Email» y «Fecha de alta» (columnheader)
    - expect: no hay ninguna fila con «34567890V» ni con «23456789D»
  5. Pulsar «Nuevo trabajador»
    - expect: se abre el diálogo «Nuevo trabajador» (dialog, con heading nivel 2 «Nuevo trabajador») con los campos «Nombre», «Apellidos», «DNI», «Email» y «Contraseña» (textbox) y los botones «Cancelar» y «Guardar»
  6. En el diálogo, escribir «Carmen» en «Nombre», «Soler» en «Apellidos», «34567890V» en «DNI», «carmen@bancomislata.es» en «Email» y «carmen2026» en «Contraseña», y pulsar «Guardar»
    - expect: el diálogo «Nuevo trabajador» se cierra y la tabla tiene una fila con «Carmen», «Soler», «34567890V», «carmen@bancomislata.es» y la fecha de hoy (dd/MM/yyyy)
  7. Pulsar «Nuevo trabajador», escribir «Luis» en «Nombre», «Martínez» en «Apellidos», «23456789D» en «DNI», «luis@bancomislata.es» en «Email» y «luis2026» en «Contraseña», y pulsar «Guardar»
    - expect: el diálogo «Nuevo trabajador» se cierra y la tabla tiene una fila con «Luis», «Martínez», «23456789D», «luis@bancomislata.es» y la fecha de hoy (dd/MM/yyyy)
  8. Recargar la página y pulsar el link «Trabajadores» del menú lateral (paso 1 del escenario)
    - expect: la URL es `/panel/trabajadores` y se ve el encabezado «Trabajadores» (heading, nivel 1)
  9. Ver el listado (paso 2 del escenario)
    - expect: las filas del Administrador (12345678Z), de Luis (23456789D) y de Carmen (34567890V) salen en este orden relativo: Administrador / Banco Mislata, Luis / Martínez, Carmen / Soler (ordenado por apellidos, no por orden de alta)
    - expect: la fila del Administrador tiene las celdas «Administrador», «Banco Mislata», «12345678Z», «admin@bancomislata.es» y una fecha con formato dd/MM/yyyy
    - expect: la fila de Luis tiene las celdas «Luis», «Martínez», «23456789D», «luis@bancomislata.es» y la fecha de hoy (dd/MM/yyyy)
    - expect: la fila de Carmen tiene las celdas «Carmen», «Soler», «34567890V», «carmen@bancomislata.es» y la fecha de hoy (dd/MM/yyyy)
    - expect: las columnas de la tabla son solo «Nombre», «Apellidos», «DNI», «Email» y «Fecha de alta»: no hay columna «Contraseña», y en la tabla no aparecen «carmen2026» ni «luis2026»

**Notes:**
  - Ningún elemento que usa el guion tiene `data-testid`: se localizan por rol y nombre.
  - Localizadores validados: menú `page.getByRole('navigation', { name: 'Menú del panel' }).getByRole('link', { name: 'Trabajadores' })`; diálogo `page.getByRole('dialog', { name: 'Nuevo trabajador' })` y dentro `getByRole('textbox', { name: 'Nombre' })`, etc., y `getByRole('button', { name: 'Guardar' })`; fila `page.getByRole('row').filter({ hasText: '34567890V' })` (1 elemento). Las celdas son `cell` con el texto exacto.
  - Para el orden: comprobar el orden relativo de las tres filas propias (por ejemplo, con los índices de las filas que contienen «12345678Z», «23456789D» y «34567890V» en `page.getByRole('row')`), no el número total de filas.
  - Formato de la fecha de alta: `dd/MM/yyyy` (p. ej. «22/12/2026»); la API devuelve `fechaAlta` como `2026-12-22`. La fecha del Administrador es la del día en que se creó la base (no es la de hoy): solo se comprueba el formato. La «fecha de hoy» se calcula con la hora local del navegador; puede fallar si el test cruza la medianoche.
  - Al abrir el diálogo, el foco va al botón «Cerrar» del diálogo, no al primer campo. Tras «Guardar» la app hace `POST /api/Trabajador` (200) y luego `GET /api/Trabajador` (200): esperar a que se cierre el diálogo y aparezca la fila.
  - Al cargar «Trabajadores» la app hace `GET /api/Trabajador` (200); al cargar cualquier página, `GET /api/Sesion` (200). La respuesta de `GET /api/Trabajador` no lleva la contraseña.
  - Sin errores en la consola ni respuestas 4xx/5xx en todo el recorrido.
  - Para limpiar (al acabar, también si falla, para que la base quede solo con el Administrador): pulsar la fila del trabajador (`page.getByRole('row').filter({ hasText: '34567890V' })`), se abre el diálogo «Editar trabajador»; pulsar su botón «Borrar»; sale el alertdialog «¿Borrar a Carmen Soler?» con el texto «Se borrará el trabajador. Esto no se puede deshacer.» y los botones «Cancelar» y «Aceptar»; «Aceptar» hace `DELETE /api/Trabajador/<id>` (200), cierra los diálogos y la fila desaparece. Igual con Luis («23456789D», «¿Borrar a Luis Martínez?»). Comprobado: tras recargar solo queda el Administrador.
