---
description: "Arquitectura de Angular de todas las aplicaciones: carpetas (también la de los tests e2e, front/e2e/), nombres, tipos de util, cómo se leen las respuestas de la API, cómo se muestran sus mensajes en la página con mlt-mensajes y se validan los formularios con Signal Forms, core/auth con la sesión en una cookie HttpOnly (guards, interceptor, GET /api/Sesion con 200 y data null sin sesión), marcos y login de common/, componentes de una entidad en features (tabla, formulario y ficha, y cómo se nombran sus variantes), rutas, uso de Angular Material, quién importa de quién y cómo se crea el proyecto con ng new"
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

Los ficheros y las carpetas van en kebab-case. Cada componente, en su carpeta, con su `.ts`, su `.html` (o la plantilla en línea, `template`, si es de una o dos líneas), su `.spec.ts` y, si lo necesita, `.scss` (o `styles` en línea si son pocas reglas). Los componentes de `shared/ui/` que solo pintan sus entradas, sin lógica (`mlt-titulo`, `mlt-texto`, `mlt-cargando`, `mlt-campo-lectura`, `mlt-pagina`), no llevan `.spec.ts`.

### Tests e2e

Los tests e2e (de Playwright) **no van en `src/`**: van en `front/e2e/`, al lado de `src/`, con el `playwright.config.ts` en `front/`.

```
front/
├─ playwright.config.ts          el config de Playwright
├─ src/                          la app y sus tests unitarios (Vitest)
└─ e2e/
   ├─ seed.spec.ts               común a todos los tests
   ├─ fixtures.ts                común: el fixture de errores
   └─ <escenarios>/              una subcarpeta por fichero de escenarios
      ├─ test-NNN-<slug>.guion.md
      └─ test-NNN-<slug>.spec.ts
```

- **Fuera de `src/`**, porque los `.spec.ts` de `src/` son los tests unitarios de Vitest (`ng test`) y los de Playwright no se pueden mezclar con ellos: `ng test` intentaría ejecutarlos.
- **Una subcarpeta por fichero de escenarios**, con un nombre que dé sentido a todos los tests que lleva: los tests nunca van sueltos en `e2e/`. Ahí solo están `seed.spec.ts` y `fixtures.ts`.
- **`test-NNN-<slug>`**, con `NNN` el número del escenario a tres cifras (`ESC-07` → `test-007-<slug>`). El `.guion.md` y su `.spec.ts` van juntos, con el mismo nombre.
- Cómo se hacen (escenario, guion y test) lo dice el skill `k-test-e2e`; se pasan con `just test-online-slow`.

## Crear el proyecto

`ng new` pregunta cosas por consola; con estos flags no pregunta nada:

```bash
npx ng new front --style=scss --ssr=false --prefix=mlt --routing --skip-git --package-manager=npm \
  --test-runner=vitest --zoneless --ai-config=none --interactive=false
cd front && npx ng add @angular/material --skip-confirmation --interactive=false
```

Lo que genera el CLI no es lo que pide esta arquitectura, y hay que cambiarlo:

- El componente raíz se crea con selector `mlt-root` y un `app.html` de bienvenida de 20 kB. Se cambia a `selector: 'mlt-app'` (y `<mlt-app>` en `index.html`, con `lang="es"`), `app.html` con solo `<router-outlet />`, sin `app.scss`, con `OnPush` y con el test de `App` reescrito (con `provideRouter([])`: busca «Hello» y ya no está).
- `ng add @angular/material` escribe el tema en `styles.scss`: se mueve a `styles/s02_vendor/material/_sistema.scss` y `styles.scss` queda solo con los `@use` de las capas (ver [styles/](#styles)).
- Se crea `proxy.conf.mjs` con el proxy de `/api` al back y se enlaza en `serve.options.proxyConfig` de `angular.json` (ver [Proxy de la API](#proxy-de-la-api)).

## Raíz

| Fichero | Qué tiene |
|---------|-----------|
| `src/main.ts` | Arranca `App` con `appConfig` |
| `src/index.html` | Solo `<mlt-app>` y las fuentes del texto y de los iconos |
| `src/styles.scss` | Solo los `@use` de las capas de `styles/` (el tema de Material está en `s02_vendor/`) |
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

`src/styles.scss` solo lleva los `@use` de una carpeta por capa, en orden, sin nada propio:

```scss
@use 'styles/s01_utilities/variables';
@use 'styles/s02_vendor/material/sistema';
@use 'styles/s03_base/reset';
@use 'styles/s04_components/components';
@use 'styles/s05_layouts/flex';
@use 'styles/s06_global/global';
```

`mat.theme()` va en `s02_vendor/material/_sistema.scss`. `s04_components/_components.scss` puede estar vacío y `s05_layouts/_flex.scss` tiene `.l-flex` con BEM.

- Todos los valores, también los de los `overrides`, son un `var(--mlt-sys-...)`.
- **Nunca se estilan las clases internas de Material** (`.mdc-*`, `.mat-mdc-*`): cambian entre versiones. Todo se cambia con los `*-overrides`; si solo vale para una parte, se llaman dentro de un selector.
- La paleta que pide `mat.theme` no se ve, porque `mat.theme-overrides` reescribe después los colores. Los colores se cambian en `s01_utilities/_variables.scss`.

Es el diseño previsto y el banco aún no lo aplica: su `_variables.scss` solo tiene la escala de espacios (`$espacio-1` a `$espacio-6`), `s03_base/` solo el reset, `_sistema.scss` solo `mat.theme()` con sus paletas, sin `*-overrides`, y los componentes y `_boton.scss` usan directamente los `var(--mat-sys-...)`.

## util/

Lo común a toda la app y de muy bajo nivel. Todas las carpetas pueden importar de `util/`, y `util/` no importa nada de la app. Tiene los tipos del contrato con el servidor que usan a la vez `api/` y `shared/ui/` (ver [la API](../api.md)):

- `result-message.ts`, `ResultMessage`: un mensaje sobre el resultado de una operación, con `message` obligatorio y `severity`, `field`, `label`, `code` y `stacktrace` (solo en un `500`) opcionales (`severity?: 'ERROR' | 'WARNING' | 'INFO'`). Si falta `severity`, es `ERROR`; un campo que falta y uno que vale `null` se tratan igual.
- `api-response.ts`, `ApiResponse<T>`: el envoltorio de toda respuesta, también de las de error, `{ data: T; messages: ResultMessage[] }`. En un error, `data` es `null`.

Los dos son `interface`. El código de todo `util/`, de `api/api.ts` y de los componentes de `shared/ui/` está entero, con sus tests, en el tema [CRUD en el front](crud/TEMA.md#qué-hay-que-tener-antes), de donde se copia a una aplicación nueva. Y las funciones comunes de bajo nivel:

- `formulario.ts`, lo que usan todos los formularios (ver [mlt-mensajes](#mlt-mensajes) y [CRUD en el front](crud/TEMA.md#utilformulariots)):
  - `ModoFormulario` (`'new' | 'edit'`): el modo de un formulario de una entidad, que es el estado de la pantalla (si la entidad existe ya o no) y no decide las validaciones. Es una unión de literales y no un `enum` (ADR-08 de [crud/ADR.md](crud/ADR.md)).
  - `AccionCrud` (`'crear' | 'modificar'`) y `ReglasFormulario<T, A>`: las acciones que validan el formulario antes de llamar a la API, y el tipo de las reglas de un formulario, un `Schema` de Signal Forms por acción (ADR-07 de [crud/ADR.md](crud/ADR.md)).
  - `Validable<A>`: la interfaz que implementa un componente que sabe validar lo que edita, con un solo método, `validar(accion): ResultMessage[]` (vacía si es válido). Quien usa el componente solo conoce la interfaz; las reglas son privadas del componente. Las validaciones de un componente no se exportan nunca como una constante para que las aplique otro.
  - `validarFormulario(modelo, esquema, injector)`: valida la señal del modelo con el esquema de una acción y devuelve la lista de `ResultMessage` (vacía si es válido). Con ella implementa `validar()` un componente `Validable`. Se llama dentro de la acción, al pulsar el botón; ahí no hay contexto de inyección y por eso recibe el `Injector` del componente.
  - `mensajesFormulario(formulario)`: traduce los errores de un formulario de Signal Forms a una lista de `ResultMessage` ([ADR-04 del tema CRUD](crud/TEMA.md)); la usa `validarFormulario()`. Un error puesto sobre el formulario entero (una validación cruzada) sale sin `field`. Para probarla hace falta un contexto de inyección: `TestBed.runInInjectionContext(() => form(signal({...}), p => required(p.nombre, { message })))`.
- `fecha.ts`: `formatearFecha(valor)`, que pasa una fecha `yyyy-MM-dd` a `dd/MM/yyyy` partiendo el texto, sin `Date`, para que la zona horaria no cambie el día; lo que no tiene ese formato se devuelve igual. Las fechas se muestran siempre con ella y no con `DatePipe`.

## api/

Refleja la API Java: una carpeta por controller, sin `Controller` (`ProductoController` → `api/producto/`).

- `api/api.ts`: la URL base `API_BASE_URL`, `apiUrl()`, que monta todas las URL con el recurso en singular y PascalCase, como el controller (`apiUrl('Producto', 7)` → `/api/Producto/7`, ver [las rutas de la API](../api.md#rutas)), y `mensajesError()`, que saca los `ResultMessage` de la lista `messages` del envoltorio de [una respuesta de error](../api.md#errores).
  - `apiUrl(recurso, id?)`: el `id` puede ser `0`, así que se comprueba con `=== undefined`.
  - `mensajesError(error)` recibe el `HttpErrorResponse` entero (en realidad, cualquier objeto con `error`) y devuelve `error.error.messages` si es una lista no vacía. Si no (el back está parado, el proxy responde `502` con HTML, el cuerpo está vacío), un único mensaje global `ERROR` con `code` `ERROR_DE_RED` y el texto «No se ha podido conectar con el servidor».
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

  // Sin id no hace ninguna petición: el detalle de un CRUD en modo new.
  getProducto(id: Signal<number | undefined>) {
    return httpResource<ApiResponse<Producto>>(() =>
      id() === undefined ? undefined : apiUrl('Producto', id()),
    );
  }
}
```

Los datos se leen de `data` (`recurso.value()?.data`). Ningún interceptor desenvuelve la respuesta.

Las operaciones que cambian algo en el servidor (alta, modificación, baja, entrar, salir) no son un `httpResource`: usan `HttpClient` y devuelven el `Observable<ApiResponse<T>>` entero, al que se suscribe quien llama para cerrar el diálogo o mostrar `mensajesError()`. Un servicio sin lista ni detalle, como el de la sesión (`api/sesion/`), solo tiene de estos.

## Proxy de la API

El front llama siempre a `/api` en su propio origen. En desarrollo lo atiende `ng serve` con un proxy hacia el back; en el despliegue, nginx. Así el navegador ve un solo origen y una cookie de sesión funciona sin CORS. `proxy.conf.mjs`, en la raíz del proyecto Angular:

```javascript
export default {
  '/api': {
    target: `http://localhost:${process.env.BACK_PORT ?? 8080}`,
    secure: false,
    changeOrigin: false,
  },
};
```

Se enlaza con `serve.options.proxyConfig` en `angular.json`. Con el back parado, `ng serve` responde `502` a `/api`.

## core/

`core/auth/` tiene la sesión, los guards `authGuard` (sin sesión, al login de su zona) y `loginGuard` (con sesión, fuera del login) y `authInterceptor`, que manda al login de su zona cuando la sesión ha caducado.

**La sesión es una cookie `HttpOnly`**: el front no la puede leer, así que le pregunta al back quién está conectado con `GET /api/Sesion`, que sin sesión responde `200` con `data: null` y no `401` (ADR-06 de [las decisiones comunes](../ADR.md); [la sesión en el back](../back/arquitectura.md#autenticación-y-sesión) y [errores de la API](../api.md#errores)). Las piezas:

- `SesionService` (`core/auth/sesion-service.ts`) guarda dos señales de solo lectura, `sesion` (`Sesion | null`) y `cargada` (si ya se ha preguntado), y tiene cuatro métodos:
  - `cargar()` (async): `GET /api/Sesion`; guarda su `data` (`null` si no hay sesión), deja `null` con cualquier error (el back parado, un `502` del proxy) y `cargada` a `true`. `SesionApi.leer` devuelve `ApiResponse<Sesion | null>`.
  - `entrar(credenciales)`: devuelve el `Observable` de la API, con un `tap` que guarda la sesión, para que el login pueda enseñar los `422`.
  - `salir()` (async): llama a la API, deja `null` aunque falle y navega a la portada.
  - `olvidar()`: deja `null` sin llamar a la API; lo usa el interceptor.
- **La sesión se pregunta una sola vez**, en el primer guard que se ejecuta (también al recargar la página): si `cargada()` es `false`, el guard espera a `cargar()` y después decide. Los guards son `async` y **devuelven un `UrlTree`** (`router.createUrlTree(['/entrar'])`), no llaman a `navigate`.
- **El interceptor excluye la ruta de la sesión.** Ante un `401` cuya URL no empieza por `apiUrl('Sesion')` llama a `olvidar()`, navega al login de su zona y siempre re-lanza el error con `throwError`, para que lo vea quien llamó. Con `/api/Sesion` no hace nada: preguntar quién está conectado es lo que hacen los guards, y si el interceptor atendiera un fallo de esa ruta redirigiría al login desde el propio guard del login, en bucle. Lo que se excluye es esa ruta, no el login.
- El login tampoco es un caso especial para el interceptor, por otra razón: un usuario o una contraseña incorrectos no son un `401` sino un `422` con los mensajes que fije la especificación de la aplicación, por campo o globales ([errores de la API](../api.md#errores)), y el login los muestra como cualquier otro error.
- **Ninguna petición normal acaba en un `4xx`.** El navegador pinta en rojo en la consola cualquier `4xx` (`Failed to load resource ... 401`) aunque el front lo trate, y eso ensucia (y hace fallar) los recorridos y los tests e2e que exigen una consola limpia. Por eso preguntar quién está conectado no es un `401` sino un `200` con `data: null`, y los `4xx` quedan para lo que de verdad es un fallo (ADR-06 de [las decisiones comunes](../ADR.md)). En un recorrido, los únicos `4xx` que salen son los que provoca el propio escenario (un `422` de una validación del back).
- Los tests de guards e interceptor dan `SesionService` con `useValue` (señales y `vi.fn()`); el resultado de un guard se comprueba serializando el `UrlTree` (`router.serializeUrl`). Para lo que navega con `navigateByUrl` se espía el router: `vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true)`.

## shared/

### ui/

Lo genérico, que podría llevarse a otra app. Sus componentes tienen selector `mlt-*`. Cada diálogo reutilizable va con su `-service.ts`.

No hay un componente propio por cada componente de Material. Se crea solo si **Material no lo tiene** (título de página, mensajes de error, campo de solo lectura) o si **el mismo código de Material se repite en muchas páginas** (`mlt-tabla`). Un envoltorio que no aporta nada sobra: `mat-icon` se usa directamente.

| Componente | Por dentro | Qué aporta |
|------------|------------|------------|
| `mlt-tabla` | `mat-card` y `mat-table` | Una línea por columna con `<mlt-columna>` |
| `mlt-tarjeta` | `mat-card` | Título con icono y plegado (aún no existe en el banco) |
| `mlt-campo-edicion` | `mat-form-field` y `matInput` | Etiqueta, campo y ver la contraseña. Implementa `FormValueControl` de Signal Forms: se enlaza con `[formField]` |
| `mlt-cargando` | `mat-progress-bar` | Solo la barra indeterminada mientras algo carga |
| `mlt-recurso` | `mlt-cargando` y `mlt-mensajes` | Recibe un `httpResource` de un `ApiResponse`: la barra mientras carga, sus `messages` (o `mensajesError()` si falla) y el contenido solo cuando hay respuesta, al que pasa su `data` |
| `mlt-pagina` | HTML propio | Está en `layout/`. Marco de cada página: coloca uno debajo de otro su título y su contenido |
| `mlt-dialogo` | `mat-dialog-close` | Marco de todos los diálogos: título y cerrar (× y Escape; pulsar fuera no cierra) |
| Diálogo de confirmación (`shared/ui/dialogos/confirmacion/`) | `mlt-dialogo` | Una pregunta con «Cancelar» y «Aceptar». `ConfirmacionService.open(config, texto)` devuelve `Promise<boolean>`: `true` solo con «Aceptar». Sirve para cualquier acción que haya que confirmar (la baja en un CRUD) |
| `mlt-titulo`, `mlt-texto`, `mlt-mensajes`, `mlt-campo-lectura` | HTML propio | Material no tiene nada parecido |

**Excepción: los botones.** `<button boton>` no usa `matButton`: tiene su propio CSS con BEM y tokens, con las medidas y estados de Material 3. Ese CSS es global y va por atributo en `styles/s04_components/_boton.scss` (`button[boton]`), así que **no se importa en los `imports` de ningún componente**: Angular ignora en silencio un atributo que no casa con ninguna directiva y un componente con `styles` propios no llegaría a los botones de los demás. La directiva `boton` solo añade la clase `c-boton` y es opcional.

**Cómo se pasan las filas.** `mlt-recurso` expone su `data` y `mlt-tabla` lo toma por inyección (`inject(Recurso, { optional: true })`: el contenido proyectado ve como padre al componente que lo proyecta), así que no hace falta pasarle las filas. `mlt-tabla` también acepta `[datos]`, que manda sobre el recurso, para usarse suelta. Ninguno de los dos es genérico (sin una entrada que fije `T`, `abrir($event)` no compilaría con `strictTemplates`): sus filas y `filaPulsada` son `any`, y es el precio de que `features/` no repita el tipo.

Otros detalles de los componentes:

- `mlt-titulo` declara su atributo con guion como `input(false, { alias: 'tamanyo-xl', transform: booleanAttribute })`; los booleanos con guion se declaran así.
- La × de `mlt-dialogo` cierra con `[mat-dialog-close]="false"`. Escape cierra con `undefined`, y los servicios de diálogo tratan `undefined` como `false` (`?? false`). **Pulsar fuera no cierra ningún diálogo**, para no perder lo escrito en un formulario: `mlt-dialogo` pone `dialogRef.disableClose = true` y, como eso también quita Escape, lo atiende él con `host: { '(keydown.escape)': ... }` y `dialogRef.close()` (con el foco dentro, así con dos diálogos abiertos solo se cierra el de encima). No se usa `MatDialogRef.keydownEvents()` porque los tests de los diálogos dan un `MatDialogRef` falso con solo `close`.
- `mlt-tabla` y `mlt-campo-lectura` enseñan las fechas con `formatearFecha`.
- `mlt-campo-edicion` pone su `mat-form-field` al 100 % del contenedor (`:host` no basta: el `mat-form-field` de dentro no hereda el ancho y Material lo deja en unos 210 px).
- Los servicios de diálogo fijan un `width` razonable al abrir, con `maxWidth: '90vw'` (`'32rem'` el detalle de un CRUD; `'480px'` la confirmación, salvo que `ConfiguracionDialogo` traiga otro): el diálogo no debe medir lo que mida su contenido. Los botones de `mat-dialog-actions` llevan `gap` (`mat-dialog-actions { gap: 1rem; padding: 0 }`), porque `button[boton]` no trae separación.
- Un texto largo (un email) y la separación de botones se comprueban **en el navegador**, no solo en el test: un test de componente no ve el ancho.

### mlt-mensajes

Muestra mensajes al usuario **dentro de la propia página** (o del diálogo) donde está, no en un aviso flotante (`MatSnackBar`) ni en un diálogo aparte. Lo normal es que muestre lo que devuelve la API en `messages` ([la lista `messages`](../api.md#la-lista-messages)): los errores de una operación que ha fallado y los `WARNING` e `INFO` de una que ha salido bien. Va en `shared/ui/componentes/mensajes/`.

Recibe en `mensajes` una lista de `ResultMessage` de `util/` (su tipo es `readonly (ResultMessage | string)[] | string | null | undefined`); un `string` suelto, sea la entrada entera o un elemento de la lista, es un `ERROR` con ese texto, para los mensajes que monta el propio front. Con la lista vacía, `null` o `undefined` no pinta nada:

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

- **Angular**, con las validaciones que comprueba en el cliente antes de llamar a la API: cada una que falla es un `ResultMessage` con `severity` `ERROR`, en `field` el nombre del campo (sin `field` si es una validación cruzada, que no es de ningún campo) y en `message` el texto. Si alguna falla, no se llama a la API.
- **La API**, al guardar: los `messages` de la respuesta si sale bien y `mensajesError()` de `api/api.ts` si falla:

```typescript
readonly mensajes = signal<ResultMessage[]>([]);

guardar(): void {
  const mensajes = this.validable().validar('crear');
  // Se escriben siempre: si la validación pasa, se borran los mensajes de la pulsación anterior.
  this.mensajes.set(mensajes);
  if (mensajes.length > 0) {
    return;
  }
  this.productoApi.crear(this.producto()).subscribe({
    next: (respuesta) => this.mensajes.set(respuesta.messages),
    error: (error: HttpErrorResponse) => this.mensajes.set(mensajesError(error)),
  });
}
```

El formulario es de Signal Forms ([ADR-02 del tema CRUD](crud/TEMA.md)), pero el que se enlaza a los campos, `form(this.producto)`, no lleva reglas: **no se valida mientras se escribe**. Los errores salen todos aquí, al pulsar el botón, igual que los del servidor. Cada acción valida al empezar pidiéndoselo al componente del formulario, que es `Validable` (de `util/formulario.ts`) y tiene las reglas de cada acción: `validar('crear')` devuelve ya los `ResultMessage` (ADR-07 de [crud/ADR.md](crud/ADR.md)). `this.validable` es `viewChild.required<Validable>(ProductoFormulario)`; sin `required` si el formulario puede no estar en pantalla, como en el detalle de un CRUD mientras carga. En un CRUD, al guardar bien se cierra el diálogo en vez de enseñar los `messages` (ver [CRUD en el front](crud/TEMA.md)).

Los `messages` de una consulta hecha con `httpResource` no hace falta pasarlos a mano: los muestra `mlt-recurso`, que lleva dentro un `mlt-mensajes`.

### common/

Los marcos y los logins de la aplicación. Cuántos hay y cuáles son lo documenta cada aplicación en su wiki. Pueden importar de `core/` (la cabecera enseña el nombre de `SesionService.sesion()`). Un marco y un login se hacen así:

- `main-layout`: pone `mlt-cabecera` **arriba, a todo el ancho y fuera del sidenav**, y debajo un `mat-sidenav-container` con el menú en un `mat-sidenav` y, en `mat-sidenav-content`, el `<router-outlet />` y su `mlt-mensajes` (con una señal `mensajes`: es la página del marco, y todas las páginas tienen el suyo). El menú flota en móvil (`mode="over"`) y queda fijo en escritorio (`mode="side"`); un prototipo sin versión móvil lo deja siempre fijo (`mode="side" opened disableClose`).
- `cabecera`: `mat-toolbar` con el título y el nombre del usuario conectado, o con el menú del usuario en un `mat-menu`.
- `menu-lateral`: `mat-nav-list` con un `<a mat-list-item routerLink>` por opción, con `routerLinkActive` y `[activated]="activa.isActive"` para marcar en la que se está, y un `<button mat-list-item>` para las acciones que no navegan (salir). **Una opción desactivada es `<a mat-list-item [disabled]="true">`**, sin `routerLink`, y no un `aria-disabled="true"` escrito en la plantilla: `MatListItem` enlaza ese atributo en su `host` y machaca el estático (los atributos que Material enlaza en su `host` no se pueden sobrescribir desde la plantilla). `[disabled]` pone el `aria-disabled` y la clase de desactivado; el gris y el no reaccionar al ratón (`opacity` y `pointer-events: none`) los pone una clase propia del menú.
- `pie`: el pie del marco, si lo tiene.
- `login`: un `mlt-pagina` con `mlt-titulo`, un `<form novalidate>` con dos `mlt-campo-edicion` enlazados con `[formField]` (con `autocompletado="username"` y `"current-password"`), los botones «Cancelar» (`routerLink`) y «Entrar» (`type="submit"`) y su `mlt-mensajes`. El `(submit)` del formulario llama a `preventDefault`, para que Intro envíe y la página no se recargue. No usa un componente `Validable`: su `form()` lleva las reglas (`required` en cada campo, con su `message`) y al pulsar «Entrar» comprueba `formulario().invalid()` y, si falla, enseña `mensajesFormulario(formulario)` sin llamar a la API; los errores de la API (`mensajesError()`) salen en el mismo `mlt-mensajes`. Tampoco se valida mientras se escribe: los mensajes solo se escriben al pulsar. No toca lo escrito, así que se conserva. No necesita una `mlt-tarjeta`: si la aplicación la quiere, se crea en `shared/ui`.

## features/

Una carpeta por funcionalidad del menú, en singular (`producto/`, `pedido/`). Cada subcarpeta existe solo si tiene algo.

| Carpeta | Qué va | Selector | `.scss` |
|---------|--------|----------|---------|
| `paginas/` | Las que crea el router, y `<funcionalidad>.routes.ts` | No | Nunca |
| `dialogos/` | Los que se abren con `MatDialog.open`, cada uno con su `-service.ts` | No | Si lo necesita |
| `componentes/` | Componentes de negocio reutilizables: las tablas, formularios y fichas de una entidad (ver [Componentes de una entidad](#componentes-de-una-entidad)) | `mlt-*` | Si lo necesita |

- Una página pide los datos a `api/` y coloca componentes de `shared/`. En las plantillas de `features/` no hay más Material que `mat-icon` y `mat-progress-bar`: el resto llega envuelto en un `mlt-*`.
- Una funcionalidad puede usar los `componentes/` y `dialogos/` de otra. Sus `paginas/` no se importan nunca: se navega a ellas con el router.
- Una funcionalidad con varias opciones de menú lleva una carpeta por parte (`administracion/categoria/`, `administracion/usuario/`).
- Una funcionalidad que lista y mantiene una entidad (un CRUD) sigue [CRUD en el front](crud/TEMA.md): el listado es su página y el detalle, un diálogo.

```html
<mlt-pagina>
  <mlt-titulo tamanyo-xl titulo="Productos" icono="inventory_2" descripcion="Todo lo que se vende en la tienda." />

  <mlt-recurso [recurso]="recursoListado">
    <mlt-producto-tabla pulsable (filaPulsada)="abrir($event)" />
  </mlt-recurso>
</mlt-pagina>
```

### Componentes de una entidad

Lo que se enseña o se edita de una entidad (sus columnas, sus campos) no se escribe en la página ni en el diálogo que lo usa: va en un componente de `componentes/` de su funcionalidad, para que cualquier otra pantalla, de esta o de otra funcionalidad, lo pueda reutilizar (ADR-06 de [crud/ADR.md](crud/ADR.md)). Hay tres tipos:

| Tipo | Qué es | Por dentro |
|------|--------|------------|
| `tabla` | Varias filas de la entidad | `mlt-tabla` con sus `mlt-columna` |
| `formulario` | Los campos para editar una | `mlt-campo-edicion` (y `mlt-campo-lectura` para los calculados) |
| `ficha` | Una entidad para verla, sin editar; suele tener otro aspecto que el formulario | `mlt-campo-lectura` u otra presentación |

**El nombre es `<entidad>-<tipo>[-<variante>]`**, en la carpeta, en los ficheros y en el selector (`mlt-producto-tabla`, clase `ProductoTabla`):

- **Sin variante, el completo**, el que usa el CRUD: `producto-tabla`, `producto-formulario`, `producto-ficha`.
- **Con variante, un subconjunto de los campos o una forma distinta.** La variante dice qué enseña o para qué sirve, **nunca qué pantalla lo usa**: `usuario-ficha-resumen` (nombre y DNI en poco sitio), `usuario-formulario-contrasena` (solo cambiar la contraseña), `producto-tabla-seleccion` (pocas columnas, para elegir uno). No `producto-tabla-pedido` ni `usuario-ficha-transferencia`: si mañana lo usa otra pantalla, el nombre miente.
- **El nombre de la entidad va siempre delante**, aunque ya esté en `features/<entidad>/`: estos componentes se importan desde otras funcionalidades y el selector tiene que ser único.
- `tabla`, `formulario` y `ficha` no chocan con las páginas y los diálogos: la página es `<entidad>-listado` y enseña una `<entidad>-tabla`; el diálogo es `<entidad>-detalle` y enseña un `<entidad>-formulario` (o una `<entidad>-ficha`).
- **Sin subcarpetas por tipo** dentro de `componentes/`: como el tipo va justo detrás de la entidad, el orden alfabético ya los agrupa (`producto-ficha/`, `producto-ficha-resumen/`, `producto-formulario/`, `producto-tabla/`...).

Cada tipo recibe y devuelve siempre lo mismo:

- **`tabla`**: las mismas entradas que `mlt-tabla`, pero tipadas con la entidad: `datos` (`<Entidad>[]`), `pulsable` y la salida `filaPulsada` (`<Entidad>`). Sin `datos`, `mlt-tabla` toma las filas del `mlt-recurso` en el que está la tabla de la entidad (`inject(Recurso)` sube por el elemento que la contiene en la plantilla de la página).
- **`formulario`**: no crea el formulario, lo recibe. Entradas `formulario` (el `FieldTree` de Signal Forms) y `modo` (`ModoFormulario` de `util/formulario.ts`: los campos calculados y las notas que solo salen en edit). Su `.ts` exporta además el tipo de su valor, `<Entidad>FormularioValor` (ADR-05 de [crud/ADR.md](crud/ADR.md)). Implementa `Validable`: sus validaciones, un esquema por acción (`crear`, `modificar`), son privadas del `.ts` y las aplica él en `validar(accion)`. Quien lo usa crea el formulario sin reglas, `form(modelo)`, coge el componente con `viewChild<Validable>(ProductoFormulario)` y valida dentro de cada acción: `validable.validar(accion)` (ADR-07 de [crud/ADR.md](crud/ADR.md)). El `modo` no llega a las reglas. Guardar, los mensajes y los botones son de quien lo usa.
- **`ficha`**: la entidad en una entrada `<entidadCamel>` (`producto`), sin salidas.

Un CRUD crea siempre su `tabla` y su `formulario` (ver [CRUD en el front](crud/TEMA.md)). La `ficha` y las variantes se crean cuando una pantalla las necesita, con su `.spec.ts`.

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

- Las rutas públicas (la portada, si la hay) no llevan guard y van fuera de los marcos.
- Cada login es una ruta con `loginGuard`, fuera de los marcos.
- Cada zona privada es una ruta con `authGuard` que carga su marco con `loadComponent`; son hijas suyas una ruta `''` con la bienvenida y una ruta por funcionalidad, que carga su fichero con `loadChildren`. Los guards devuelven un `UrlTree` ([core/](#core)).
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
| `shared/ui/` | `shared/ui/`, `util/` y `api/api.ts` (`mlt-recurso` usa `mensajesError()`), nunca un modelo ni un servicio de un controller |
| `api/` | `api/` y `util/` |
| `util/` | Solo `util/` |

El error típico es un componente de `shared/ui/` que importa un modelo de `api/`: una tabla que recibe `Producto[]` ya no es genérica y su sitio es `features/producto/componentes/`.
