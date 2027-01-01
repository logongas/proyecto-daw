---
description: "Lo propio del front del banco: versiones y cómo se creó el proyecto, proxy de /api, cómo están repartidos sus estilos, componentes de shared/ui que existen, árbol de rutas con sus zonas públicas y privadas, core/auth con GET /api/Sesion, marco del panel, menú lateral y login"
---

# Arquitectura del front

La estructura de carpetas, las rutas y las reglas de dependencia son las [comunes a todas las aplicaciones](../../comun/front/arquitectura.md). Esta página cuenta solo lo propio del banco. El código está en `banco/front` (ver [compilar y arrancar](../comun/compilar-y-arrancar.md)).

## Versiones y proyecto

Angular 22 con Angular Material y CDK 22, sin SSR, `zoneless` (sin `zone.js`), Signal Forms, Vitest para los tests y el prefijo `mlt`. La raíz, `shared/`, la portada y la bienvenida usan `OnPush`; los componentes del CRUD de trabajadores, generados con las plantillas, no lo declaran. Se creó con la orden de [crear el proyecto](../../comun/front/arquitectura.md#crear-el-proyecto). Las fuentes (Inter y Material Symbols) se cargan de Google Fonts en `src/index.html`.

Los estilos los vigila stylelint, dentro de `just test-offline-fast`, con las reglas comunes a todas las aplicaciones, que están en `comun/front/stylelint/`. `banco/front/stylelint.config.mjs` solo extiende la configuración común; el banco no tiene excepciones propias. Qué comprueban lo cuenta el tema común [Estilos](../../comun/front/estilos/TEMA.md).

## Proxy de la API

El front llama a `/api` en su propio origen. En desarrollo lo atiende `ng serve`, que manda `/api` al back con `banco/front/proxy.conf.mjs` (lee el puerto de la variable `BACK_PORT`): ver [compilar y arrancar](../comun/compilar-y-arrancar.md#el-front-en-desarrollo).

## Diseño gráfico

Cómo se ve lo cuenta [diseño gráfico](diseno-grafico.md). Los estilos siguen el tema común [Estilos](../../comun/front/estilos/TEMA.md): `src/styles.scss` aplica el tema de Material y carga las seis carpetas de `src/styles/`:

- `s01_utilities/_variables.scss`: las gamas de color, con `principal` en cian y `principal-blanco` en sus blancos manchados, la letra y las escalas.
- `s02_vendor/material/`: `_sistema.scss`, que lleva nuestros tokens a Material, y los `*-overrides` de tarjeta, tabla, menú lateral, lista, diálogo y campo.
- `s03_base/`: los tokens `--mlt-sys-*`, el reset y la letra del `body`.
- `s04_components/`: vacía.
- `s05_layouts/`: `l-flex` y `l-columns`.
- `s06_global/`: las clases `g--` de color, espaciado y tipografía.

Los estilos de cada componente van en su `.scss` (o en `styles`), dan a sus tokens de diseño los `--mlt-sys-*`, y sus clases BEM llevan el prefijo `c-` (`c-login`, `c-menu-lateral`, `c-trabajador-formulario`).

## `shared/ui`

Están todos los componentes `mlt-*` de la [arquitectura común](../../comun/front/arquitectura.md#ui) que necesita un CRUD: `mlt-tabla` con `mlt-columna`, `mlt-campo-edicion`, `mlt-campo-lectura`, `mlt-cargando`, `mlt-recurso`, `mlt-pagina`, `mlt-dialogo`, `mlt-titulo`, `mlt-texto`, `mlt-mensajes`, el componente botón (`button[boton]`) y el diálogo de confirmación. Se consultan en `banco/front/src/app/shared/ui/`. `util/` tiene además `fecha.ts` con `formatearFecha()`. El CRUD de trabajadores (`features/trabajador/` y `api/trabajador/`) está generado con las plantillas de [CRUD en el front](../../comun/front/crud/TEMA.md#generar-un-crud-nuevo-con-las-plantillas): un CRUD nuevo del banco se genera igual con `generar-crud.sh` y se registra como hija de `/panel`.

## Rutas y marcos

El árbol de rutas es el de `banco/front/src/app/app.routes.ts`. Las URL son estas:

| URL | Qué carga | Guard | Zona |
|-----|-----------|-------|------|
| `/` | `features/portada/` (la [portada](../dominio/pantallas/acceso.md)) | | Pública |
| `/entrar` | `shared/common/login` (login de los trabajadores) | `loginGuard`: con sesión, a `/panel` | Pública |
| `/panel` | `shared/common/main-layout` (el marco del [panel](../dominio/pantallas/panel.md)) | `authGuard`: sin sesión, a `/entrar` | Privada |
| `/panel` (hija `''`) | `features/inicio/` (la bienvenida) | | Privada |
| `/panel/trabajadores` | `features/trabajador/` (el [CRUD](../dominio/pantallas/trabajadores.md), con `loadChildren`) | | Privada |
| `**` | Redirige a `/` | | |

- **Hay una sola zona privada, el panel de los trabajadores**, con su marco y su login. La banca online de los clientes será otra zona privada, con otro marco y otro login, cuando se haga.
- El marco `main-layout` es la ruta `/panel`; las funcionalidades del menú (`trabajadores`, y las que vengan) son hijas suyas y se cargan en su `<router-outlet>`.
- Una opción del menú que se activa es una nueva hija de `/panel` con su `loadChildren`, y se quita `[disabled]` de su entrada en `menu-lateral` (ver abajo).

### Sesión: `core/auth`

La sesión del trabajador es una cookie `HttpOnly` que el front no puede leer (ver [seguridad](../back/seguridad.md#la-sesión-del-trabajador)), así que `core/auth/` la pregunta al back con `GET /api/Sesion` ([API](../comun/api.md#sesion)). La regla general de `core/auth/` está en la [arquitectura común](../../comun/front/arquitectura.md#core); en el banco:

- `SesionService` (`core/auth/sesion-service.ts`) guarda `sesion` (`Sesion | null`: tipo de usuario, id, nombre y apellidos) y `cargada`. `entrar()` llama a `POST /api/Sesion` y `salir()` a `DELETE /api/Sesion` y navega a la portada.
- Los guards `authGuard` (a `/entrar`) y `loginGuard` (a `/panel`) preguntan la sesión una sola vez al primer uso y devuelven un `UrlTree`.
- `authInterceptor` solo actúa ante un `401` de una ruta distinta de `/api/Sesion`: olvida la sesión (`SesionService.olvidar()`) y navega a `/entrar`.
- `GET /api/Sesion` sin sesión responde `200` con `data: null` y `SesionService.cargar()` lo guarda: no hay ningún `4xx` en la consola al abrir `/entrar`. Si la petición falla (por ejemplo, un `404` porque el trabajador de la cookie ya no existe), `cargar()` deja la sesión a `null`.

### Marco del panel y login (`shared/common/`)

- `main-layout`: `mlt-cabecera` arriba a todo el ancho y debajo un `mat-sidenav-container` con el menú en un `mat-sidenav mode="side" opened disableClose` (fijo también en móvil, sin versión móvil: es un prototipo) y, en el contenido, el `<router-outlet />` y su `mlt-mensajes`.
- `cabecera`: un `mat-toolbar` con el logotipo (el icono `account_balance`), el título «Panel de Banco Mislata» y, a la derecha, el icono `person` y el `nombre` de `SesionService.sesion()` (sin los apellidos).
- `menu-lateral`: un `mat-nav-list` con una entrada por opción, en el orden Clientes, Bloqueados, Límites, Bancos, Trabajadores, Mis datos y Salir. «Trabajadores» es un `<a mat-list-item routerLink>` con `routerLinkActive` y `[activated]` para marcar la opción actual; «Salir» es un `<button mat-list-item>` que llama a `SesionService.salir()` y no navega. Las opciones sin funcionalidad salen de dos constantes de `menu-lateral.ts` (las de antes y las de después de «Trabajadores») y son `<a mat-list-item [disabled]="true">` con la clase `c-menu-lateral__opcion--desactivada` (sin ratón; el gris lo pone `s02_vendor/material/_list.scss`). Cada opción lleva su icono de Material Symbols.
- `login`: un `mlt-pagina` con la tarjeta `c-login`, que tiene un `mlt-titulo` («Entrar al panel»), un `<form novalidate>` con dos `mlt-campo-edicion` (`[formField]`) y los botones «Cancelar» (`routerLink="/"`) y «Entrar» (`type="submit"`); el `(submit)` hace `preventDefault`, para que Intro envíe. Los errores, de Angular (`required`) o de la API (`422` por campo), salen en `mlt-mensajes`, y las credenciales escritas no se tocan. No usa `mlt-tarjeta`, que no existe en `shared/ui`. Al entrar bien navega a `/panel`.
