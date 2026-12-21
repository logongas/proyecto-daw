---
description: "Cómo se hace un CRUD (mantenimiento) en el front de Angular de todas las aplicaciones: ficheros, reglas de pantalla, servicio y modelo de api/, validación con Signal Forms, listado, detalle en diálogo con modos new y edit, baja con confirmación, tests, y las plantillas y el ejemplo para generar uno nuevo"
---

# CRUD en el front

Un CRUD (también llamado **mantenimiento**) es la funcionalidad que lista una entidad y permite darla de alta, verla, modificarla y darla de baja. Todos los CRUD de todas las aplicaciones se hacen igual: mismos ficheros, mismas reglas de pantalla y mismo flujo. Los ejemplos son de `producto`.

Este tema se apoya en [la arquitectura del front](../arquitectura.md) (carpetas, `api/`, `mlt-recurso`, `mlt-tabla`, `mlt-mensajes`, rutas) y en [el contrato de la API](../../api.md); aquí solo se cuenta lo propio de un CRUD.

## Ficheros del tema

- [TEMA.md](TEMA.md): esta página; las reglas, la estructura, el flujo y los tests de un CRUD.
- [ADR.md](ADR.md): las decisiones del tema (ADR-01 a ADR-04) y las alternativas descartadas.
- [templates/](templates/): una plantilla por cada fichero propio de un CRUD, con huecos (`__Entidad__`...) que se sustituyen para generar uno nuevo.
- [examples/](examples/): el CRUD completo de `producto` ([examples/producto/](examples/producto/)), con cada fichero entero, sus `.html` y sus tres `.spec.ts`. Los ficheros, con la misma estructura que en la app (`src/app/`):
  - [util/formulario.ts](examples/producto/src/app/util/formulario.ts): `mensajesFormulario()`.
  - [api/producto/producto.model.ts](examples/producto/src/app/api/producto/producto.model.ts): el modelo `Producto`.
  - [api/producto/producto-api.ts](examples/producto/src/app/api/producto/producto-api.ts) y [producto-api.spec.ts](examples/producto/src/app/api/producto/producto-api.spec.ts): las consultas y operaciones de `ProductoController` y su test.
  - [shared/ui/dialogos/confirmacion/confirmacion.ts](examples/producto/src/app/shared/ui/dialogos/confirmacion/confirmacion.ts), [confirmacion.html](examples/producto/src/app/shared/ui/dialogos/confirmacion/confirmacion.html), [confirmacion.spec.ts](examples/producto/src/app/shared/ui/dialogos/confirmacion/confirmacion.spec.ts) y [confirmacion-service.ts](examples/producto/src/app/shared/ui/dialogos/confirmacion/confirmacion-service.ts): el diálogo de confirmación común.
  - [features/producto/paginas/producto.routes.ts](examples/producto/src/app/features/producto/paginas/producto.routes.ts): la ruta del listado.
  - [producto-listado.ts](examples/producto/src/app/features/producto/paginas/producto-listado/producto-listado.ts), [.html](examples/producto/src/app/features/producto/paginas/producto-listado/producto-listado.html) y [.spec.ts](examples/producto/src/app/features/producto/paginas/producto-listado/producto-listado.spec.ts): el listado.
  - [producto-detalle.ts](examples/producto/src/app/features/producto/dialogos/producto-detalle/producto-detalle.ts), [.html](examples/producto/src/app/features/producto/dialogos/producto-detalle/producto-detalle.html), [.spec.ts](examples/producto/src/app/features/producto/dialogos/producto-detalle/producto-detalle.spec.ts) y [producto-detalle-service.ts](examples/producto/src/app/features/producto/dialogos/producto-detalle/producto-detalle-service.ts): el detalle en diálogo y su servicio.

## Estructura de ficheros

En el front un CRUD son siempre estos ficheros (ejemplo `producto`):

```
src/app/
├─ util/
│  └─ formulario.ts                       mensajesFormulario(): común a todos los CRUD (se crea una vez)
├─ api/producto/
│  ├─ producto-api.ts                     consultas y operaciones de ProductoController
│  ├─ producto-api.spec.ts
│  └─ producto.model.ts                   un solo modelo, Producto
├─ shared/ui/dialogos/confirmacion/       común a todos los CRUD (se crea una vez)
│  ├─ confirmacion.ts / .html / .spec.ts
│  └─ confirmacion-service.ts
└─ features/producto/
   ├─ paginas/
   │  ├─ producto.routes.ts               una sola ruta: '' → listado
   │  └─ producto-listado/
   │     └─ producto-listado.ts / .html / .spec.ts
   └─ dialogos/producto-detalle/
      ├─ producto-detalle.ts / .html / .spec.ts
      └─ producto-detalle-service.ts
```

`util/formulario.ts` y `shared/ui/dialogos/confirmacion/` se crean una sola vez para todos los CRUD de la aplicación (están enteros en el [ejemplo](examples/producto/)); el resto de ficheros son los de cada CRUD y salen de las [plantillas](templates/).

## Reglas de pantalla

Valen para todo CRUD:

- **Listado**: `mlt-pagina` con `mlt-titulo` y el botón «Nuevo <entidad>»; la tabla (`mlt-tabla pulsable`) dentro de un `mlt-recurso`, que muestra los `messages` de la consulta. El orden, el buscador y la paginación los fija la especificación de cada CRUD.
- **Detalle**: siempre un diálogo encima del listado, sin ruta propia, tanto para crear como al pulsar una fila (ADR-01 de [ADR.md](ADR.md)). Dos modos: `new` (sin `id`) y `edit` (con `id`).
  - Título: «Nuevo <entidad>» en new y «Editar <entidad>» en edit.
  - new: campos vacíos; botones «Cancelar» y «Guardar».
  - edit: vuelve a leer la entidad de la API al abrirse; botones «Cancelar», «Guardar» y «Dar de baja».
  - «Cancelar» cierra sin guardar. «Guardar» es uno solo: guarda (alta o modificación) y, si va bien, cierra y el listado se recarga, sin ningún mensaje.
  - Un `mlt-mensajes` abajo, junto a los botones, con las validaciones de Angular y de la API en el mismo formato. Si algo falla, el diálogo sigue abierto y lo escrito se conserva.
- **Dar de baja**: pide antes confirmación con el diálogo común de confirmación (encima del detalle). La confirmación es solo una pregunta, con «Cancelar» y «Aceptar», se cierra con cualquiera de los dos y no lleva `mlt-mensajes`. Si la baja va bien, se cierra el detalle y el listado se recarga; si falla, el mensaje sale en el `mlt-mensajes` del detalle.

Todas las pantallas, salvo las confirmaciones, enseñan sus mensajes solo en un `mlt-mensajes` ([mlt-mensajes](../arquitectura.md#mlt-mensajes)), nunca junto a cada campo.

## api/: servicio y modelo

Las operaciones de la API de un CRUD (verbos, rutas y qué va en `data`) están en [Operaciones de un CRUD](../../api.md#operaciones-de-un-crud); el servicio de `api/<entidad>/` las implementa una a una.

**Un solo modelo por entidad**, para leer y para guardar (ADR-03 de [ADR.md](ADR.md)): el `id` y los campos calculados (fecha de alta) son opcionales, y los que la API no devuelve nunca (una contraseña) también.

```typescript
// producto.model.ts
export interface Producto {
  id?: number;
  nombre: string;
  descripcion: string;
  fechaAlta?: string;
}
```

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
    return httpResource<ApiResponse<Producto>>(() => (id() === undefined ? undefined : apiUrl('Producto', id())));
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

## util/formulario.ts: mensajesFormulario()

Los formularios se hacen con Signal Forms (`@angular/forms/signals`, ADR-02 de [ADR.md](ADR.md)). `mensajesFormulario()` traduce los errores de un formulario a la lista de `ResultMessage` que va a la señal `mensajes`, igual que `mensajesError()` de `api/api.ts` hace con los de la API. Sin `label`: el `message` de cada validador ya nombra el campo («El nombre es obligatorio», ADR-04 de [ADR.md](ADR.md)).

```typescript
export function mensajesFormulario(formulario: FieldTree<unknown>): ResultMessage[] {
  return formulario().errorSummary().map((error) => ({
    severity: 'ERROR',
    field: String(error.fieldTree().keyInParent()),
    message: error.message ?? 'El valor no es válido',
  }));
}
```

Por eso **todo validador lleva su `message`**, con el nombre del campo dentro: uno sin `message` saldría como «El valor no es válido».

## shared/ui: mlt-campo-edicion y la confirmación

- `mlt-campo-edicion` implementa `FormValueControl<string>` de Signal Forms, para enlazarse con `[formField]` desde `features/` (así `features/` no usa Material): `<mlt-campo-edicion etiqueta="Nombre" [formField]="formulario.nombre" />`. No enseña errores junto al campo (`mlt-mensajes` es el único sitio).
- `shared/ui/dialogos/confirmacion/`: el componente `Confirmacion` (marco `mlt-dialogo`, el texto de la pregunta, «Cancelar» y «Aceptar» con `[mat-dialog-close]`, `role: 'alertdialog'`, sin `mlt-mensajes`) y `ConfirmacionService.open(config: ConfiguracionDialogo, texto: string): Promise<boolean>`: `true` solo con «Aceptar»; «Cancelar», ×, Escape o pulsar fuera dan `false`. Es genérico: sirve para cualquier acción que haya que confirmar, no solo para dar de baja.

## features/: rutas y listado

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
  <mlt-titulo tamanyo-xl titulo="Productos" icono="inventory_2" />
  <button boton (click)="abrir()">Nuevo producto</button>

  <mlt-recurso [recurso]="recursoListado">
    <mlt-tabla pulsable (filaPulsada)="abrir($event)">
      <mlt-columna campo="nombre" titulo="Nombre" destacada />
      <mlt-columna campo="descripcion" titulo="Descripción" />
    </mlt-tabla>
  </mlt-recurso>
</mlt-pagina>
```

## features/: el detalle

El servicio solo recibe el `id` y pone él el título según el modo, porque el título lo fija la regla de pantalla y no quien lo abre. Devuelve `true` si se ha guardado o dado de baja (el listado tiene que recargarse) y `false` si se ha cancelado o cerrado.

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
      maxWidth: '90vw',
    });
    return (await firstValueFrom(ref.afterClosed())) ?? false;
  }
}
```

El componente: el modelo del formulario es un `linkedSignal` de lo que devuelve la API (ADR-02), `guardar()` valida a mano y llama a `crear` o `modificar` según el modo, `darDeBaja()` pregunta antes y `cancelar()` cierra con `false`.

```typescript
// producto-detalle.ts
export class ProductoDetalle {
  private readonly datos = inject<DatosProductoDetalle>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject<MatDialogRef<ProductoDetalle, boolean>>(MatDialogRef);
  private readonly productoApi = inject(ProductoApi);
  private readonly confirmacion = inject(ConfirmacionService);

  readonly id = signal(this.datos.id);
  readonly modo: 'new' | 'edit' = this.datos.id === undefined ? 'new' : 'edit';

  // En modo edit se vuelve a leer de la API; en modo new no hace ninguna petición.
  readonly recurso = this.productoApi.getProducto(this.id);
  readonly producto = linkedSignal<Producto>(
    () => this.recurso.value()?.data ?? { nombre: '', descripcion: '' },
  );

  readonly formulario = form(this.producto, (p) => {
    required(p.nombre, { message: 'El nombre es obligatorio' });
    maxLength(p.nombre, 100, { message: 'El nombre no puede tener más de 100 caracteres' });
  });

  readonly mensajes = signal<ResultMessage[]>([]);

  guardar(): void {
    if (this.formulario().invalid()) {
      this.mensajes.set(mensajesFormulario(this.formulario));
      return;
    }
    const producto = this.producto();
    const peticion = this.modo === 'new'
      ? this.productoApi.crear(producto)
      : this.productoApi.modificar(this.id()!, producto);
    peticion.subscribe({
      next: () => this.dialogRef.close(true),
      error: (error: HttpErrorResponse) => this.mensajes.set(mensajesError(error)),
    });
  }

  async darDeBaja(): Promise<void> {
    const producto = this.producto();
    if (!(await this.confirmacion.open({ titulo: `¿Dar de baja ${producto.nombre}?` }, 'Esto no se puede deshacer.'))) {
      return;
    }
    this.productoApi.borrar(this.id()!).subscribe({
      next: () => this.dialogRef.close(true),
      error: (error: HttpErrorResponse) => this.mensajes.set(mensajesError(error)),
    });
  }

  cancelar(): void {
    this.dialogRef.close(false);
  }
}
```

La plantilla: `mlt-dialogo` con `datos.titulo`; en modo edit, el formulario dentro de un `mlt-recurso` con `recurso` (la carga y sus `messages`); en modo new, el formulario directamente (un `ng-template` evita repetirlo). Los campos calculados (fecha de alta) solo en edit, con `mlt-campo-lectura`. Cada campo editable es un `mlt-campo-edicion [formField]`. Abajo, `mlt-mensajes [mensajes]="mensajes()"` y los botones «Cancelar», «Guardar» y, solo en edit, «Dar de baja».

El flujo:

- **Guardar**: si la validación falla, rellena `mensajes` y no llama a la API. La validación se comprueba a mano (`formulario().invalid()`) y no con `submit()` de Signal Forms, porque los errores no se pintan en los campos sino en `mlt-mensajes`. Si va bien, cierra con `true`; si la API falla, muestra sus mensajes con `mensajesError()` y el diálogo sigue abierto con lo escrito.
- **Dar de baja**: abre la confirmación; con `false` no hace nada; con `true` borra y cierra con `true`; si la API falla, sus mensajes salen en el `mlt-mensajes` del detalle.
- **Cancelar**: cierra con `false`, en los dos modos.

El formulario de ejemplo solo tiene campos de texto. Cómo se enlazan los campos que no son texto (números, fechas, desplegables, casillas) no está cubierto todavía: `mlt-campo-edicion` es `FormValueControl<string>`.

## Tests

Cada CRUD lleva estos tres `.spec.ts`, cada uno con su plantilla:

- **`<entidad>-api.spec.ts`**, con `HttpTestingController`: cada método pide el verbo y la URL de la tabla de la API (`GET /api/Producto`, `GET /api/Producto/7`, `POST`, `PUT /api/Producto/7`, `DELETE /api/Producto/7`); `getProducto` sin `id` no hace ninguna petición.
- **`<entidad>-listado.spec.ts`**: «Nuevo» abre el detalle sin `id`; pulsar una fila lo abre con su `id`; si el detalle devuelve `true`, recarga el listado, y si devuelve `false`, no.
- **`<entidad>-detalle.spec.ts`**: título y botones de cada modo; en edit carga la entidad; con una validación que falla, rellena `mensajes` y no llama a la API; «Guardar» llama a `crear` en new y a `modificar` en edit y, si va bien, cierra con `true`; si la API falla, muestra sus mensajes y no cierra; «Dar de baja» no borra si la confirmación da `false`, y si da `true` borra y cierra con `true`; «Cancelar» cierra con `false`.

## Generar un CRUD nuevo con las plantillas

1. Si la aplicación aún no los tiene, copiar del [ejemplo](examples/producto/) `util/formulario.ts` y `shared/ui/dialogos/confirmacion/`, que se crean una sola vez.
2. Copiar cada fichero de [templates/](templates/) a su sitio en la aplicación, sustituyendo los huecos tanto en el contenido como en los nombres de fichero y de carpeta.
3. Rellenar los campos de la entidad donde la plantilla lo marca con `// CAMPOS:` (o `<!-- CAMPOS -->`): hay un campo de ejemplo que se repite por cada campo (columnas del listado, campos del modelo, campos del formulario y validadores).
4. Añadir la ruta del listado a las rutas de la aplicación.

Huecos de las plantillas:

| Hueco | Qué es | Ejemplo |
|-------|--------|---------|
| `__Entidad__` | Clase, en PascalCase y singular; también el recurso de la API | `LineaPedido` |
| `__entidad__` | Ficheros y carpetas, en kebab-case y singular | `linea-pedido` |
| `__entidadCamel__` | Variables, en camelCase y singular | `lineaPedido` |
| `__entidades__` | URL del navegador, en kebab-case y plural | `lineas-pedido` |
| `__Entidades__` | Título del listado | `Líneas de pedido` |
| `__nueva_entidad__` | Texto del botón y del título en new | `Nueva línea de pedido` |
| `__editar_entidad__` | Título en edit | `Editar línea de pedido` |

Al sustituir los huecos por los de `producto` sale el ejemplo, salvo los campos marcados con `CAMPOS`.
