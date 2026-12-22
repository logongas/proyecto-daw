# Entrar en el panel Test Plan

## Application Overview

`ESC-01` de `/agents_plans/20261221-133310-0-banco-panel-trabajadores/spec.md` («Entra en el panel»).
Un trabajador entra en el panel de Banco Mislata desde la portada: «Acceso de trabajadores» lleva a
«Entrar al panel» y, con el email y la contraseña del Administrador (el trabajador inicial que trae la
app: `admin@bancomislata.es` / `admin1234`), se llega al panel con su cabecera, la bienvenida y el menú
lateral. La sesión se mantiene al recargar.

## Test Scenarios

### 1. Panel de trabajadores

**Seed:** `banco/front/e2e/seed.spec.ts`

#### 1.1. test-001-entra-en-el-panel

**File:** `banco/front/e2e/panel-trabajadores/test-001-entra-en-el-panel.spec.ts`

**Steps:**
  1. Abrir la portada (la deja así el seed)
    - expect: se ve el encabezado «Banco Mislata» (heading, nivel 1) y el enlace «Acceso de trabajadores» (link)
    - expect: no se ve el encabezado «Panel de Banco Mislata»
  2. Pulsar el enlace «Acceso de trabajadores»
    - expect: la URL es `/entrar` y se ve el encabezado «Entrar al panel» (heading, nivel 1)
    - expect: hay los campos «Email» (textbox) y «Contraseña» (textbox) y los botones «Cancelar» y «Entrar» (button)
  3. Escribir «admin@bancomislata.es» en «Email», «admin1234» en «Contraseña» y pulsar el botón «Entrar»
    - expect: la URL es `/panel`
    - expect: se ve el encabezado «Panel de Banco Mislata» (heading, nivel 1)
    - expect: en la cabecera, junto al título, se ve el texto «Administrador»
    - expect: se ve la frase de bienvenida «Elige una opción del menú para empezar.» (paragraph)
    - expect: se ve el menú lateral (navigation «Menú del panel») con, en este orden, «Clientes», «Bloqueados», «Límites», «Bancos», «Trabajadores», «Mis datos» y «Salir»
  4. Recargar la página
    - expect: sigue en `/panel` con el encabezado «Panel de Banco Mislata», «Administrador» en la cabecera y el menú «Menú del panel» con las mismas siete opciones

**Notes:**
  - Ningún elemento que usa el guion tiene `data-testid`: se localizan por rol y nombre.
  - En el menú, «Trabajadores» es un link (`/panel/trabajadores`) y «Salir» un button; «Clientes», «Bloqueados», «Límites», «Bancos» y «Mis datos» son opciones desactivadas (`link` desactivado con nombre accesible, `aria-disabled="true"` sin `href`): se localizan dentro de la navegación con `page.getByRole('navigation', { name: 'Menú del panel' }).getByRole('link', { name: 'Clientes', exact: true })` (como en `test-004-menu-opciones-desactivadas`).
  - «Administrador» no tiene rol: `page.getByText('Administrador', { exact: true })` (validado: 1 elemento).
  - Tras pulsar «Entrar» la app hace `POST /api/Sesion` (200) y navega a `/panel`: esperar a la URL o al encabezado antes de comprobar lo demás. Al cargar cualquier página hace `GET /api/Sesion` (200, también sin sesión).
  - El test no crea datos: no hay nada que limpiar. Cada test tiene su propio contexto de navegador, así que la sesión no pasa al siguiente.
  - Sin errores en la consola ni respuestas 4xx/5xx en todo el recorrido.
