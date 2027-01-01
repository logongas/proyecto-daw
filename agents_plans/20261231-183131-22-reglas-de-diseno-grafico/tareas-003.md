---
description: Completa el tema diseno-grafico/ con las páginas de botones, formularios, tablas, diálogos, estados e iconos, con sus imágenes, y el repaso final de una pantalla.
---

# Fase 3 · Piezas de la pantalla

Al acabar, quien haga un botón, un formulario o una tabla abre una sola página y sabe cómo tiene que ser. No cambia el código del banco.

Todas las rutas son de `agents_wiki/comun/front/diseno-grafico/`. Cada página lleva los apartados que fija el [diseño](diseno.md#tema-diseno-grafico) y enlaza a las de fundamentos en vez de repetirlas. Las imágenes son HTML en `assets/`, capturadas con `scripts/capturar.sh`. Las normas para escribir están en [tareas.md](tareas.md#normas-para-todo-lo-que-se-escriba-en-la-wiki).

- [✅] Escribir botones.md con sus imágenes
  Reglas:
  **Importancia y función.** La importancia dice cuánto queremos que se pulse: primaria (fondo de color), secundaria (borde y texto) y terciaria (solo texto). La función dice qué clase de acción es: normal, alternativa (destaca una acción especial, muy de vez en cuando) y peligrosa (destruye algo). Se eligen por separado. Sin decir nada, un botón es primario y normal: todos los demás tienen que decirlo.
  **Cuál elegir.** Tabla con acciones reales: «Hacer transferencia» y «Pagar pedido», primaria normal; «Descargar extracto» y «Seguir comprando», secundaria normal; «Cancelar» y «Ver detalles», terciaria normal; «Vaciar carrito» y «Bloquear tarjeta» en su pantalla, terciaria peligrosa; las mismas en su confirmación, primaria peligrosa; «Pedido urgente», alternativa.
  **Una sola primaria** por pantalla o diálogo. Dos opciones igual de buenas son dos secundarias.
  **Acciones destructivas.** Que sea peligrosa no la hace importante: en la pantalla es terciaria y el rojo fuerte se guarda para la confirmación, donde sí es la acción principal.
  **Orden.** En diálogos y formularios, a la derecha: «Cancelar» y después la primaria; la destructiva, a la izquierda del todo. En un listado, «Nuevo...» va arriba a la derecha, en la línea del título. El orden en el HTML es el mismo que se ve, para el teclado.
  **Tamaños.** `m` por defecto; `s`, dentro de una tabla o una tarjeta; `l`, solo en portadas. El relleno crece más deprisa que la letra: 4/8, 8/16 y 12/32px con letra de 12, 14 y 16px. Así uno grande parece grande y no uno normal ampliado.
  **Estados.** Hover, tono 4 (y fondo de tono 9 en secundaria y terciaria); pulsado, tono 3 y sin sombra; foco con teclado, contorno de 2px separado 2px; desactivado, gris sin sombra. Ocupado: desactivado y con el texto en gerundio («Guardando…»), sin que cambie de sitio.
  El texto es un verbo que dice qué pasa: «Guardar», no «Ok».
  Imágenes: `botones-tabla` (las nueve combinaciones), `botones-estados`, `botones-tamanos` y `botones-jerarquia` (ficha de un artículo de la fábrica con tres botones de colores compitiendo, y con jerarquía).

- [✅] Escribir formularios.md con sus imágenes
  Reglas:
  **Campos.** `mat-form-field` con `appearance="outline"`, fondo `superficie`, borde `borde-campo` de 1px y esquinas de 6px. Con el foco, borde de 2px en `principal-5`. La etiqueta se ve siempre, también con el campo lleno; un `placeholder` no la sustituye. La ayuda va debajo, en 12px y `texto-secundario`. Ni sombras ni fondos grises en un campo que se puede escribir: el gris dice «no se puede».
  **Agrupar.** 16px entre campos y 32px entre grupos; cada grupo, con un título de 16px en 600 si hay más de uno. Una sola columna, salvo datos cortos que se leen juntos (fecha de inicio y de fin, código postal y municipio). El ancho da una pista del dato: un código postal no ocupa lo mismo que una dirección. Formulario entero, 560px como mucho.
  **Datos de solo lectura.** Sin caja ni borde: etiqueta de 12px en `texto-secundario` y dato de 16px debajo. Van juntos, antes de los campos, y nunca como un campo desactivado.
  **Opciones importantes.** Si la elección es lo principal de la pantalla (el tipo de cuenta, la forma de envío), cada opción es una tarjeta que se pulsa entera: nombre en 600, explicación y precio en secundario. La elegida lleva borde de 2px en `principal-5`, fondo `principal-9` y un icono de marca. Por dentro siguen siendo botones de radio, para el teclado. Para una elección menor, los de radio normales.
  Los mensajes de validación van todos en `mlt-mensajes`, no junto al campo: enlaza la arquitectura común del front.
  Imágenes: `formularios-transferencia` (nueva transferencia con campos de todo el ancho, sin grupos y dos botones iguales, y bien hecha) y `formularios-opciones` (forma de envío con radios sueltos, y con tarjetas).

- [✅] Escribir tablas.md con sus imágenes
  Reglas:
  **Aspecto.** Sobre `superficie`, con sombra 2 y sin borde. Cabecera discreta, de 12px en 600 y `texto-secundario`: lo que importa son los datos. Una línea de 1px en `borde` entre filas y ninguna entre columnas. Ni filas de dos colores ni rejilla. Filas de 52px; 40px si se decide que sea densa.
  **Columnas.** Una destaca, la que identifica la fila, en 600; las demás, en 400. Si dos datos se leen juntos y no hace falta ordenar por uno de ellos, van en una celda: el nombre arriba y el IBAN debajo, en 12px y secundario. Mejor cuatro columnas con orden que siete iguales. Cantidades a la derecha, con su cabecera también a la derecha. El estado, como etiqueta. Una celda sin dato lleva «—».
  **Filas que se pulsan.** Se pulsa la fila entera: cursor de mano, fondo `fondo` al pasar el ratón y contorno de 2px con el foco. Si además hay acciones por fila, son terciarias de tamaño `s` o un icono, a la derecha. Nunca un botón primario repetido en cada fila.
  Imagen: `tablas-cuentas` (cuentas con seis columnas iguales y dos botones de color por fila, y con cuatro columnas ordenadas).

- [✅] Escribir dialogos.md con sus imágenes
  Reglas:
  **Aspecto.** `superficie`, sombra 5, esquinas de 6px y 24px de relleno. El fondo se oscurece. Título de 20px en 600 a la izquierda y la × a la derecha, en la misma línea. El pie se separa con espacio, no con una línea.
  **Anchos.** 400px para una pregunta y 560px para un formulario, siempre con `maxWidth: '90vw'`. Si no cabe en 560px, es una página y no un diálogo.
  **Botones.** Enlaza `botones.md`: «Cancelar» terciaria y la primaria a la derecha del todo.
  **Confirmar un borrado.** El título es la pregunta con el nombre de lo que se borra («¿Borrar a Ana García?»), el texto dice qué se pierde y si se puede deshacer, y la acción es primaria peligrosa. Al abrirse, el foco no va a esa acción. No se confirma lo que se puede deshacer fácilmente.
  No se abre un diálogo encima de otro, salvo la confirmación.
  Imagen: `dialogos-anular` (la ficha de un pedido con «Anular pedido» discreto y su confirmación en rojo).

- [✅] Escribir estados.md con sus imágenes
  Reglas:
  **Vacío.** Es lo primero que ve quien estrena la aplicación, así que se diseña. En el sitio de la tabla y centrado: un icono dentro de un círculo, una frase con lo que falta, otra con para qué sirve y el botón primario para crear lo primero. Se esconden la cabecera de la tabla, los filtros y el otro botón «Nuevo...». Sin resultados en una búsqueda es otra cosa: se dejan los filtros, se dice qué se ha buscado y se ofrece «Quitar filtros», terciaria.
  **Cargando.** La barra de `mlt-cargando` arriba del bloque que espera, sin mover lo demás ni tapar la pantalla. Mientras se guarda, el botón pasa a ocupado.
  **Mensajes.** `mlt-mensajes`: fondo de tono 9 de su color, franja izquierda de 4px e icono en el tono 5, y texto en `texto`. Error, aviso e información llevan cada uno su icono, así que no dependen del color. Con varias severidades, el panel toma el color de la más grave y cada sección conserva su icono. Éxito usa `exito` solo si hay que confirmar algo que no se ve; si el resultado ya está en la pantalla, no hace falta mensaje.
  **Etiquetas de estado.** Píldora de 12px en 600, relleno de 4 y 8px, fondo de tono 9 y texto de tono 2 de la misma gama. Un fondo fuerte con letra blanca gritaría en cada fila. Tabla: «Enviado» y «Activa», éxito; «Pendiente», aviso; «Rechazado» y «Bloqueada», error; «En fabricación», información; «Cerrada», gris. La palabra va siempre.
  **Desactivado.** `texto-deshabilitado`, sin hover y con el cursor normal. No se usa opacidad, que en los iconos y sobre color da tonos fuera del sistema. Si se puede, se explica cerca por qué no está disponible.
  Imágenes: `estados-vacio` (órdenes de fabricación con la tabla vacía y sus filtros, y con el estado vacío) y `estados-etiquetas` (pedidos con etiquetas de colores fuertes, y pálidas).

- [✅] Escribir iconos-e-imagenes.md con sus imágenes
  Reglas:
  **Iconos.** Material Symbols Outlined, a 16px dentro de un texto pequeño, 20px en botones y mensajes y 24px en menús y títulos. No se amplían: están dibujados para esos tamaños y, más grandes, quedan toscos. Si hay que llenar un hueco mayor, el icono de 24px va dentro de un círculo de 48px con fondo de tono 9 y el icono en el tono 5. Junto a un texto, en `icono`, `aria-hidden` y a 8px. Un icono solo, sin texto, lleva `aria-label`, y solo vale si lo entiende cualquiera: cerrar, ver la contraseña.
  **Fotos de productos.** Todas con la misma proporción (4:3 en el catálogo) y `object-fit: cover`, sea como sea la original. Como muchas tienen el fondo blanco y se pierden en la tarjeta, llevan un contorno interior de 1px muy suave (`box-shadow: inset`, sobre la foto) y no un borde de color. Sin foto, un hueco del mismo tamaño en `fondo`, con un icono. Siempre `alt` con el nombre del producto.
  **Texto sobre una foto.** Una foto tiene zonas claras y oscuras, así que entre ella y el texto va un velo oscuro del tono gris-1 al 60 %, y el texto en `texto-inverso`. Solo en portadas: en el resto, el texto va debajo. Si hace falta el velo, su color se añade como token de un solo uso.
  Imágenes: `iconos-accesos` (accesos rápidos del banco con iconos ampliados, y en su círculo) e `imagenes-catalogo` (catálogo de la tienda con fotos de tamaños distintos, y recortadas). Las «fotos» se dibujan con SVG propio de muebles sencillos: no se usa ninguna imagen de otros.

- [✅] Comprobar que todo funciona
  Lanza `scripts/capturar.sh` entero y mira cada PNG como en la fase 2. Comprueba que el HTML de los botones usa las clases reales `c-boton--*`, que ninguna página contradice a otra (orden de botones, anchos y tonos) y que en `agents_wiki/` no se nombra ningún libro ni los planes. Pasa `just build` y `just test-offline-fast`.

- [✅] Actualizar la wiki
  En `TEMA.md`, completa el índice con las seis páginas y añade el **repaso final**: una lista de preguntas para antes de dar por hecha una pantalla, cada una con su enlace. Al menos: ¿se ve de un vistazo qué es lo principal?, ¿hay una sola primaria?, ¿hay más espacio entre grupos que dentro?, ¿algún bloque es más ancho de lo que necesita?, ¿las cantidades van a la derecha?, ¿sobra algún color o algún borde?, ¿se entiende sin color?, ¿todos los valores son tokens?, ¿qué se ve vacía, cargando y con error?, ¿se maneja con el teclado y se ve el foco?
  Enlaza el tema desde `comun/front/arquitectura.md` y `comun/front/crud/TEMA.md`. Comprueba que la `description` de `TEMA.md` es igual en `agents_wiki/index.md`.
