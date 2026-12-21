---
description: Arquitectura común de un CRUD (mantenimiento) en Angular - listado, detalle en diálogo con modos new y edit, Signal Forms, confirmación de baja y verbos de la API - y las páginas, plantillas y ejemplos de la wiki que la documentan.
sources:
  - resource: /agents_wiki/comun/front/arquitectura.md
  - resource: /agents_wiki/comun/api.md
  - resource: /agents_wiki/comun/ADR.md
---

# Arquitectura de un CRUD en Angular

Fijar cómo se hace un CRUD (también llamado **mantenimiento**) en el front de Angular de todas las
aplicaciones y dejarlo en la wiki, en el tema nuevo `agents_wiki/comun/front/crud/`, con sus reglas,
sus decisiones, plantillas y un ejemplo completo.

## Intención

Todas las aplicaciones del proyecto (tienda, fábrica, proveedores, banco, transporte) tienen muchos
mantenimientos: trabajadores, clientes, productos, bancos... Hoy la wiki cuenta la arquitectura
general del front (carpetas, `api/` con `httpResource`, `mlt-recurso`, `mlt-tabla`, `mlt-mensajes`,
rutas), pero **no dice cómo se hace un CRUD**: qué ficheros tiene, cómo se pasa del listado al
detalle, cómo se valida, cómo se guarda y cómo se da de baja. Las reglas de pantalla de un CRUD solo
están en la especificación del banco (R-09, R-11 a R-15 de
`agents_plans/20261221-133310-0-banco-panel-trabajadores/spec.md`), y valen solo para él.

Sin esa página, cada agente (o cada alumno) hace cada mantenimiento a su manera, y el ejemplo de
rutas de `arquitectura.md` (una ruta `:id` con `producto-formulario`) empuja incluso en la dirección
contraria a lo que pide la especificación (el detalle es un diálogo sobre el listado).

Al acabar, cualquiera que tenga que hacer un CRUD en cualquier aplicación lee
`comun/front/crud/TEMA.md`, copia las plantillas, cambia los huecos y obtiene un mantenimiento que se
comporta igual que todos los demás. **Este plan solo cambia la wiki**: no se escribe código de
ninguna aplicación (todavía no hay código Angular en el repositorio).

## Contexto

- **No hay código Angular** en el repositorio (no hay ningún `angular.json`). Las plantillas y
  ejemplos describen cómo será el código; la wiki se apoya en ellas, no en código existente.
- `agents_wiki/comun/front/arquitectura.md` ya fija: carpetas (`util/`, `api/`, `core/`,
  `shared/ui/`, `shared/common/`, `features/<funcionalidad>/{paginas,dialogos,componentes}`), que en
  las plantillas de `features/` solo hay `mlt-*` más `mat-icon` y `mat-progress-bar`, que las
  consultas de `api/` devuelven `httpResource<ApiResponse<T>>`, `mensajesError()` en `api/api.ts`,
  la señal `mensajes` y `mlt-mensajes` como único sitio de los mensajes (nunca junto a cada campo),
  y que cada diálogo de `features/<f>/dialogos/` va con su `-service.ts`.
  - **Choca con este plan** su ejemplo de rutas (`:id` → `producto-formulario`) y su ejemplo de
    `guardar()` con `this.formulario.value` (Reactive Forms).
- `agents_wiki/comun/api.md` fija las rutas (`/api/<Clase>` en singular y PascalCase), el envoltorio
  `{ data, messages }` y los estados de error, pero **no los verbos HTTP**.
- Diálogos, según <https://logongas.es/doku.php?id=clase:daw:diw:angular-dialogos>: el componente
  usa el marco `mlt-dialogo` y lee sus datos con `inject(MAT_DIALOG_DATA)`; su servicio es la única
  forma de abrirlo, con `open()`, cuyo primer argumento suele ser un `ConfiguracionDialogo` (título,
  ancho); un diálogo de confirmación devuelve `Promise<boolean>` (`true` solo al aceptar), con
  `role: 'alertdialog'`; `maxWidth` siempre en `vw`.
- Reglas de pantalla de un CRUD en el spec del banco (que este plan generaliza):
  - R-09: todas las pantallas, salvo las confirmaciones, enseñan sus mensajes en un solo
    `mlt-mensajes`, abajo junto a los botones; validaciones de Angular y de la API en el mismo
    formato; si una validación falla, lo escrito se conserva.
  - R-11: el detalle es siempre un diálogo encima del listado, que sigue detrás, al crear y al pulsar
    una fila; modos «new» y «edit»; tras dar de baja también se cierra y se ve el listado al día.
  - R-12: modo new, título «Nuevo <entidad>», campos vacíos, botones «Cancelar» y «Guardar»; modo
    edit, «Editar <entidad>», con «Cancelar», «Guardar» y «Dar de baja».
  - R-13: «Cancelar» cierra sin guardar, en los dos modos.
  - R-14: un solo «Guardar» que en los dos modos guarda y, si va bien, cierra y se ve el listado al
    día, sin ningún mensaje.
  - R-15: antes de dar de baja sale una confirmación encima, solo una pregunta con «Cancelar» y
    «Aceptar», que se cierra con cualquiera de los dos y no lleva `mlt-mensajes`; si la acción
    falla, el mensaje sale en el `mlt-mensajes` de la pantalla desde la que se pidió.
  - En el spec, el detalle en modo edit **vuelve a leer** la entidad de la API al cargar.
- **Signal Forms** (`@angular/forms/signals`), comprobado en `@angular/forms` 22.3.4 (la última
  versión): ya es API pública estable (`@publicApi 22.0`), no experimental.
  - `form(modelo: WritableSignal<T>, schema)` devuelve un `FieldTree<T>`; en el schema,
    `required`, `email`, `minLength`, `maxLength`, `pattern` y `validate`, cada uno con
    `{ message: '...' }`.
  - En la plantilla se enlaza con la directiva `[formField]` (`FormField`); un componente propio se
    puede enlazar si implementa `FormValueControl<T>`.
  - El estado de un campo (`formulario.nombre()`) tiene `value`, `valid`, `invalid`, `errors`,
    `errorSummary` (los errores del campo y de sus hijos, `ValidationError.WithFieldTree[]`) y
    `keyInParent` (el nombre del campo). Cada error trae `message` y `fieldTree`.
  - Existe `submit(form, accion)`, pero aquí no se usa (ver Decisiones).

## Cuerpo

### Qué es un CRUD

Un CRUD (o **mantenimiento**) es la funcionalidad que lista una entidad y permite darla de alta,
verla, modificarla y darla de baja. En el front son siempre estos ficheros (ejemplo `producto`):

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

### Reglas de pantalla (para todos los CRUD)

Las de R-09 y R-11 a R-15 del Contexto, dichas para cualquier entidad:

- **Listado**: `mlt-pagina` con `mlt-titulo` y el botón «Nuevo <entidad>»; la tabla (`mlt-tabla
  pulsable`) dentro de un `mlt-recurso`, que muestra los `messages` de la consulta. El orden, el
  buscador y la paginación los fija la especificación de cada CRUD.
- **Detalle**: siempre un diálogo encima del listado, sin ruta propia, tanto para crear como al
  pulsar una fila. Dos modos: `new` (sin `id`) y `edit` (con `id`).
  - Título: «Nuevo <entidad>» en new y «Editar <entidad>» en edit.
  - new: campos vacíos; botones «Cancelar» y «Guardar».
  - edit: vuelve a leer la entidad de la API al abrirse; botones «Cancelar», «Guardar» y «Dar de
    baja».
  - «Cancelar» cierra sin guardar. «Guardar» es uno solo: guarda (alta o modificación) y, si va
    bien, cierra y el listado se recarga, sin ningún mensaje.
  - Un `mlt-mensajes` abajo, junto a los botones, con las validaciones de Angular y de la API en el
    mismo formato. Si algo falla, el diálogo sigue abierto y lo escrito se conserva.
- **Dar de baja**: pide antes confirmación con el diálogo común de confirmación (encima del
  detalle). La confirmación es solo una pregunta, con «Cancelar» y «Aceptar», se cierra con
  cualquiera de los dos y no lleva `mlt-mensajes`. Si la baja va bien, se cierra el detalle y el
  listado se recarga; si falla, el mensaje sale en el `mlt-mensajes` del detalle.

### API: verbos y respuestas de un CRUD

Para `comun/api.md` (sección nueva). Todas con el envoltorio `{ data, messages }`:

| Operación | Verbo y ruta | `data` |
|-----------|--------------|--------|
| Listar | `GET /api/Producto` | La lista |
| Leer uno | `GET /api/Producto/7` | La entidad |
| Crear | `POST /api/Producto` (cuerpo: la entidad sin `id`) | La entidad creada, con su `id` y sus campos calculados |
| Modificar | `PUT /api/Producto/7` (cuerpo: la entidad) | La entidad modificada |
| Borrar | `DELETE /api/Producto/7` | `null` (no se usa `204`, ADR-05 de `comun/ADR.md`) |

### api/: servicio y modelo

Un solo modelo por entidad, para leer y para guardar: el `id` y los campos calculados (fecha de alta)
son opcionales, y los que la API no devuelve nunca (una contraseña) también.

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

### util/formulario.ts: mensajesFormulario()

Traduce los errores de un formulario de Signal Forms a la lista de `ResultMessage` que va a la señal
`mensajes`, igual que `mensajesError()` de `api/api.ts` hace con los de la API. Sin `label`: el
`message` de cada validador ya nombra el campo («El nombre es obligatorio»).

```typescript
export function mensajesFormulario(formulario: FieldTree<unknown>): ResultMessage[] {
  return formulario().errorSummary().map((error) => ({
    severity: 'ERROR',
    field: String(error.fieldTree().keyInParent()),
    message: error.message ?? 'El valor no es válido',
  }));
}
```

Por eso **todo validador lleva su `message`**, con el nombre del campo dentro.

### shared/ui: mlt-campo-edicion y la confirmación

- `mlt-campo-edicion` implementa `FormValueControl<string>` de Signal Forms, para enlazarse con
  `[formField]` desde `features/`: `<mlt-campo-edicion etiqueta="Nombre" [formField]="formulario.nombre" />`.
  No enseña errores junto al campo (`mlt-mensajes` es el único sitio).
- `shared/ui/dialogos/confirmacion/`: el componente `Confirmacion` (marco `mlt-dialogo`, el texto de
  la pregunta, «Cancelar» y «Aceptar» con `[mat-dialog-close]`, `role: 'alertdialog'`, sin
  `mlt-mensajes`) y `ConfirmacionService.open(config: ConfiguracionDialogo, texto: string):
  Promise<boolean>`: `true` solo con «Aceptar»; «Cancelar», ×, Escape o pulsar fuera dan `false`.
  Es genérico: sirve para cualquier acción que haya que confirmar, no solo para dar de baja.

### features/: rutas y listado

```typescript
// producto.routes.ts — el detalle no tiene ruta: es un diálogo
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./producto-listado/producto-listado').then((m) => m.ProductoListado),
  },
];
```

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

### features/: el detalle

El servicio solo recibe el `id` y pone él el título según el modo, porque el título lo fija la regla
de pantalla y no quien lo abre. Devuelve `true` si se ha guardado o dado de baja (el listado tiene
que recargarse) y `false` si se ha cancelado o cerrado.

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

La plantilla: `mlt-dialogo` con `datos.titulo`; en modo edit, el formulario dentro de un
`mlt-recurso` con `recurso` (la carga y sus `messages`); en modo new, el formulario directamente (un
`ng-template` evita repetirlo). Los campos calculados (fecha de alta) solo en edit, con
`mlt-campo-lectura`. Cada campo editable es un `mlt-campo-edicion [formField]`. Abajo,
`mlt-mensajes [mensajes]="mensajes()"` y los botones «Cancelar», «Guardar» y, solo en edit, «Dar de
baja».

- La validación se comprueba a mano al pulsar «Guardar» (`formulario().invalid()`) y no con
  `submit()` de Signal Forms, porque los errores no se pintan en los campos sino en `mlt-mensajes`.
- Si la validación falla, no se llama a la API.

### Tests de un CRUD

Cada CRUD lleva estos tres `.spec.ts`, cada uno con su plantilla:

- **`<entidad>-api.spec.ts`**, con `HttpTestingController`: cada método pide el verbo y la URL de la
  tabla de la API (`GET /api/Producto`, `GET /api/Producto/7`, `POST`, `PUT /api/Producto/7`,
  `DELETE /api/Producto/7`); `getProducto` sin `id` no hace ninguna petición.
- **`<entidad>-listado.spec.ts`**: «Nuevo» abre el detalle sin `id`; pulsar una fila lo abre con su
  `id`; si el detalle devuelve `true`, recarga el listado, y si devuelve `false`, no.
- **`<entidad>-detalle.spec.ts`**: título y botones de cada modo; en edit carga la entidad; con una
  validación que falla, rellena `mensajes` y no llama a la API; «Guardar» llama a `crear` en new y a
  `modificar` en edit y, si va bien, cierra con `true`; si la API falla, muestra sus mensajes y no
  cierra; «Dar de baja» no borra si la confirmación da `false`, y si da `true` borra y cierra con
  `true`; «Cancelar» cierra con `false`.

### Huecos de las plantillas

Las plantillas de `templates/` usan estos huecos, para generar un CRUD nuevo con solo sustituirlos:

| Hueco | Qué es | Ejemplo |
|-------|--------|---------|
| `__Entidad__` | Clase, en PascalCase y singular; también el recurso de la API | `LineaPedido` |
| `__entidad__` | Ficheros y carpetas, en kebab-case y singular | `linea-pedido` |
| `__entidadCamel__` | Variables, en camelCase y singular | `lineaPedido` |
| `__entidades__` | URL del navegador, en kebab-case y plural | `lineas-pedido` |
| `__Entidades__` | Título del listado | `Líneas de pedido` |
| `__nueva_entidad__` | Texto del botón y del título en new | `Nueva línea de pedido` |
| `__editar_entidad__` | Título en edit | `Editar línea de pedido` |

Los campos de cada entidad (columnas, campos del formulario y validadores) se marcan en la plantilla
con un comentario `// CAMPOS:` (o `<!-- CAMPOS -->`) y un campo de ejemplo que se repite por cada
campo.

### Tareas

- [✅] **Crear `agents_wiki/comun/front/crud/TEMA.md`**, siguiendo el skill `k-wiki` (frontmatter con
  `description`, índice de los ficheros del tema al principio). Contenido: qué es un CRUD («también
  llamado mantenimiento»); la estructura de ficheros; las reglas de pantalla; el servicio y el modelo
  de `api/`; `mensajesFormulario()`; `mlt-campo-edicion` con `[formField]` y la confirmación; rutas y
  listado; el detalle y su flujo (guardar, dar de baja, cancelar); los tests; los huecos de las
  plantillas y cómo se genera un CRUD nuevo con ellas. Todo como en el «Cuerpo» de este plan,
  enlazando a `../arquitectura.md` y a `../../api.md` en vez de repetir lo que ya dicen, y citando
  los ADR de `ADR.md` del tema donde se aplican. Hecho: existe, su frontmatter es YAML válido y su
  índice nombra `ADR.md`, `templates/` y `examples/`.
- [✅] **Crear `agents_wiki/comun/front/crud/ADR.md`** con los cuatro ADR del apartado
  «Documentación» de este plan, con su texto. Hecho: existe con `ADR-01` a `ADR-04` en el formato
  de `k-wiki`.
- [✅] **Crear el ejemplo completo `agents_wiki/comun/front/crud/examples/producto/`**, con la misma
  estructura de carpetas que en la app (`util/formulario.ts`, `api/producto/…`,
  `shared/ui/dialogos/confirmacion/…`, `features/producto/…`), cada fichero completo, con sus
  imports (Angular 22, componentes standalone, `@angular/forms/signals`), incluidos los `.html` y los
  tres `.spec.ts`, a partir del código del «Cuerpo» de este plan. Producto con `nombre` (requerido,
  máximo 100), `descripcion` (máximo 500) y `fechaAlta` (calculado). Hecho: están todos los ficheros
  de la estructura del «Cuerpo» y el TEMA.md los enlaza.
- [✅] **Crear las plantillas `agents_wiki/comun/front/crud/templates/`**, una por fichero propio de
  cada CRUD (los de `api/<entidad>/` y `features/<entidad>/`, no `util/formulario.ts` ni
  `confirmacion/`, que se crean una sola vez y están en el ejemplo), con los huecos de la tabla
  «Huecos de las plantillas» en los nombres de fichero y de carpeta y en el contenido. Hecho: al
  sustituir los huecos por los de `producto` sale el ejemplo salvo los campos marcados con
  `CAMPOS`.
- [✅] **Actualizar `agents_wiki/comun/front/arquitectura.md`**:
  - El ejemplo de rutas: solo la ruta `''` del listado; el detalle de un CRUD es un diálogo, citando
    ADR-01 de `crud/ADR.md` y enlazando a `crud/TEMA.md`.
  - El ejemplo de `guardar()` de «mlt-mensajes»: con Signal Forms (`formulario().invalid()`,
    `mensajesFormulario()`, `this.producto()`), coherente con el tema.
  - En «util/», `formulario.ts` con `mensajesFormulario()`.
  - En la tabla de `shared/ui/`: `mlt-campo-edicion` se enlaza con `[formField]` (implementa
    `FormValueControl`); fila nueva para el diálogo de confirmación (`shared/ui/dialogos/confirmacion/`,
    `ConfirmacionService`).
  - En «features/», una línea: un CRUD sigue `crud/TEMA.md`.
  - Ajustar su `description` si cambia, y la del `index.md` de la raíz a la vez.
  Hecho: no queda ningún `producto-formulario`, ruta `:id` de detalle ni `this.formulario.value` en
  la página.
- [✅] **Actualizar `agents_wiki/comun/api.md`** con una sección «Operaciones de un CRUD» con la tabla
  de verbos y respuestas del «Cuerpo», enlazando a `front/crud/TEMA.md`. Hecho: la tabla está y
  `crud/TEMA.md` enlaza a esa sección.
- [✅] **Actualizar `agents_wiki/index.md`** de la raíz: en «Común a todas las aplicaciones», una
  línea `- [CRUD del front](comun/front/crud/TEMA.md) — <description del TEMA.md>`, solo el
  `TEMA.md`; y las `description` de `arquitectura.md` y `api.md` si han cambiado. Hecho: las frases
  del índice son las mismas que las de los frontmatter.
- [✅] **Repasar la wiki**: `grep -r --include=*.md "^description:" agents_wiki/` para ver que todos
  los frontmatter son YAML válido; que todos los enlaces nuevos apuntan a ficheros que existen; que
  ninguna página nombra este plan ni la carpeta `agents_plans/`; y que `wiki.md` no necesita cambio
  (el tema está en `comun/`, no en la estructura de cada aplicación). Hecho: sin enlaces rotos ni
  frontmatter inválidos.

## Decisiones

- El plan es un proyecto nuevo, no hijo del spec del banco: la arquitectura vale para todas las
  aplicaciones.
- Va en un **tema** `comun/front/crud/` con `TEMA.md`, `ADR.md`, `templates/` y `examples/`: un
  ejemplo y unas plantillas ayudan más que una descripción a repetir un CRUD igual.
- Las reglas de pantalla de R-09 y R-11 a R-15 del spec del banco pasan a ser **la norma de todo
  CRUD**.
- La estructura la propuso el agente y la confirmó el usuario.
- Formularios con **Signal Forms** (estable desde Angular 22). **Candidata a ADR** →
  `comun/front/crud/ADR.md`.
- Validaciones con los validadores de Signal Forms y una función común en `util/`,
  **`mensajesFormulario()` en `util/formulario.ts`**, que los traduce a `ResultMessage`.
- **Sin `label`** en los mensajes de validación del cliente: el `message` del validador ya nombra el
  campo. **Candidata a ADR** → `comun/front/crud/ADR.md`.
- `mlt-campo-edicion` se enlaza con `[formField]` (implementa `FormValueControl`), para mantener la
  regla de no usar Material en `features/`.
- El diálogo se llama **`<entidad>-detalle`**, como en la especificación.
- El detalle es un **diálogo sin ruta propia**. **Candidata a ADR** → `comun/front/crud/ADR.md`.
- **Un solo modelo** por entidad (`Producto`), para leer y guardar. **Candidata a ADR** →
  `comun/front/crud/ADR.md`.
- **`open(id?)`** en el servicio del detalle, que pone él el título según el modo y devuelve
  `Promise<boolean>`.
- Confirmación genérica en **`shared/ui/dialogos/confirmacion/`**, con
  `ConfirmacionService.open(config, texto): Promise<boolean>`.
- La API del CRUD usa **GET, POST, PUT y DELETE**; POST y PUT devuelven en `data` la entidad
  guardada y DELETE, `null`. Se documenta en `comun/api.md`. No es un ADR: es la forma habitual de
  REST.
- **Tests**: de la API, del listado y del detalle, con plantilla.

## Documentación

Todo el plan es actualizar la wiki; lo que cambia en cada página:

- `comun/front/crud/TEMA.md` (nuevo): reglas, estructura, flujo y tests de un CRUD.
- `comun/front/crud/ADR.md` (nuevo): los cuatro ADR de abajo.
- `comun/front/crud/examples/producto/` (nuevo): el CRUD completo de producto.
- `comun/front/crud/templates/` (nuevo): las plantillas con huecos.
- `comun/front/arquitectura.md`: ejemplo de rutas sin `:id`, ejemplo de `guardar()` con Signal
  Forms, `util/formulario.ts`, `mlt-campo-edicion` con `[formField]`, la confirmación en
  `shared/ui/` y enlace al tema.
- `comun/api.md`: sección «Operaciones de un CRUD» con los verbos y respuestas.
- `index.md` de la raíz: enlace al `TEMA.md` y, si cambian, las `description`.

ADR propuestos para `comun/front/crud/ADR.md`:

```markdown
## ADR-01 · El detalle de un CRUD es un diálogo sobre el listado, sin ruta propia

**Contexto:** un CRUD necesita una pantalla para dar de alta, ver, modificar y dar de baja cada
registro, y hay que decidir si es una página con su ruta o algo que se abre desde el listado.
**Decisión:** el detalle es un diálogo (`features/<entidad>/dialogos/<entidad>-detalle/`) que se abre
encima del listado, con dos modos: `new` (sin `id`) y `edit` (con `id`). Sirve a la vez para ver y
para modificar, con un solo botón «Guardar». El listado es la única ruta de la funcionalidad.
**Alternativas descartadas:** una ruta `:id` con una página de formulario: se pierde el listado de
detrás y hay que volver a él y recargarlo a mano. Un detalle de solo lectura con una pantalla de
edición aparte: una pantalla de más para lo mismo.
**Consecuencias:** las URL de la aplicación no llevan a un registro concreto. El servicio del
detalle devuelve `true` cuando el listado tiene que recargarse (se ha guardado o dado de baja).

## ADR-02 · Los formularios se hacen con Signal Forms

**Contexto:** el detalle de un CRUD necesita un formulario con validaciones, y el resto del front ya
trabaja con señales (`httpResource`, `linkedSignal`).
**Decisión:** los formularios se hacen con Signal Forms (`@angular/forms/signals`): el modelo es una
señal, `form()` le pone los validadores, cada uno con su `message`, y los campos se enlazan con
`[formField]`, también `mlt-campo-edicion`, que implementa `FormValueControl`.
**Alternativas descartadas:** Reactive Forms: es otro modelo (observables) aparte de las señales
del resto del front y obliga a copiar los datos de la API al `FormGroup`. Template-driven
(`ngModel`): peor tipado y más difícil de probar.
**Consecuencias:** hace falta Angular 22 o posterior, donde Signal Forms es estable. El modelo del
formulario es un `linkedSignal` de lo que devuelve la API.

## ADR-03 · Una entidad tiene un solo modelo en el front, para leer y para guardar

**Contexto:** lo que devuelve la API de una entidad y lo que se le manda al guardarla no son iguales:
el `id` y los campos calculados solo vienen de la API, y algunos campos (una contraseña) solo se
mandan.
**Decisión:** un solo `interface <Entidad>` en `api/<entidad>/<entidad>.model.ts`, con opcionales
el `id`, los campos calculados y los que la API no devuelve. Es también el modelo del formulario.
**Alternativas descartadas:** dos modelos, `<Entidad>` y `<Entidad>Guardar`: el doble de tipos que
mantener y copiar de uno a otro para un CRUD que casi no los distingue.
**Consecuencias:** el back ignora en el cuerpo de `POST` y `PUT` el `id` y los campos calculados.

## ADR-04 · Los mensajes de validación del cliente no llevan label

**Contexto:** las validaciones que comprueba Angular se enseñan en `mlt-mensajes` como
`ResultMessage`, que admite un `label` que se pinta delante del texto.
**Decisión:** `mensajesFormulario()` de `util/formulario.ts` solo rellena `severity`, `field` y
`message`. El `message` de cada validador ya nombra el campo («El nombre es obligatorio»).
**Alternativas descartadas:** una constante de etiquetas por entidad: otro sitio más que mantener.
Las etiquetas en los `metadata()` de Signal Forms: más código y más difícil de leer.
**Consecuencias:** todo validador lleva su `message` con el nombre del campo dentro; uno sin
`message` saldría como «El valor no es válido».
```

## Dudas pendientes

- Los campos que no son texto (números, fechas, desplegables, casillas): el ejemplo solo tiene
  campos de texto, y `mlt-campo-edicion` es `FormValueControl<string>`. Cómo se enlazan los demás
  queda para otro plan.
- Si al aplicar el plan se comprueba que el ejemplo compila y sus tests pasan, en un proyecto Angular
  22 temporal fuera del repositorio. No se ha decidido; no es una tarea del plan.

## Descartado

- Un plan hijo del spec del banco: la arquitectura es de todas las aplicaciones.
- Una página suelta `comun/front/crud.md`, una sección en `arquitectura.md` o ponerlo solo en el
  banco: no caben las plantillas ni el ejemplo, o no valdría para las demás aplicaciones.
- Reactive Forms y template-driven: se prefirió Signal Forms (ADR-02).
- Un `validar()` escrito a mano en cada diálogo: se prefirieron los validadores y una función común.
- Una constante de etiquetas o `metadata()` para el `label`: se prefirió no llevar `label` (ADR-04).
- `mlt-campo-edicion` con `value` y `valueChange` a mano: más código en cada CRUD.
- Llamar `<entidad>-formulario` al diálogo: se prefirió `-detalle`, como en la especificación.
- Dos modelos `<Entidad>` y `<Entidad>Guardar`: se prefirió uno solo (ADR-03).
- `open(config, id?)` como cualquier diálogo: el título lo fija la regla de pantalla, así que lo pone
  el servicio.
- `data: null` también en POST y PUT: se prefirió devolver la entidad guardada.
- `submit()` de Signal Forms para guardar: está pensado para pintar los errores en los campos, y
  aquí van en `mlt-mensajes`.
- Tests solo del detalle o ninguno en el tema: se prefirieron los tres.

## Fuera de alcance

- Programar ningún CRUD ni ninguna pieza común en una aplicación: este plan solo cambia la wiki.
- El back de un CRUD (controller, caso de uso, repositorio): solo se documenta el contrato de la
  API.
- Buscador, filtros, orden y paginación del listado: los fija la especificación de cada CRUD.
- Campos que no son texto en el formulario (ver Dudas pendientes).
