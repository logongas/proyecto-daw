---
description: Fase 3 - front del panel - api y core/auth de la sesión, portada, entrar al panel, marco con cabecera y menú lateral, bienvenida y CRUD de trabajadores generado con las plantillas de la wiki, con sus tests.
---

# Fase 3 · Front del panel

Deja la aplicación completa en el navegador: portada, entrar al panel, panel con su menú lateral y el CRUD de
trabajadores, con sus tests unitarios.

Antes de cada tarea, leer la [Intención y las Decisiones de tareas.md](tareas.md), la [spec](spec.md)
(requisitos R-xx, pantallas P-01 a P-06 con sus RUI-xx, validaciones VAL-xx y escenarios ESC-xx),
`agents_wiki/comun/front/arquitectura.md` y el tema `agents_wiki/comun/front/crud/` (con el skill `k-wiki`), y
los skills `angular-developer` y `angular-material-developer`. La API está en `banco/back` (rutas en
`banco/comun/api.md` de la wiki o en `http://localhost:8180/v3/api-docs` con la app arrancada). Los textos
(títulos, botones, mensajes) son **exactamente** los de la spec. Lo que la wiki no diga o diga mal se resuelve
con sentido común y **se apunta en [tareas/registro.md](tareas/registro.md)**.

- [✅] **`api/` de sesión y trabajador, y `core/auth`.**
  - `api/sesion/sesion.model.ts` (`Sesion`: `tipoUsuario`, `idUsuario`, `nombre`, `apellidos`;
    `Credenciales`: `email`, `contrasena`) y `api/sesion/sesion-api.ts` (`SesionController`): `leer()`,
    `entrar(credenciales)` y `salir()` con `HttpClient` (`GET`, `POST` y `DELETE /api/Sesion`).
  - `api/trabajador/trabajador.model.ts` y `trabajador-api.ts` **generados con las plantillas** de
    `agents_wiki/comun/front/crud/templates/` (huecos: `Trabajador`, `trabajador`, `trabajador`,
    `trabajadores`, `Trabajadores`, `Nuevo trabajador`, `Editar trabajador`). Modelo: `id?`, `nombre`,
    `apellidos`, `dni`, `email`, `contrasena?` (la API no la devuelve), `fechaAlta?`.
  - `core/auth/`: `SesionService` (señal con la sesión actual o `null`; `cargar()` que llama a `leer()` y deja
    `null` con un `401`; `entrar()`; `salir()` que llama a la API, deja `null` y navega a la portada),
    `authGuard` (sin sesión cargada la pide; sin sesión → `/entrar`, RUI-08), `loginGuard` (con sesión →
    `/panel`) y `authInterceptor` (un `401` de cualquier ruta que no sea `/api/Sesion` → `/entrar`), registrado
    en `app.config.ts`.
  - Tests: `trabajador-api.spec.ts` (de la plantilla), `sesion-api.spec.ts`, guards e interceptor.
  - **Hecho cuando**: `npx ng build` y `npx ng test --watch=false` en `banco/front` pasan.

- [✅] **Portada, entrar al panel, marco del panel y bienvenida, con sus rutas.**
  - Rutas en `app.routes.ts` (como dice la arquitectura común): `''` portada (pública), `entrar` (con
    `loginGuard`), `panel` (con `authGuard`, carga el marco) con hijas `''` bienvenida y `trabajadores`
    (`loadChildren` de `features/trabajador/paginas/trabajador.routes.ts`; si aún no existe, crear el fichero
    con la ruta del listado vacía o una página provisional que la tarea siguiente sustituye), y `'**'` → `''`.
  - P-01 portada (`features/portada/paginas/portada/`): título «Banco Mislata», enlace «Acceso de
    trabajadores» → `/entrar`, el texto de la spec, botones «Hazte cliente» y «Entrar» **desactivados**
    (`disabled`, RUI-01) y su `mlt-mensajes` vacío.
  - P-02 entrar al panel (`shared/common/login/`): título «Entrar al panel», `mlt-campo-edicion` «Email» y
    «Contraseña» (`tipo="password"`) con Signal Forms (`required` «Escribe el email» y «Escribe la contraseña»,
    VAL-21 y VAL-22), botones «Cancelar» (→ portada) y «Entrar»; los errores, de Angular y de la API (VAL-23,
    VAL-24), en su `mlt-mensajes`; el email escrito se conserva (RUI-02). Al entrar bien → `/panel`.
  - P-03 marco (`shared/common/main-layout/`, `cabecera/`, `menu-lateral/`): `mat-sidenav-container` con el
    menú lateral fijo; cabecera con «Panel de Banco Mislata» y, a la derecha, el **nombre** del trabajador
    conectado (RUI-08); menú con Clientes, Bloqueados, Límites, Bancos, Trabajadores, Mis datos y Salir en ese
    orden; solo «Trabajadores» (`routerLink` `/panel/trabajadores`, marcada cuando está activa, RUI-04) y
    «Salir» (llama a `SesionService.salir()`, R-08) funcionan; las demás se ven en gris, con
    `aria-disabled="true"` y sin hacer nada (RUI-03). Un `mlt-mensajes` en el marco (R-09).
  - Bienvenida (`features/inicio/paginas/inicio/`): «Elige una opción del menú para empezar.».
  - Tests: portada (botones desactivados), login (no llama a la API si faltan campos y enseña los dos mensajes;
    con un `422` enseña sus mensajes y conserva el email; al entrar navega a `/panel`), menú lateral (opciones
    desactivadas, Salir llama a `salir()`), cabecera (nombre del conectado).
  - **Hecho cuando**: `npx ng build` y `npx ng test --watch=false` en `banco/front` pasan.

- [✅] **CRUD de trabajadores con las plantillas del tema CRUD.** Seguir **al pie de la letra** «Generar un CRUD
      nuevo con las plantillas» de `agents_wiki/comun/front/crud/TEMA.md` (los ficheros comunes —
      `util/formulario.ts` y la confirmación— ya existen de la fase 1), con los huecos de la tarea anterior.
      Lo que haya que cambiar respecto a las plantillas para que funcione o para cumplir la spec, se cambia **y
      se apunta en el registro** (es lo que más interesa a la prueba de concepto).
  - P-04 listado (`features/trabajador/paginas/trabajador-listado/`): título «Trabajadores», botón «Nuevo
    trabajador», tabla con Nombre, Apellidos, DNI, Email y Fecha de alta (`dd/MM/yyyy`), en el orden que
    devuelve la API (RUI-05), pulsable.
  - P-05 detalle (`features/trabajador/dialogos/trabajador-detalle/`): títulos «Nuevo trabajador» / «Editar
    trabajador»; en edit, «Fecha de alta» de solo lectura y la nota «Déjala vacía para no cambiarla» (RUI-11);
    campos Nombre, Apellidos, DNI, Email y Contraseña (`tipo="password"`, **siempre vacío**, también en edit,
    RUI-12: el `linkedSignal` pone `contrasena: ''`); validadores con los textos de la spec: `required` en
    nombre, apellidos, DNI y email (VAL-01, VAL-13, VAL-14, VAL-02 y sus gemelos de modificar), `pattern`
    `^\d{8}[A-Z]$` «El DNI no es válido», `email` «El email no es válido», contraseña `required` «Escribe la
    contraseña» **solo en modo new** y `minLength(8)` «La contraseña debe tener al menos 8 caracteres» (en edit
    vacía se permite, VAL-11); botones «Cancelar», «Guardar» y, en edit, «Dar de baja».
  - P-06 confirmación de baja con el `ConfirmacionService`: título «¿Dar de baja a <nombre> <apellidos>?» y
    texto «Se borrará el trabajador. Esto no se puede deshacer.»; si la API responde el `422` de VAL-12, el
    mensaje sale en el `mlt-mensajes` del detalle, que sigue abierto (ESC-20).
  - Tests de las plantillas (`trabajador-listado.spec.ts`, `trabajador-detalle.spec.ts`) rellenados con los
    campos y validadores del trabajador, más: la contraseña sale vacía en edit; en edit con la contraseña vacía
    sí guarda; un `422` de baja propia se enseña y no cierra.
  - **Hecho cuando**: `npx ng build` y `npx ng test --watch=false` en `banco/front` pasan.

- [✅] **Comprobar la fase.** Desde la raíz: `just build`, `just test-offline-fast`, `just start`,
      `just test-online-fast`, y un recorrido rápido con `playwright-cli` por `http://localhost:4280/`
      (portada → entrar con el Administrador → Trabajadores → se ve el Administrador → Salir) sin errores en la
      consola del navegador; `just stop`. Si algo falla, arreglarlo y apuntarlo en el registro. (La prueba a
      fondo es la fase 4.)

- [✅] **Actualizar la wiki de la fase**, con el skill `k-wiki` y a partir del código real, lo que pide la
      sección «Documentación» de la [spec](spec.md) para el dominio y las pantallas:
      `banco/dominio/glosario.md` (trabajador, panel, dar de baja), `banco/dominio/usuarios.md` (el trabajador,
      sus datos, quién gestiona a quién, nadie se da de baja a sí mismo, el inicial) y
      `banco/dominio/pantallas/TEMA.md` (portada, entrar al panel, panel con su menú, CRUD de trabajadores);
      `banco/front/arquitectura.md` (árbol de rutas, zonas públicas y privadas, marco del panel, login,
      `core/auth` con `GET /api/Sesion`), `banco/front/glosario.md` si hace falta, y las correcciones de
      `comun/front/arquitectura.md` (`core/auth`, `common/`) que salgan del registro. Enlazar las páginas
      nuevas en `banco/index.md`. El tema `comun/front/crud/` se reescribe en la fase 4, no ahora.
