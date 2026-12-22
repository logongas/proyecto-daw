# Email que no es de ningún trabajador Test Plan

## Application Overview

`ESC-02` de `/agents_plans/20261221-133310-0-banco-panel-trabajadores/spec.md` («Email que no es de ningún trabajador»).
Desde la portada de Banco Mislata, «Acceso de trabajadores» lleva a «Entrar al panel». Con un email que no
es de ningún trabajador (`nadie@bancomislata.es`) y la contraseña del Administrador (`admin1234`), al pulsar
«Entrar» el back responde 422, la app sigue en «Entrar al panel» y muestra «No hay ningún trabajador con ese
email» en los mensajes. No se crea sesión: al recargar y al ir a `/panel` sigue en «Entrar al panel». El
trabajador Administrador (`admin@bancomislata.es`) lo trae la app al arrancar.

## Test Scenarios

### 1. Panel de trabajadores

**Seed:** `banco/front/e2e/seed.spec.ts`

#### 1.1. test-002-email-desconocido

**File:** `banco/front/e2e/panel-trabajadores/test-002-email-desconocido.spec.ts`

**Steps:**
  1. Abrir la portada (la deja así el seed)
    - expect: se ve el encabezado «Banco Mislata» (heading, nivel 1) y el enlace «Acceso de trabajadores» (link)
  2. Pulsar el enlace «Acceso de trabajadores»
    - expect: la URL es `/entrar` y se ve el encabezado «Entrar al panel» (heading, nivel 1)
    - expect: hay los campos «Email» (textbox) y «Contraseña» (textbox) y el botón «Entrar» (button)
    - expect: no hay ningún mensaje (alert) con «No hay ningún trabajador con ese email»
  3. Escribir «nadie@bancomislata.es» en «Email», «admin1234» en «Contraseña» y pulsar el botón «Entrar»
    - expect: la URL sigue siendo `/entrar` y se ve el encabezado «Entrar al panel» (heading, nivel 1)
    - expect: en los mensajes (alert) se ve «No hay ningún trabajador con ese email» (el elemento de la lista dice «Error: No hay ningún trabajador con ese email»)
    - expect: el campo «Email» conserva «nadie@bancomislata.es»
    - expect: no se ve el encabezado «Panel de Banco Mislata»
  4. Recargar la página
    - expect: sigue en `/entrar` con el encabezado «Entrar al panel», los campos vacíos y sin el mensaje
  5. Ir a la URL `/panel`
    - expect: la app lleva a `/entrar` y se ve el encabezado «Entrar al panel» (no hay sesión)

**Notes:**
  - Ningún elemento que usa el guion tiene `data-testid`: se localizan por rol y nombre.
  - Los mensajes son un `div role="alert"` con un botón «Cerrar» y una lista; cada elemento lleva delante «Error:». Localizador validado (1 elemento): `page.getByRole('alert').filter({ hasText: 'No hay ningún trabajador con ese email' })`.
  - Tras pulsar «Entrar» la app hace `POST /api/Sesion`, que responde 422; esperar a que aparezca el alert antes de comprobar lo demás. Al cargar cualquier página hace `GET /api/Sesion` (200, también sin sesión).
  - Error provocado: el `POST /api/Sesion` con el email desconocido responde 422 y la consola muestra «Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)» → `erroresEsperados: [/422/]`.
  - El test no crea datos: no hay nada que limpiar.
