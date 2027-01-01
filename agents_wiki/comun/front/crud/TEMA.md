---
description: "Cómo se hace un CRUD (mantenimiento) en el front de Angular de todas las aplicaciones: qué hay que tener antes, ficheros, reglas de pantalla, servicio y modelo de api/, validación con Signal Forms (textos de la especificación, validaciones por acción en el componente del formulario (`Validable`), campos de solo escritura), listado con su componente tabla, detalle en diálogo con modos new y edit y su componente formulario, borrado con confirmación, tests, y el script, las plantillas y los ejemplos para generar uno nuevo que compile y pase sus tests a la primera"
---

# CRUD en el front

Un CRUD (también llamado **mantenimiento**) es la funcionalidad que lista una entidad y permite darla de alta, verla, modificarla y borrarla. Todos los CRUD de todas las aplicaciones se hacen igual: mismos ficheros, mismas reglas de pantalla y mismo flujo. Los ejemplos son de `producto`.

Este tema se apoya en [la arquitectura del front](../arquitectura.md) (carpetas, `api/`, `mlt-recurso`, `mlt-tabla`, `mlt-mensajes`, rutas) y en [el contrato de la API](../../api.md); aquí solo se cuenta lo propio de un CRUD. El back del CRUD está en [CRUD en el back](../../back/crud/TEMA.md).

## Ficheros del tema

- [TEMA.md](TEMA.md): esta página; qué hay que tener antes, las reglas, la estructura, el flujo, los tests y cómo generar un CRUD.
- [ADR.md](ADR.md): las decisiones del tema (ADR-01 a ADR-08) y las alternativas descartadas.
- [scripts/generar-crud.sh](scripts/generar-crud.sh): copia las plantillas a la aplicación sustituyendo los huecos, y lista los marcadores `CAMPOS` que quedan por rellenar.
- [templates/](templates/): una plantilla por cada fichero propio de un CRUD, con huecos (`__Entidad__`...) y marcadores `CAMPOS`. Sustituidos los huecos, el resultado compila y pasa sus tests tal cual (con el campo `nombre` de ejemplo).
- [examples/producto/](examples/producto/): el CRUD de `producto` ya relleno (las plantillas con sus `CAMPOS` resueltos para `nombre`, `descripcion` y `fechaAlta`). Compila y pasa sus tests. Ficheros, con la misma estructura que en la app (`src/app/`):
  - [api/producto/producto.model.ts](examples/producto/src/app/api/producto/producto.model.ts), [producto-api.ts](examples/producto/src/app/api/producto/producto-api.ts) y [producto-api.spec.ts](examples/producto/src/app/api/producto/producto-api.spec.ts): el modelo, las consultas y operaciones de `ProductoController` y su test.
  - [features/producto/paginas/producto.routes.ts](examples/producto/src/app/features/producto/paginas/producto.routes.ts): la ruta del listado.
  - [producto-tabla.ts](examples/producto/src/app/features/producto/componentes/producto-tabla/producto-tabla.ts), [.html](examples/producto/src/app/features/producto/componentes/producto-tabla/producto-tabla.html) y [.spec.ts](examples/producto/src/app/features/producto/componentes/producto-tabla/producto-tabla.spec.ts): la tabla de productos, con sus columnas.
  - [producto-formulario.ts](examples/producto/src/app/features/producto/componentes/producto-formulario/producto-formulario.ts), [.html](examples/producto/src/app/features/producto/componentes/producto-formulario/producto-formulario.html), [.scss](examples/producto/src/app/features/producto/componentes/producto-formulario/producto-formulario.scss) y [.spec.ts](examples/producto/src/app/features/producto/componentes/producto-formulario/producto-formulario.spec.ts): los campos del producto, el tipo de su valor y sus validaciones por acción, que aplica él (`Validable`).
  - [producto-listado.ts](examples/producto/src/app/features/producto/paginas/producto-listado/producto-listado.ts), [.html](examples/producto/src/app/features/producto/paginas/producto-listado/producto-listado.html) y [.spec.ts](examples/producto/src/app/features/producto/paginas/producto-listado/producto-listado.spec.ts): el listado.
  - [producto-detalle.ts](examples/producto/src/app/features/producto/dialogos/producto-detalle/producto-detalle.ts), [.html](examples/producto/src/app/features/producto/dialogos/producto-detalle/producto-detalle.html), [.spec.ts](examples/producto/src/app/features/producto/dialogos/producto-detalle/producto-detalle.spec.ts) y [producto-detalle-service.ts](examples/producto/src/app/features/producto/dialogos/producto-detalle/producto-detalle-service.ts): el detalle en diálogo y su servicio.
- [examples/base/](examples/base/): **lo que tiene que existir antes de generar el primer CRUD** de una aplicación, entero (ver [Qué hay que tener antes](#qué-hay-que-tener-antes)).

## Qué hay que tener antes

Las plantillas importan ficheros comunes a todos los CRUD de una aplicación. Si la aplicación aún no los tiene, se ponen **una sola vez**: primero los estilos y el botón, como dice [Estilos](../estilos/TEMA.md#montarlo-en-una-aplicación-nueva), y el resto se copia de [examples/base/](examples/base/src/app/) (con la misma estructura que en la app, bajo `src/app/`). El script `generar-crud.sh` se niega a generar si falta lo básico de `util/`, `api/` y `shared/ui/`:

| Dónde | Qué | Para qué |
|-------|-----|----------|
| `util/` | [`result-message.ts`](examples/base/src/app/util/result-message.ts), [`api-response.ts`](examples/base/src/app/util/api-response.ts), [`formulario.ts`](examples/base/src/app/util/formulario.ts) (con su [spec](examples/base/src/app/util/formulario.spec.ts)), [`fecha.ts`](examples/base/src/app/util/fecha.ts) (con su [spec](examples/base/src/app/util/fecha.spec.ts)) | Los tipos del envoltorio, `ModoFormulario`, `AccionCrud`, `Validable`, `validarFormulario()`, `mensajesFormulario()` y `formatearFecha()` |
| `api/` | [`api.ts`](examples/base/src/app/api/api.ts) (con su [spec](examples/base/src/app/api/api.spec.ts)) | `apiUrl()`, `API_BASE_URL` y `mensajesError()` |
| `shared/ui/` | [`componentes/`](examples/base/src/app/shared/ui/componentes/) (`campo-edicion`, `campo-lectura`, `cargando`, `dialogo`, `mensajes`, `recurso`, `tabla` con `columna`, `texto`, `titulo`), [`layout/pagina/`](examples/base/src/app/shared/ui/layout/pagina/pagina.ts) y [`dialogos/confirmacion/`](examples/base/src/app/shared/ui/dialogos/confirmacion/) | Los `mlt-*` que usan el listado y el detalle. Su API (entradas, salidas, qué proyectan) está en [shared/ui](../arquitectura.md#ui) |
| `styles/` y `shared/ui/componentes/boton/` | Los del tema [Estilos](../estilos/TEMA.md), que no están en `examples/base/` | Los tokens, el tema de Material, los layouts (`l-flex`) y el botón `<button boton>`, que cada componente pone en sus `imports` |
| Proyecto | Angular 22 con Angular Material, `zoneless`, Vitest y el prefijo `mlt` | Ver [Crear el proyecto](../arquitectura.md#crear-el-proyecto) |
| `app.routes.ts` | Un marco con `<router-outlet />` donde colgar la ruta del CRUD | Ver [Rutas](../arquitectura.md#rutas) |
| `app.config.ts` | `provideHttpClient(...)` (con el `authInterceptor` si hay sesión) | Los CRUD usan `HttpClient` y `httpResource` |

Si un componente de `shared/ui/` no existe todavía, **se crea ahí, con su `.spec.ts`, antes** de generar el CRUD: `features/` no usa Material directamente (ver [features/](../arquitectura.md#features)).

## Estructura de ficheros

En el front un CRUD son siempre estos ficheros (ejemplo `producto`):

```
src/app/
├─ api/producto/
│  ├─ producto-api.ts                     consultas y operaciones de ProductoController
│  ├─ producto-api.spec.ts
│  └─ producto.model.ts                   un solo modelo, Producto
└─ features/producto/
   ├─ paginas/
   │  ├─ producto.routes.ts               una sola ruta: '' → listado
   │  └─ producto-listado/
   │     └─ producto-listado.ts / .html / .spec.ts
   ├─ dialogos/producto-detalle/
   │  ├─ producto-detalle.ts / .html / .spec.ts
   │  └─ producto-detalle-service.ts
   └─ componentes/
      ├─ producto-tabla/                  las columnas: mlt-producto-tabla
      │  └─ producto-tabla.ts / .html / .spec.ts
      └─ producto-formulario/             los campos, ProductoFormularioValor y validar(accion)
         └─ producto-formulario.ts / .html / .scss / .spec.ts
```

La página y el diálogo no escriben las columnas ni los campos: colocan la tabla y el formulario de la entidad, que cualquier otra pantalla puede reutilizar (ADR-06 de [ADR.md](ADR.md)). Cómo se nombran estos componentes, y la `ficha` y las variantes que se crean cuando otra pantalla las necesita, está en [Componentes de una entidad](../arquitectura.md#componentes-de-una-entidad).

Lo común (`util/`, `api/api.ts`, `shared/ui/`, incluida la confirmación) se crea una sola vez para toda la aplicación; los ficheros de cada CRUD salen de las [plantillas](templates/).

## Reglas de pantalla

El aspecto de las pantallas (botones, formularios, tablas, diálogos y estados) es el del tema [Diseño gráfico](../diseno-grafico/TEMA.md), y antes de dar una por hecha se pasa su repaso final.

Valen para todo CRUD. **Los textos concretos (títulos, etiquetas, mensajes de validación, la pregunta del borrado), el orden de los campos y de las columnas, el orden del listado y los datos de solo lectura los fija la especificación de cada CRUD**, normalmente con un wireframe: los de las plantillas y los ejemplos son solo de ejemplo y se sustituyen al pie de la letra por los de la especificación.

- **Listado**: `mlt-pagina` con `mlt-titulo` (con su icono de Material) y, dentro de él para que salga a la derecha del título, el botón «Nuevo <entidad>» (primaria, función normal); la tabla de la entidad (`mlt-<entidad>-tabla pulsable`) dentro de un `mlt-recurso`, que muestra los `messages` de la consulta. En la tabla de la entidad, cada columna es un `mlt-columna` de `mlt-tabla` con su `campo` y su `titulo`: `destacada` resalta en seminegrita (`--mlt-sys-font-weight-2`) la que identifica la fila, `numerico` alinea a la derecha los importes y `fecha` enseña un `yyyy-MM-dd` como `dd/MM/yyyy`. El orden, el buscador y la paginación los fija la especificación.
- **Detalle**: siempre un diálogo encima del listado, sin ruta propia, tanto para crear como al pulsar una fila (ADR-01 de [ADR.md](ADR.md)). Dos modos: `new` (sin `id`) y `edit` (con `id`), del tipo `ModoFormulario` de `util/formulario.ts` (ADR-08 de [ADR.md](ADR.md)). El modo es el estado de la pantalla: decide qué se carga, qué se enseña y qué botones hay, no las validaciones.
  - Título: «Nuevo <entidad>» en new y «Editar <entidad>» en edit.
  - new: campos vacíos; botones «Cancelar» y «Guardar».
  - edit: vuelve a leer la entidad de la API al abrirse; botones «Borrar», «Cancelar» y «Guardar». Los campos calculados (fecha de alta) salen solo en edit y de solo lectura, con `mlt-campo-lectura`, en el sitio que diga el wireframe (a menudo encima de los editables).
  - Los botones van al final, en este orden y con este aspecto: «Borrar» (terciaria peligrosa, separado a la izquierda), «Cancelar» (terciaria) y «Guardar» (primaria).
  - «Cancelar» cierra sin guardar. «Guardar» es uno solo: guarda (alta o modificación) y, si va bien, cierra y el listado se recarga, sin ningún mensaje.
  - Un `mlt-mensajes` abajo, junto a los botones, con las validaciones de Angular y de la API en el mismo formato. **No se valida mientras se escribe**: todos los mensajes salen al pulsar el botón, los del cliente igual que los del servidor. Si algo falla, el diálogo sigue abierto y lo escrito se conserva.
  - **El diálogo no depende de su contenido para su ancho**: el servicio que lo abre fija `width` (`'var(--mlt-sys-max-width-2)'`) y `maxWidth: '90vw'`, y `mlt-campo-edicion` pone su `mat-form-field` al 100 % del contenedor. Sin eso los campos miden lo que Material decida (unos 210 px) y un texto largo (un email) sale cortado. Eso solo se ve **en el navegador**, no en los tests: ver [Probar en el navegador](#probar-en-el-navegador).
- **Borrar**: pide antes confirmación con el diálogo común de confirmación (encima del detalle). La confirmación es solo una pregunta, con «Cancelar» (terciaria) y «Aceptar» (primaria peligrosa, porque se pide con `funcion: 'peligrosa'`), se cierra con cualquiera de los dos y no lleva `mlt-mensajes`. Si el borrado va bien, se cierra el detalle y el listado se recarga; si falla (por ejemplo, una regla de negocio del borrado), el mensaje sale en el `mlt-mensajes` del detalle, que sigue abierto.
- **Una nota o ayuda bajo un campo** («Déjala vacía para no cambiarla») no tiene componente: va con su campo en un `<div class="c-<entidad>-formulario__campo">`, como un `<p class="c-<entidad>-formulario__nota">`, y sus estilos en el `.scss` del formulario de la entidad (la plantilla los trae comentados). Si se repite en varias pantallas, se convierte en un componente `mlt-nota` de `shared/ui`.

Todas las pantallas, salvo las confirmaciones, enseñan sus mensajes solo en un `mlt-mensajes` ([mlt-mensajes](../arquitectura.md#mlt-mensajes)), nunca junto a cada campo.

## api/: servicio y modelo

Las operaciones de la API de un CRUD (verbos, rutas y qué va en `data`) están en [Operaciones de un CRUD](../../api.md#operaciones-de-un-crud); el servicio de `api/<entidad>/` las implementa una a una.

**Un solo modelo por entidad**, para leer y para guardar (ADR-03 de [ADR.md](ADR.md)). Los campos opcionales son de tres clases:

- el `id`, que solo viene de la API (en new no existe);
- los **calculados** (`fechaAlta`), que solo vienen de la API;
- los de **solo escritura** (`contrasena`), que solo se mandan y la API no devuelve nunca.

```typescript
// producto.model.ts
export interface Producto {
  id?: number;
  nombre: string;
  descripcion: string;
  fechaAlta?: string;
}
```

El método que lista se llama `get<Plural>()` con el **plural en PascalCase** (`getProductos()`, `getLineasPedido()`, `getPaises()`): no se forma añadiendo una `s` (con una `s` saldrían `getLineaPedidos` o `getPaiss` en vez de `getLineasPedido` o `getPaises`). Por eso las plantillas tienen un hueco propio, `__EntidadesPascal__`, distinto del título del listado (`__Entidades__`: «Líneas de pedido», con tildes y espacios).

```typescript
// producto-api.ts — ProductoController
@Injectable({ providedIn: 'root' })
export class ProductoApi {
  private readonly http = inject(HttpClient);

  getProductos() {
    return httpResource<ApiResponse<Producto[]>>(() => apiUrl('Producto'));
  }

  // Sin id (modo new) no hace ninguna petición.
  getProducto(id: Signal<number | undefined>) {
    return httpResource<ApiResponse<Producto>>(() =>
      id() === undefined ? undefined : apiUrl('Producto', id()),
    );
  }

  crear(producto: Producto) {
    return this.http.post<ApiResponse<Producto>>(apiUrl('Producto'), producto);
  }

  modificar(id: number, producto: Producto) {
    return this.http.put<ApiResponse<Producto>>(apiUrl('Producto', id), producto);
  }

  borrar(id: number) {
    return this.http.delete<ApiResponse<null>>(apiUrl('Producto', id));
  }
}
```

Las consultas son `httpResource`; las operaciones que cambian datos, `HttpClient` con `Observable`.

## util/formulario.ts

Los formularios se hacen con Signal Forms (`@angular/forms/signals`, ADR-02 de [ADR.md](ADR.md)). [`util/formulario.ts`](examples/base/src/app/util/formulario.ts) tiene lo común a todos:

```typescript
export type ModoFormulario = 'new' | 'edit';
export type AccionCrud = 'crear' | 'modificar';
export type ReglasFormulario<T, A extends string = AccionCrud> = Record<A, Schema<T>>;

export interface Validable<A extends string = AccionCrud> {
  validar(accion: A): ResultMessage[];
}

export function mensajesFormulario(formulario: FieldTree<unknown>): ResultMessage[]
export function validarFormulario<T>(modelo: WritableSignal<T>, esquema: Schema<T>, injector: Injector): ResultMessage[]
```

- **`ModoFormulario`** es el estado de la pantalla: `new` si la entidad aún no existe y `edit` si ya existe (ADR-08 de [ADR.md](ADR.md)). No decide las validaciones.
- **`AccionCrud`** son las acciones de un CRUD que validan el formulario antes de llamar a la API. Se llaman como los métodos de `<Entidad>Api`. Borrar no manda el formulario y no es una de ellas.
- **`ReglasFormulario<T, A>`** es el tipo de las reglas de un formulario: un `Schema` de Signal Forms por cada acción.
- **`Validable<A>`** es lo que implementa un componente que sabe validar lo que edita (ADR-07 de [ADR.md](ADR.md)): quien lo usa le pide `validar(accion)` y recibe los `ResultMessage` que van a la señal `mensajes` (ninguno si es válido), sin saber qué reglas tiene ni dónde están.
- **`validarFormulario()`** es con lo que un componente `Validable` implementa `validar()`: valida el valor que tiene en ese momento la señal del modelo con el esquema de una acción. Se llama dentro de la acción, al pulsar el botón, cuando ya se sabe qué se va a hacer. Crea por dentro un `form()` solo para validar, y ahí no hay contexto de inyección: por eso recibe el `Injector` del componente (`inject(Injector)`); sin él falla con NG0203. No toca el modelo ni pone reglas en el formulario enlazado a los campos.
- **`mensajesFormulario()`** traduce los errores de un formulario a la lista de `ResultMessage`, igual que `mensajesError()` de `api/api.ts` hace con los de la API; la usa `validarFormulario()`. Sin `label`: el `message` de cada validador ya nombra el campo («Escribe el nombre», ADR-04 de [ADR.md](ADR.md)). Por eso **todo validador lleva su `message`**: uno sin `message` saldría como «El valor no es válido». Un error puesto sobre el formulario entero (una validación cruzada) no es de ningún campo y sale sin `field`.

## shared/ui: mlt-campo-edicion y la confirmación

- `mlt-campo-edicion` implementa `FormValueControl<string>` de Signal Forms, para enlazarse con `[formField]` desde `features/` (así `features/` no usa Material): `<mlt-campo-edicion etiqueta="Nombre" [formField]="formulario.nombre" />`. Con `tipo="email"` o `tipo="password"` (con el botón de ver la contraseña) cambia el `type` del `input`. Su entrada `autocompletado` es el atributo `autocomplete` del `input` y por defecto vale `off`, para que el navegador no rellene un formulario del CRUD con las credenciales guardadas del login; el login usa `autocompletado="username"` y `"current-password"`. No enseña errores junto al campo (`mlt-mensajes` es el único sitio) y su `mat-form-field` ocupa el 100 % del ancho.
- `shared/ui/dialogos/confirmacion/`: el componente `Confirmacion` (marco `mlt-dialogo`, el texto de la pregunta, «Cancelar» (terciaria) y «Aceptar» (primaria) con `[mat-dialog-close]`, `role: 'alertdialog'`, sin `mlt-mensajes`) y `ConfirmacionService.open(config, texto): Promise<boolean>`, donde `config` es un `ConfiguracionDialogo` con `funcion` opcional (`'normal'`, por defecto, o `'peligrosa'`), que es la de «Aceptar»: `true` solo con «Aceptar»; «Cancelar», × o Escape dan `false` (pulsar fuera no cierra). Es genérico: sirve para cualquier acción que haya que confirmar, no solo para borrar.

**Campos que no son texto** (números, fechas, desplegables, casillas): todavía no hay componente para ellos, porque `mlt-campo-edicion` es `FormValueControl<string>`. El primer CRUD que los necesite crea en `shared/ui/componentes/` un componente `mlt-*` que implemente `FormValueControl<T>` con su tipo (con su `.spec.ts`), y lo documenta aquí. Mientras tanto, un número o una fecha en un formulario es un texto con su validador (`pattern`).

## features/: rutas, listado y tabla

El listado es la única ruta de la funcionalidad; el detalle no tiene ruta, es un diálogo (ADR-01 de [ADR.md](ADR.md)):

```typescript
// producto.routes.ts
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./producto-listado/producto-listado').then((m) => m.ProductoListado),
  },
];
```

El listado abre el detalle sin `id` con «Nuevo» y con el `id` de la fila al pulsarla, y recarga la tabla solo si el detalle devuelve `true`:

```typescript
// producto-listado.ts
export class ProductoListado {
  private readonly productoApi = inject(ProductoApi);
  private readonly productoDetalle = inject(ProductoDetalleService);

  readonly recursoListado = this.productoApi.getProductos();

  async abrir(producto?: Producto): Promise<void> {
    if (await this.productoDetalle.open(producto?.id)) {
      this.recursoListado.reload();
    }
  }
}
```

```html
<mlt-pagina>
  <mlt-titulo tamanyo-xl titulo="Productos" icono="inventory_2">
    <button boton importancia="primaria" (click)="abrir()">Nuevo producto</button>
  </mlt-titulo>

  <mlt-recurso [recurso]="recursoListado">
    <mlt-producto-tabla pulsable (filaPulsada)="abrir($event)" />
  </mlt-recurso>
</mlt-pagina>
```

Las columnas están en la tabla de la entidad, `componentes/producto-tabla/` (ADR-06 de [ADR.md](ADR.md)). Tiene las entradas de `mlt-tabla` tipadas con la entidad y se las pasa; sin `datos`, `mlt-tabla` toma las filas del `mlt-recurso` del listado:

```typescript
// producto-tabla.ts
@Component({
  selector: 'mlt-producto-tabla',
  imports: [Tabla, Columna],
  templateUrl: './producto-tabla.html',
})
export class ProductoTabla {
  readonly datos = input<Producto[] | null | undefined>();
  readonly pulsable = input(false, { transform: booleanAttribute });
  readonly filaPulsada = output<Producto>();
}
```

```html
<!-- producto-tabla.html -->
<mlt-tabla [datos]="datos()" [pulsable]="pulsable()" (filaPulsada)="filaPulsada.emit($event)">
  <mlt-columna campo="nombre" titulo="Nombre" destacada />
  <mlt-columna campo="descripcion" titulo="Descripción" />
  <mlt-columna campo="fechaAlta" titulo="Fecha de alta" fecha />
</mlt-tabla>
```

## features/: el detalle y el formulario

El servicio solo recibe el `id` y pone él el título según el modo, porque el título lo fija la regla de pantalla y no quien lo abre. Fija el ancho del diálogo. Devuelve `true` si se ha guardado o borrado (el listado tiene que recargarse) y `false` si se ha cancelado o cerrado.

```typescript
// producto-detalle-service.ts
@Injectable({ providedIn: 'root' })
export class ProductoDetalleService {
  private readonly dialog = inject(MatDialog);

  async open(id?: number): Promise<boolean> {
    const datos: DatosProductoDetalle = {
      titulo: id === undefined ? 'Nuevo producto' : 'Editar producto',
      id,
    };
    const ref = this.dialog.open<ProductoDetalle, DatosProductoDetalle, boolean>(ProductoDetalle, {
      data: datos,
      width: 'var(--mlt-sys-max-width-2)',
      maxWidth: '90vw',
    });
    return (await firstValueFrom(ref.afterClosed())) ?? false;
  }
}
```

El componente: el modelo del formulario es un `linkedSignal` de lo que devuelve la API (ADR-02) con el tipo `<Entidad>FormularioValor` (ADR-05), el formulario se crea sin reglas, `guardar()` le pide al componente del formulario, que es `Validable`, que valide la acción (ADR-07) y llama a `crear` o `modificar` según la acción, `borrar()` pregunta antes y `cancelar()` cierra con `false`. El código entero está en [producto-detalle.ts](examples/producto/src/app/features/producto/dialogos/producto-detalle/producto-detalle.ts); lo esencial:

```typescript
export class ProductoDetalle {
  readonly id = signal(this.datos.id);
  readonly modo: ModoFormulario = this.datos.id === undefined ? 'new' : 'edit';
  // La acción de «Guardar»: de ella, y no del modo, dependen las validaciones y la llamada a la API.
  readonly accion: AccionCrud = this.modo === 'new' ? 'crear' : 'modificar';

  // En modo edit se vuelve a leer de la API; en modo new no hace ninguna petición.
  readonly recurso = this.productoApi.getProducto(this.id);
  readonly producto = linkedSignal<ProductoFormularioValor>(
    // Los campos editables vacíos ('', nunca undefined), en el orden de la pantalla (es el orden en que salen los
    // mensajes de validación), y encima lo que dice la API.
    () => ({ nombre: '', descripcion: '', ...this.recurso.value()?.data }),
  );

  // Solo enlaza los campos, sin reglas: se validan dentro de cada acción (ADR-07).
  readonly formulario = form(this.producto);
  // Quien valida: el componente del formulario. No está mientras se carga la entidad ni si la carga falla.
  private readonly validable = viewChild<Validable>(ProductoFormulario);

  readonly mensajes = signal<ResultMessage[]>([]);

  guardar(): void {
    const validable = this.validable();
    if (!validable) {
      return; // Sin formulario en pantalla no hay nada que guardar.
    }
    const mensajes = validable.validar(this.accion);
    // Se escriben siempre: si la validación pasa, se borran los mensajes de la pulsación anterior.
    this.mensajes.set(mensajes);
    if (mensajes.length > 0) {
      return;
    }
    const peticion = this.accion === 'crear'
      ? this.productoApi.crear(this.producto())
      : this.productoApi.modificar(this.id()!, this.producto());
    peticion.subscribe({
      next: () => this.dialogRef.close(true),
      error: (error: HttpErrorResponse) => this.mensajes.set(mensajesError(error)),
    });
  }
  // borrar(): pregunta con ConfirmacionService; con false no hace nada; con true borra y cierra con true.
  // cancelar(): this.dialogRef.close(false)
}
```

La plantilla: `mlt-dialogo` con `datos.titulo`; en modo edit, el formulario de la entidad dentro de un `mlt-recurso` con `recurso` (la carga y sus `messages`); en modo new, el formulario directamente. Abajo, `mlt-mensajes [mensajes]="mensajes()"` y los botones, «Borrar» (solo en edit), «Cancelar» y «Guardar», con `Boton` en los `imports`:

```html
<!-- producto-detalle.html -->
<mlt-dialogo [titulo]="datos.titulo">
  @if (modo === 'edit') {
    <mlt-recurso [recurso]="recurso">
      <mlt-producto-formulario [formulario]="formulario" [modo]="modo" />
    </mlt-recurso>
  } @else {
    <mlt-producto-formulario [formulario]="formulario" [modo]="modo" />
  }

  <mlt-mensajes [mensajes]="mensajes()" />

  <div class="l-flex l-flex--justify-content-flex-end l-flex--gap-2">
    @if (modo === 'edit') {
      <button boton type="button" class="l-flex__area--margin-right-auto" funcion="peligrosa" importancia="terciaria" (click)="borrar()">Borrar</button>
    }
    <button boton type="button" importancia="terciaria" (click)="cancelar()">Cancelar</button>
    <button boton type="button" importancia="primaria" (click)="guardar()">Guardar</button>
  </div>
</mlt-dialogo>
```

Los campos están en el formulario de la entidad, `componentes/producto-formulario/` (ADR-06 de [ADR.md](ADR.md)). No crea el formulario: lo recibe en `formulario`, con `modo`, y su `.ts` exporta también el tipo del valor. Implementa `Validable` (`util/formulario.ts`): las reglas, un esquema por acción, son privadas del fichero y las aplica él con `validar(accion)` (ADR-07). Los campos calculados (fecha de alta) solo salen en edit, con `mlt-campo-lectura`, leídos del valor del formulario (son opcionales en el modelo y no tienen un `FieldTree` seguro). Cada campo editable es un `mlt-campo-edicion [formField]`. Su `.scss` pone los campos en una columna (`c-<entidad>-formulario`, separados con `--mlt-sys-margin-4`), para que se vean igual dentro y fuera del `mlt-recurso`:

```typescript
// producto-formulario.ts
export type ProductoFormularioValor = Producto; // + & { campoSoloEscritura: string } si lo hay

/** Las validaciones comunes a todas las acciones. */
const comunes = schema<ProductoFormularioValor>((p) => {
  required(p.nombre, { message: 'Escribe el nombre' });
  maxLength(p.descripcion, 200, { message: 'La descripción no puede tener más de 200 caracteres' });
});

/** Un esquema por acción. No se exporta: quien hace la acción llama a `validar(accion)`. */
const reglas: ReglasFormulario<ProductoFormularioValor> = { crear: comunes, modificar: comunes };

@Component({
  selector: 'mlt-producto-formulario',
  imports: [FormField, CampoEdicion, CampoLectura],
  templateUrl: './producto-formulario.html',
  styleUrl: './producto-formulario.scss',
})
export class ProductoFormulario implements Validable {
  private readonly injector = inject(Injector);

  readonly formulario = input.required<FieldTree<ProductoFormularioValor>>();
  readonly modo = input.required<ModoFormulario>();

  protected readonly valor = computed(() => this.formulario()().value());

  validar(accion: AccionCrud): ResultMessage[] {
    return validarFormulario(this.formulario()().value, reglas[accion], this.injector);
  }
}
```

```html
<!-- producto-formulario.html -->
<div class="c-producto-formulario">
  @if (modo() === 'edit') {
    <mlt-campo-lectura etiqueta="Fecha de alta" [valor]="valor().fechaAlta" />
  }
  <mlt-campo-edicion etiqueta="Nombre" [formField]="formulario().nombre" />
  <mlt-campo-edicion etiqueta="Descripción" [formField]="formulario().descripcion" />
</div>
```

```scss
// producto-formulario.scss
:host {
  display: block;
}

.c-producto-formulario {
  --producto-formulario-gap: var(--mlt-sys-margin-4);

  display: flex;
  flex-direction: column;
  gap: var(--producto-formulario-gap);
}
```

El flujo:

- **Guardar**: escribe **siempre** en `mensajes` el resultado de la validación (si pasa, la lista vacía borra los mensajes de la pulsación anterior) y, si hay mensajes, no llama a la API. La validación se le pide al componente del formulario (`validable.validar(this.accion)`) y no se hace con `submit()` de Signal Forms, porque los errores no se pintan en los campos sino en `mlt-mensajes`. Si va bien, cierra con `true`; si la API falla, muestra sus mensajes con `mensajesError()` y el diálogo sigue abierto con lo escrito.
- **Borrar**: abre la confirmación; con `false` no hace nada; con `true` borra y cierra con `true`; si la API falla, sus mensajes salen en el `mlt-mensajes` del detalle.
- **Cancelar**: cierra con `false`, en los dos modos.

### Validadores

Las validaciones están en el componente del formulario de la entidad, que es `Validable`: un esquema por acción (`crear`, `modificar`) en la constante privada `reglas` de su `.ts`, que aplica su método `validar(accion)` (ADR-07 de [ADR.md](ADR.md)). No se exportan: quien usa el formulario solo llama a `validar()`. Llevan las mismas que el back (todo lo que se valida en el formulario se valida también en el back, ver [Validación y errores](../../back/arquitectura.md#validación-y-errores)). Reglas:

- **Los textos son los de la especificación** del CRUD («Escribe el nombre», «El email no es válido»), no los de la plantilla. Si la especificación no pide un máximo (`maxLength`), no se pone. El mismo texto, en el back, es el `message` de la anotación de Bean Validation, y el listado de mensajes de «todo vacío» tiene que coincidir con el de la especificación, en el orden de los campos.
- **Solo `required` falla con el valor vacío.** `pattern`, `email`, `minLength`, `maxLength`... dan por bueno un campo vacío (comprobado en Angular 22). Por eso un campo obligatorio lleva `required` **y** el validador de formato, y vacío da un único mensaje («Escribe el DNI») y no dos. Un campo opcional con formato lleva solo el validador de formato.
- **Un validador que solo es de una acción** va en el esquema de esa acción, que incluye los comunes con `apply`: `crear: schema((p) => { apply(p, comunes); required(p.contrasena, { message: 'Escribe la contraseña' }); })` (al modificar, la contraseña vacía es válida y significa «no cambiarla»). El resto de validadores del campo (`minLength`) van en los comunes. Las reglas no reciben el modo.
- **Una validación cruzada** (entre varios campos) se pone sobre la raíz del esquema, `validate(p, ({ value }) => value().desde > value().hasta ? { kind: 'rango', message: 'El inicio no puede ser posterior al fin' } : null)`, y su mensaje sale sin `field`, porque no es de ningún campo.
- Los validadores que no se pueden comprobar en el front (la letra de un DNI, que algo no esté repetido) los comprueba el back y llegan como mensajes de la API, que se enseñan igual en `mlt-mensajes`; el front solo comprueba el formato.

**El orden de los mensajes** (comprobado en Angular 22) no es el orden en que se escriben los validadores en el esquema ni el de los campos en la plantilla: el formulario que valida no está enlazado a ningún campo de la pantalla. Es este:

1. Primero los de la raíz (las validaciones cruzadas), aunque se declaren al final.
2. Después los de cada campo, **en el orden de las claves del objeto del modelo**: el del valor que tiene la señal en ese momento.
3. Dentro de un mismo campo, en el orden en que se declaran sus validadores.

Por eso, para que los mensajes salgan en el orden de los campos de la pantalla, **el objeto del `linkedSignal` del detalle se escribe con los campos editables en ese orden**: `() => ({ nombre: '', descripcion: '', ...this.recurso.value()?.data })`. Las claves que ya están en el literal conservan su sitio aunque la API las devuelva en otro orden, y un campo de solo escritura puesto al final (`contrasena: ''`) queda el último. Los valores de ejemplo de los tests (`vacio`, `valido`, `nueva`) se escriben en el mismo orden, porque `producto.set(nueva)` cambia el objeto del modelo y con él el orden. En el esquema, el orden entre campos distintos da igual (tampoco cambia por estar un validador en los comunes o en los de la acción); conviene escribirlos en el orden de la pantalla solo para leerlos.

### Campos de solo escritura

Un campo que solo se manda (la contraseña) es opcional en el modelo (`contrasena?: string`), y tres cosas cambian en el formulario y el detalle (ADR-05 de [ADR.md](ADR.md)):

1. El tipo del valor del formulario, en el componente del formulario, lo hace obligatorio: `export type UsuarioFormularioValor = Usuario & { contrasena: string }`. Sin eso, `ng build` falla en `[formField]="formulario.contrasena"` con «Cannot invoke an object which is possibly 'undefined'».
2. El `linkedSignal` del detalle lo fuerza a vacío al final: `() => ({ nombre: '', ...this.recurso.value()?.data, contrasena: '' })`. Sale siempre vacío, también en edit, porque la API no lo devuelve.
3. En la plantilla del formulario es un `mlt-campo-edicion` con `tipo="password"` y `autocompletado="new-password"` (o `tipo="email"` para un email). Sin `new-password`, Chrome rellena el email y la contraseña con los del usuario conectado al dar de alta, porque ignora `autocomplete="off"` en las contraseñas. Si hay una nota («Déjala vacía para no cambiarla»), la [nota bajo el campo](#reglas-de-pantalla), solo en edit (`modo() === 'edit'`).

Los tests comprueban que en edit el campo sale vacío (el modelo y el `input[type="password"].value`), que en edit con el campo vacío sí guarda y manda `''`, que un valor demasiado corto no deja guardar y, en `validar()`, que vacío es un error en `crear` y no en `modificar`.

## Tests

Cada CRUD lleva estos cinco `.spec.ts`, cada uno con su plantilla:

- **`<entidad>-api.spec.ts`**, con `HttpTestingController`: cada método pide el verbo y la URL de la tabla de la API (`GET /api/Producto`, `GET /api/Producto/7`, `POST`, `PUT /api/Producto/7`, `DELETE /api/Producto/7`); `getProducto` sin `id` no hace ninguna petición. **Para esperar a un `httpResource` se usa `await TestBed.inject(ApplicationRef).whenStable()` (con el test `async`) después del `flush`, nunca `TestBed.tick()` solo**: `tick()` no espera a que el recurso procese la respuesta y `value()` sigue en `undefined`. En los componentes, `await fixture.whenStable()`.
- **`<entidad>-tabla.spec.ts`**: con `setInput('datos', [...])`, enseña sus columnas (cabeceras y celdas, y las fechas como `dd/MM/yyyy`); con `pulsable`, pulsar una fila emite `filaPulsada` con la entidad, y sin `pulsable`, no.
- **`<entidad>-formulario.spec.ts`**: con un componente anfitrión que crea el formulario sin reglas y se lo pasa (el componente no lo crea): enseña los campos editables con sus valores (y el `type` de los de email y contraseña, con `new-password`); lo que se escribe en un campo llega al modelo; en new no salen los campos calculados ni las notas de edit, y en edit sí. Las reglas de cada acción se prueban aquí con `validar(accion)` del componente, en un segundo `describe` que pone el valor en la señal del anfitrión: en cada acción, un valor correcto no da mensajes, todo vacío da la lista de mensajes en el orden de los campos y cada validador da solo su mensaje. Lo que vale igual en todas las acciones va en un `describe.each(acciones)`; una regla que solo es de una acción se prueba en las dos (en la suya da su mensaje y en la otra no). El detalle las vuelve a probar a través de «Guardar».
- **`<entidad>-listado.spec.ts`**: la tabla enseña lo que devuelve la API (las columnas ya las prueba la tabla); pulsar una fila abre el detalle con su `id`; «Nuevo» lo abre sin `id`; si el detalle devuelve `true`, recarga el listado, y si devuelve `false`, no.
- **`<entidad>-detalle.spec.ts`**: título y botones de cada modo; new empieza con todos los campos vacíos (`''`, no `undefined`) y no hace ninguna petición; en edit carga la entidad y los campos calculados; **todo vacío da exactamente la lista de mensajes de la especificación, en el orden de los campos**; el formulario enlazado no lleva reglas (con todo vacío es válido y no hay mensajes hasta pulsar «Guardar», y sigue válido después de una validación que falla); tras corregir los campos, «Guardar» borra los mensajes de la pulsación anterior y hace la petición una sola vez; un `it.each` por los demás validadores (cada uno da su único mensaje y no llama a la API); las reglas que solo son de una acción se prueban en el modo que hace esa acción; «Guardar» llama a `crear` en new y a `modificar` en edit y, si va bien, cierra con `true`; si la API falla, muestra sus mensajes y no cierra ni pierde lo escrito; «Borrar» no borra si la confirmación da `false`, y si da `true` borra y cierra con `true` (con la pregunta de la especificación); si el borrado falla, muestra sus mensajes y no cierra; «Cancelar» cierra con `false`.

Comandos: `pnpm exec ng test --watch=false` y `pnpm exec ng build`; las órdenes de la aplicación están en su `justfile`. `just test-offline-fast` pasa también [stylelint](../estilos/TEMA.md) a los estilos.

## Generar un CRUD nuevo con las plantillas

Pasos, en este orden. Con ellos, sustituidos los huecos y sin tocar los `CAMPOS`, el resultado ya compila y pasa sus tests; los `CAMPOS` son lo que lo hace de la entidad.

1. **Tener lo de antes** ([Qué hay que tener antes](#qué-hay-que-tener-antes)). Si falta algo, ponerlo como se dice allí o crearlo.
2. **Leer la especificación del CRUD**: campos y su tipo, cuáles son calculados y cuáles de solo escritura, validaciones con sus textos, orden de columnas y de campos del detalle, icono, textos de los títulos, del borrado y de las notas, y las reglas de negocio que dan errores del back.
3. **Generar** con el script, desde la carpeta del proyecto Angular (`<aplicacion>/front/`, dos niveles por debajo de la raíz del repositorio; ver [Huecos](#huecos-de-las-plantillas)):

   ```bash
   ../../agents_wiki/comun/front/crud/scripts/generar-crud.sh src/app LineaPedido linea-pedido lineaPedido lineas-pedido LineasPedido \
     "Líneas de pedido" "Nueva línea de pedido" "Editar línea de pedido" list_alt
   ```

   Crea `api/<entidad>/` y `features/<entidad>/` (con `componentes/<entidad>-tabla/` y `componentes/<entidad>-formulario/`) sustituyendo los huecos en el contenido y en los nombres de fichero y de carpeta, y lista los marcadores `CAMPOS`, cualquier hueco sin sustituir y la ruta que hay que registrar. Si ya existen ficheros con esos nombres (una página provisional que el marco necesitaba antes), los sobrescribe: por eso las páginas provisionales se crean con los mismos nombres que las plantillas.
4. **Rellenar los `CAMPOS`**, fichero a fichero (modelo, tabla, formulario, detalle y los cinco tests), y **borrar cada marcador** al resolverlo. Cada marcador dice qué hay que poner y si se repite por campo. Los tipos, los validadores con sus textos, el `linkedSignal` y los tests de cada validador salen de la especificación (ver [Validadores](#validadores) y [Campos de solo escritura](#campos-de-solo-escritura)).
5. **Registrar la ruta** como hija del marco, en `app.routes.ts`, con la URL en plural y kebab-case:

   ```typescript
   {
     path: 'lineas-pedido',
     loadChildren: () => import('./features/linea-pedido/paginas/linea-pedido.routes').then((m) => m.routes),
   },
   ```

   y, si el menú lateral tenía la opción desactivada, activarla (`routerLink` y `routerLinkActive`, sin `[disabled]`).
6. **Comprobar**: `grep -rn "CAMPOS\|__" src/app/api/<entidad> src/app/features/<entidad>` no debe devolver nada; `pnpm exec ng build`, `pnpm exec ng test --watch=false` y [stylelint](../estilos/TEMA.md) (`pnpm -C ../../comun/front/stylelint exec stylelint --config "$PWD/stylelint.config.mjs" "$PWD/src/**/*.{scss,css,ts}"`) en verde.
7. **Probar en el navegador** ([Probar en el navegador](#probar-en-el-navegador)).

### Huecos de las plantillas

| Hueco | Qué es | Ejemplo |
|-------|--------|---------|
| `__Entidad__` | Clase, en PascalCase y singular; también el recurso de la API | `LineaPedido` |
| `__entidad__` | Ficheros y carpetas, en kebab-case y singular | `linea-pedido` |
| `__entidadCamel__` | Variables, en camelCase y singular | `lineaPedido` |
| `__entidades__` | URL del navegador, en kebab-case y plural. No está en las plantillas: el script la usa para imprimir la ruta que hay que registrar | `lineas-pedido` |
| `__EntidadesPascal__` | Plural en PascalCase, para el método `get<Plural>()` | `LineasPedido`, `Paises` |
| `__Entidades__` | Título del listado | `Líneas de pedido` |
| `__nueva_entidad__` | Texto del botón y del título en new | `Nueva línea de pedido` |
| `__editar_entidad__` | Título en edit | `Editar línea de pedido` |
| `__icono__` | Icono de Material del título del listado | `list_alt` |

Hay que decidir el plural a mano, entidad a entidad (no se deduce de la `s`).

### Marcadores `CAMPOS`

Cada `// CAMPOS:` (o `<!-- CAMPOS: -->`) de una plantilla es un hueco de contenido: dice qué va ahí y si **se repite por campo**. Son muchos (unos veinte solo en `<entidad>-detalle.spec.ts`) y se rellenan y se borran a mano a la vez. Comprobar al acabar que no queda ninguno (paso 6). Los hay en:

- el modelo (campos normales, de solo escritura y calculados);
- la tabla (columnas) y su test (cabeceras y celdas); el test del listado (el valor de una columna);
- el formulario: el tipo de su valor, los imports de validadores, los validadores comunes y las reglas propias de cada acción, en la plantilla el orden de los campos de lectura y de edición y la nota si la hay, y en el `.scss` las variables y elementos de la nota (se descomentan o se borran); su test (valores de ejemplo, campos y etiquetas de cada modo, y los casos de `validar()` en cada acción);
- el detalle: el `linkedSignal` y la pregunta del borrado;
- el test del detalle: los datos de ejemplo (`mesa`, `nueva`, `vacio`), la lista de mensajes de «todo vacío» y cuántos son, un caso por validador, las reglas de una sola acción, los campos de solo escritura y la pregunta del borrado.

### Probar en el navegador

Los tests no ven el aspecto. Con la aplicación arrancada (ver su página de compilar y arrancar), recorrer el CRUD con `playwright-cli` o a mano: alta (con todo vacío, para ver la lista de mensajes), alta correcta, el error de una regla del back, modificación, borrado con la confirmación y borrado que falla. Mirar el ancho del diálogo con un texto largo (un email), la separación de los botones de la confirmación y que la consola no tenga `console.error` ni respuestas `4xx` que el escenario no provoque.
