---
description: "Arquitectura de Angular de todas las aplicaciones: carpetas, nombres, tipos de util, cómo se leen las respuestas de la API, cómo se muestran sus mensajes en la página con mlt-mensajes y se validan los formularios con Signal Forms, rutas, uso de Angular Material y quién importa de quién"
---

# Arquitectura del front

Dónde va cada cosa en `front/` y cómo se nombra. Sale de [Angular: Estructura de carpetas](https://logongas.es/doku.php?id=clase:daw:diw:angular-estructura-carpetas). Los ejemplos son de una tienda con productos, carrito y pedidos.

**Los componentes los pone Angular Material.** No se programan tablas, tarjetas, campos, menús ni diálogos: se usan los de Material y se cambia su aspecto con sus tokens.

## Carpetas

```
front/src/
├─ styles/                       todo el SASS global
└─ app/
   ├─ util/                      lo común y de muy bajo nivel: no importa nada de la app
   ├─ api/                       todo lo que habla con el servidor
   │  ├─ <controller>/           servicio de un controller Java y los modelos que devuelve
   │  └─ views/                  modelos que devuelven varios controllers
   ├─ core/
   │  └─ <tema>/                 servicios sin interfaz comunes a toda la app (auth/)
   ├─ shared/                    componentes con interfaz que no son una funcionalidad
   │  ├─ ui/                     genéricos: no saben nada de la app
   │  │  ├─ componentes/<nombre>/
   │  │  ├─ dialogos/<nombre>/
   │  │  └─ layout/<nombre>/     contenedores que colocan a otros componentes
   │  └─ common/<nombre>/        propio de la app: sus marcos y sus logins
   └─ features/
      └─ <funcionalidad>/        una opción del menú, en singular
         ├─ paginas/<nombre>/
         ├─ dialogos/<nombre>/
         ├─ componentes/<nombre>/
         └─ <subfuncionalidad>/  con su propia opción de menú y las mismas carpetas
```

Los ficheros y las carpetas van en kebab-case. Cada componente, en su carpeta, con su `.ts`, `.html`, `.spec.ts` y, si lo necesita, `.scss`.

## Raíz

| Fichero | Qué tiene |
|---------|-----------|
| `src/main.ts` | Arranca `App` con `appConfig` |
| `src/index.html` | Solo `<mlt-app>` y las fuentes del texto y de los iconos |
| `src/styles.scss` | Los `@use` de `styles/` y el tema de Material |
| `src/app/app.ts` y `app.html` | El componente raíz, `mlt-app`: solo `<router-outlet />` |
| `src/app/app.config.ts` | Los providers de toda la app: rutas, `HttpClient` con el interceptor de `core/auth`, idioma `es-ES` y moneda `EUR` |
| `src/app/app.routes.ts` | Las entradas (logins), los marcos y, dentro de ellos, una ruta por funcionalidad |

Los marcos (cabecera, menú y pie) no van en el componente raíz sino en `shared/common/`, para que los logins salgan sin ellos y cada zona de la aplicación pueda tener el suyo.

## styles/

Las capas del SASS se explican en [Sistema de diseño: Estructura de carpetas](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-estructura-carpetas).

| Carpeta | Qué tiene |
|---------|-----------|
| `s01_utilities/` | Las escalas (espacios, colores, tipografía, sombras...) en `_variables.scss` |
| `s02_vendor/material/` | Lo que decide el aspecto de la app: `_sistema.scss` con los System Tokens `--mat-sys-*` y un fichero por componente de Material con su `mat.<componente>-overrides` ([Personalizando Material](https://logongas.es/doku.php?id=clase:daw:diw:angular-material-tokens)) |
| `s03_base/` | Los tokens de sistema `--mlt-sys-*`, generados desde `_variables.scss`, y el reset |
| `s04_components/` | Casi vacía: solo bloques `c-` que son solo CSS y usan varios componentes. El CSS de un componente de Angular va en su `.scss` |
| `s05_layouts/` | Cómo se colocan los componentes (`l-flex`, `l-rejilla`) |
| `s06_global/` | Clases globales de las plantillas (`g--padding-4`) |

- Todos los valores, también los de los `overrides`, son un `var(--mlt-sys-...)`.
- **Nunca se estilan las clases internas de Material** (`.mdc-*`, `.mat-mdc-*`): cambian entre versiones. Todo se cambia con los `*-overrides`; si solo vale para una parte, se llaman dentro de un selector.
- La paleta que pide `mat.theme` no se ve, porque `mat.theme-overrides` reescribe después los colores. Los colores se cambian en `s01_utilities/_variables.scss`.

## util/

Lo común a toda la app y de muy bajo nivel. Todas las carpetas pueden importar de `util/`, y `util/` no importa nada de la app. Tiene los tipos del contrato con el servidor que usan a la vez `api/` y `shared/ui/` (ver [la API](../api.md)):

- `ResultMessage`: un mensaje sobre el resultado de una operación, con `message` obligatorio y `severity`, `field`, `label`, `code` y `stacktrace` (solo en un `500`) opcionales (`severity?: 'ERROR' | 'WARNING' | 'INFO'`). Si falta `severity`, es `ERROR`; un campo que falta y uno que vale `null` se tratan igual.
- `ApiResponse<T>`: el envoltorio de toda respuesta, también de las de error, `{ data: T; messages: ResultMessage[] }`. En un error, `data` es `null`.

Y las funciones comunes de bajo nivel:

- `formulario.ts`: `mensajesFormulario()`, que traduce los errores de un formulario de Signal Forms a una lista de `ResultMessage` ([ADR-04 del tema CRUD](crud/TEMA.md)). Lo usan todos los formularios (ver [mlt-mensajes](#mlt-mensajes)).

## api/

Refleja la API Java: una carpeta por controller, sin `Controller` (`ProductoController` → `api/producto/`).

- `api/api.ts`: la URL base `API_BASE_URL`, `apiUrl()`, que monta todas las URL con el recurso en singular y PascalCase, como el controller (`apiUrl('Producto', 7)` → `/api/Producto/7`, ver [las rutas de la API](../api.md#rutas)), y `mensajesError()`, que saca los `ResultMessage` de la lista `messages` del envoltorio de [una respuesta de error](../api.md#errores) (el `error` del `HttpErrorResponse`).
- En cada carpeta, el servicio `<controller>-api.ts`, su `.spec.ts` y los `<controller>.model.ts`.
- `views/`: modelos comunes, para que ninguna carpeta de controller dependa de otra.

Cada método de consulta devuelve un `httpResource` con el envoltorio entero, `ApiResponse<T>` ([respuestas](../api.md#respuestas)), para no perder los avisos de `messages`:

```typescript
// ProductoController
@Injectable({ providedIn: 'root' })
export class ProductoApi {
  getProductos() {
    return httpResource<ApiResponse<Producto[]>>(() => apiUrl('Producto'));
  }

  getProducto(id: Signal<number>) {
    return httpResource<ApiResponse<Producto>>(() => apiUrl('Producto', id()));
  }
}
```

Los datos se leen de `data` (`recurso.value()?.data`). Ningún interceptor desenvuelve la respuesta.

## core/

`core/auth/` tiene la sesión (quién ha entrado y las llamadas de entrar y salir), los guards `authGuard` (sin sesión, al login de su zona) y `loginGuard` (con sesión, fuera del login) y `authInterceptor`, que manda al login de su zona cuando la sesión ha caducado (la API responde `401`). El login no es un caso especial para el interceptor: un usuario o una contraseña incorrectos se responden con `422` y el mensaje `CREDENCIALES_INCORRECTAS` ([errores de la API](../api.md#errores)), que el login muestra como cualquier otro error.

## shared/

### ui/

Lo genérico, que podría llevarse a otra app. Sus componentes tienen selector `mlt-*`. Cada diálogo reutilizable va con su `-service.ts`.

No hay un componente propio por cada componente de Material. Se crea solo si **Material no lo tiene** (título de página, mensajes de error, campo de solo lectura) o si **el mismo código de Material se repite en muchas páginas** (`mlt-tabla`). Un envoltorio que no aporta nada sobra: `mat-icon` se usa directamente.

| Componente | Por dentro | Qué aporta |
|------------|------------|------------|
| `mlt-tabla` | `mat-card` y `mat-table` | Una línea por columna con `<mlt-columna>` |
| `mlt-tarjeta` | `mat-card` | Título con icono y plegado |
| `mlt-campo-edicion` | `mat-form-field` y `matInput` | Etiqueta, campo y ver la contraseña. Implementa `FormValueControl` de Signal Forms: se enlaza con `[formField]` |
| `mlt-cargando` | `mat-progress-bar` | Barra mientras carga, errores si falla y contenido al terminar |
| `mlt-recurso` | `mlt-cargando` y `mlt-mensajes` | Recibe un `httpResource` de un `ApiResponse`, pasa su `data` al contenido y muestra sus `messages` |
| `mlt-pagina` | HTML propio | Está en `layout/`. Marco de cada página: coloca uno debajo de otro su título y su contenido |
| `mlt-dialogo` | `mat-dialog-close` | Marco de todos los diálogos: título y cerrar |
| Diálogo de confirmación (`shared/ui/dialogos/confirmacion/`) | `mlt-dialogo` | Una pregunta con «Cancelar» y «Aceptar». `ConfirmacionService.open(config, texto)` devuelve `Promise<boolean>`: `true` solo con «Aceptar». Sirve para cualquier acción que haya que confirmar (la baja en un CRUD) |
| `mlt-titulo`, `mlt-texto`, `mlt-mensajes`, `mlt-campo-lectura` | HTML propio | Material no tiene nada parecido |

**Excepción: los botones.** `<button boton>` no usa `matButton`: tiene su propio CSS con BEM y tokens, con las medidas y estados de Material 3.

### mlt-mensajes

Muestra mensajes al usuario **dentro de la propia página** (o del diálogo) donde está, no en un aviso flotante (`MatSnackBar`) ni en un diálogo aparte. Lo normal es que muestre lo que devuelve la API en `messages` ([la lista `messages`](../api.md#la-lista-messages)): los errores de una operación que ha fallado y los `WARNING` e `INFO` de una que ha salido bien. Va en `shared/ui/componentes/mensajes/`.

Recibe una lista de `ResultMessage` de `util/` en `mensajes`; un `string` suelto es un `ERROR` con ese texto, para los mensajes que monta el propio front. Con la lista vacía, `null` o `undefined` no pinta nada:

```html
<mlt-mensajes [mensajes]="mensajes()" />
```

- **Un solo panel**, con una sección por `severity`, en este orden: `ERROR`, `WARNING` e `INFO`. Cada sección lleva su icono de `mat-icon` (`error`, `warning`, `info`) una vez y debajo sus mensajes, uno por línea. Un mensaje sin `severity` es un `ERROR`.
- **Cada línea** es el `message`. Si tiene `label`, va delante en negrita (`Código postal: No hemos podido verificar el código postal`). No se enseñan ni `code` ni `field`, que son para el código.
- **La traza**: si el mensaje tiene `stacktrace` (un `500`), un botón con un triángulo la despliega y la pliega en un `<textarea readonly>`, que empieza plegada.
- **Cerrar**: un botón con una × (`aria-label="Cerrar"`) oculta el panel. Cuando llega otra lista, aunque traiga los mismos mensajes, vuelve a salir con las trazas plegadas (`linkedSignal` de `mensajes`).
- **Accesibilidad**: el panel lleva `role="alert"` si hay algún `ERROR` y `role="status"` si no. Cada línea empieza por el nombre de su sección (`Error:`, `Aviso:`, `Información:`), oculto a la vista pero leído por los lectores de pantalla, porque el icono es `aria-hidden`.

Toda página, y todo diálogo, tiene su `mlt-mensajes`, y es el único sitio donde se enseñan los mensajes al usuario: las validaciones que fallan, también las del formulario, y cualquier otro aviso. No se ponen mensajes junto a cada campo. Va preferiblemente abajo, junto a los botones de acciones de la página; en un `mlt-dialogo`, dentro del diálogo, junto a sus botones.

La página guarda en una señal `mensajes` lo último que tiene que enseñar, siempre como una lista de `ResultMessage`, el mismo formato que `messages` de la API. La rellenan dos:

- **Angular**, con las validaciones que comprueba en el cliente antes de llamar a la API: cada una que falla es un `ResultMessage` con `severity` `ERROR`, en `field` el nombre del campo y en `message` el texto. Si alguna falla, no se llama a la API.
- **La API**, al guardar: los `messages` de la respuesta si sale bien y `mensajesError()` de `api/api.ts` si falla:

```typescript
readonly mensajes = signal<ResultMessage[]>([]);

guardar(): void {
  if (this.formulario().invalid()) {
    this.mensajes.set(mensajesFormulario(this.formulario));
    return;
  }
  this.productoApi.crear(this.producto()).subscribe({
    next: (respuesta) => this.mensajes.set(respuesta.messages),
    error: (error: HttpErrorResponse) => this.mensajes.set(mensajesError(error)),
  });
}
```

El formulario es de Signal Forms (`formulario` es el `form()` de la señal `producto`, [ADR-02 del tema CRUD](crud/TEMA.md)) y la validación se comprueba a mano con `formulario().invalid()`, porque los errores no se pintan en los campos sino aquí. `mensajesFormulario()` (de `util/formulario.ts`) los convierte en `ResultMessage`. En un CRUD, al guardar bien se cierra el diálogo en vez de enseñar los `messages` (ver [CRUD en el front](crud/TEMA.md)).

Los `messages` de una consulta hecha con `httpResource` no hace falta pasarlos a mano: los muestra `mlt-recurso`, que lleva dentro un `mlt-mensajes`.

### common/

Los marcos y los logins de la aplicación. Cuántos hay y cuáles son lo documenta cada aplicación en su wiki. Un marco y un login se hacen así:

- `main-layout`: `mat-sidenav-container` con el menú y el `<router-outlet>`. El menú flota en móvil (`mode="over"`) y queda fijo en escritorio (`mode="side"`).
- `cabecera`: `mat-toolbar` con el menú del usuario en un `mat-menu`.
- `menu-lateral`: `mat-nav-list` con un enlace por opción.
- `pie`: el pie del marco.
- `login`: una `mlt-tarjeta` con dos `mlt-campo-edicion` y un botón.

## features/

Una carpeta por funcionalidad del menú, en singular (`producto/`, `pedido/`). Cada subcarpeta existe solo si tiene algo.

| Carpeta | Qué va | Selector | `.scss` |
|---------|--------|----------|---------|
| `paginas/` | Las que crea el router, y `<funcionalidad>.routes.ts` | No | Nunca |
| `dialogos/` | Los que se abren con `MatDialog.open`, cada uno con su `-service.ts` | No | Si lo necesita |
| `componentes/` | Componentes de negocio reutilizables (fichas, resúmenes) | `mlt-*` | Si lo necesita |

- Una página pide los datos a `api/` y coloca componentes de `shared/`. En las plantillas de `features/` no hay más Material que `mat-icon` y `mat-progress-bar`: el resto llega envuelto en un `mlt-*`.
- Una funcionalidad puede usar los `componentes/` y `dialogos/` de otra. Sus `paginas/` no se importan nunca: se navega a ellas con el router.
- Una funcionalidad con varias opciones de menú lleva una carpeta por parte (`administracion/categoria/`, `administracion/usuario/`).
- Una funcionalidad que lista y mantiene una entidad (un CRUD) sigue [CRUD en el front](crud/TEMA.md): el listado es su página y el detalle, un diálogo.

```html
<mlt-pagina>
  <mlt-titulo tamanyo-xl titulo="Productos" icono="inventory_2" descripcion="Todo lo que se vende en la tienda." />

  <mlt-recurso [recurso]="recursoListado">
    <mlt-tabla pulsable (filaPulsada)="abrir($event)">
      <mlt-columna campo="nombre" titulo="Nombre" destacada />
      <mlt-columna campo="precio" titulo="Precio" numerico />
    </mlt-tabla>
  </mlt-recurso>
</mlt-pagina>
```

## Rutas

Cada funcionalidad tiene sus rutas en `paginas/<funcionalidad>.routes.ts`, relativas a la suya, y cada página se carga con `loadComponent`:

```typescript
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./producto-listado/producto-listado').then((m) => m.ProductoListado),
  },
];
```

Una funcionalidad con más páginas añade más rutas. El detalle de un CRUD no tiene ruta: es un diálogo que se abre encima del listado ([ADR-01 del tema CRUD](crud/TEMA.md), [CRUD en el front](crud/TEMA.md)).

`app.routes.ts` no conoce las páginas:

- Cada login es una ruta con `loginGuard`, fuera de los marcos.
- Cada zona privada es una ruta con `authGuard` que carga su marco; son hijas suyas una ruta por funcionalidad, que carga su fichero con `loadChildren`.
- Las subfuncionalidades cuelgan de una ruta sin página (`administracion`) que solo agrupa sus `children`.
- La última es `{ path: '**', redirectTo: '' }`.

Cada aplicación documenta en su wiki su árbol de rutas: sus entradas (logins), sus marcos y qué zonas son públicas o privadas.

Las URL del navegador van en plural y kebab-case (`/productos`, `/lineas-pedido`), aunque las carpetas vayan en singular. No son las de la API, que van en singular y PascalCase (`/api/Producto/7`, ver [las rutas de la API](../api.md#rutas)).

## Quién importa de quién

Si una importación va al revés, el código está en la carpeta equivocada.

| Carpeta | Puede importar de |
|---------|-------------------|
| `features/` | `shared/`, `api/`, `util/` y los `componentes/` y `dialogos/` de otra funcionalidad |
| `shared/common/` | `shared/ui/`, `core/`, `api/` y `util/` |
| `core/` | `api/` y `util/` |
| `shared/ui/` | `shared/ui/` y `util/` |
| `api/` | `api/` y `util/` |
| `util/` | Solo `util/` |

El error típico es un componente de `shared/ui/` que importa un modelo de `api/`: una tabla que recibe `Producto[]` ya no es genérica y su sitio es `features/producto/componentes/`.
