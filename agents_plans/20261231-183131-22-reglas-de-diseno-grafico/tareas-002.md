---
description: Crea el tema diseno-grafico/ de la wiki con el script de capturas y las páginas de jerarquía, espaciado, tipografía, color y profundidad, con sus imágenes.
---

# Fase 2 · Fundamentos del diseño

Al acabar, la wiki dice cómo se consigue que una pantalla se vea ordenada, con valores concretos e imágenes de lo que está mal y lo que está bien. No cambia el código del banco.

Todas las rutas son de `agents_wiki/comun/front/diseno-grafico/`. Cada página lleva los apartados que fija el [diseño](diseno.md#tema-diseno-grafico) y los valores del [anexo](tareas/valores.md). Las normas para escribir están en [tareas.md](tareas.md#normas-para-todo-lo-que-se-escriba-en-la-wiki).

- [✅] Crear el script de capturas y los estilos de las imágenes
  `scripts/imagenes.scss` carga con `@use` lo de `estilos/examples/src`: `s03_base`, `s05_layouts`, `s06_global` y `boton.scss`. Añade clases `i-*` para dibujar sin Angular lo que en la app pone Material: tarjeta, tabla, campo con etiqueta, diálogo, menú lateral y etiqueta de estado, todas con tokens. Añade `i-comparacion`: dos paneles sobre el fondo de página, uno al lado del otro o uno encima del otro, con su rótulo «Mal» o «Bien» y un icono, para que no dependa solo del color.
  `scripts/capturar.sh [nombre]` compila ese SCSS en `assets/imagenes.css`, abre cada `assets/*.html` (o solo el pedido) con Chromium, espera a `document.fonts.ready` y captura el elemento `#captura` a doble resolución en el PNG del mismo nombre.
  Usa el `sass` y el `@playwright/test` ya instalados en el front de una aplicación, por defecto `banco/front` y otra con `FRONT=`. `sass` no es dependencia directa: está en `node_modules/.pnpm/sass@*/node_modules/sass/sass.js`. Si falta algo, lo dice y termina con error.
  Está hecho cuando un HTML de prueba con un botón genera su PNG con la letra Inter y los colores del sistema. Borra la prueba.

- [✅] Escribir jerarquia.md con sus imágenes
  Reglas:
  **Qué destaca.** Antes de dar estilo, ordena lo que hay en la pantalla: una cosa principal, unas pocas secundarias y el resto. Si lo principal no destaca, atenúa lo demás en vez de agrandarlo. Por ejemplo, las opciones inactivas de un menú van en `texto-secundario`, y el menú va sobre el fondo de la página, sin caja propia que compita con el contenido.
  **Peso y color antes que tamaño.** Tres colores (`texto`, `texto-secundario` y, solo en lo desactivado, `texto-deshabilitado`) y dos pesos (400 y 600). Subir de tamaño es lo último. Nunca un peso menor de 400: para atenuar, color.
  **Texto sobre color.** Ni gris ni blanco translúcido, que parecen desactivados: un tono 9 de la misma gama sobre el 5 (6,0:1 en azul). El 8 no llega a AA en texto normal.
  **Etiquetas de los datos.** Sobra si el dato se entiende solo (un correo, un IBAN, un importe) o si puede ir en la frase: «quedan 12 mesas» y no «Existencias: 12». Si hace falta, pequeña y en `texto-secundario`, con el dato en `texto`. Al revés solo en una ficha técnica, donde se busca por la etiqueta: «Fondo», «Alto». No vale para los campos de un formulario, que siempre llevan la suya.
  **Títulos.** El nivel `h1`-`h6` es para la estructura; el tamaño se elige aparte. Como el reset los iguala, el tamaño lo da el componente. Un título de sección suele ser un rótulo de 16px, no un cartel.
  **Iconos y líneas.** Un icono macizo pesa más que el texto de al lado: va en `icono`. Una línea que casi no se ve se engorda a 2px antes que oscurecerla.
  Imágenes `assets/` (mal y bien, con los mismos datos): `jerarquia-tabla` (existencias de la fábrica: todo igual, y con el nombre en 600, la referencia debajo en secundario y un solo botón primario), `jerarquia-tarjeta` (un sillón de la tienda: todo grande, y con peso y color) y `jerarquia-sobre-color` (cabecera de cuenta azul con el IBAN en gris y en azul-9).

- [✅] Escribir espaciado.md con sus imágenes
  Reglas:
  **Escala.** De 0 a 10, con saltos cada vez mayores para que se note el cambio. 4 y 8px, dentro de una pieza (icono y texto, título y subtítulo); 12 y 16px, entre piezas de un grupo y relleno de un botón o una celda; 24px, relleno de tarjetas, diálogos y páginas y separación entre grupos; 32 y 48px, entre secciones; de 64px en adelante, solo portadas. Si dudas entre dos valores, prueba los dos y quédate con el que se vea mejor.
  **Agrupar.** Siempre más espacio alrededor de un grupo que dentro, en vertical y en horizontal. Valores: 4px entre un dato y su etiqueta, 16px entre campos, 32px entre grupos de campos, 12px entre un título de sección y lo suyo, 8px entre botones. Si para distinguir dos grupos haría falta una línea, prueba antes a separarlos más.
  **Aire.** Se empieza con un escalón de más y se quita si sobra. Una pantalla densa se admite cuando el usuario compara muchos datos a la vez (un extracto, un panel de fabricación), y se decide a propósito: bajan las filas y el relleno, no el tamaño de la letra.
  **Anchos.** Cada bloque ocupa lo que necesita: la tabla de anchos del anexo. Se pone `max-width`, no un porcentaje, para que solo encoja cuando no cabe. Que la cabecera ocupe todo el ancho no obliga al contenido. Si un formulario estrecho deja mucho hueco, pon la explicación en una columna y los campos en otra, en vez de ensancharlo. El menú lateral mide 240px fijos y el contenido se lleva el resto.
  **Alineación.** Los bloques comparten el borde izquierdo. En una línea con dos tamaños de letra, `align-items: baseline`, no `center`.
  Imágenes: `espaciado-agrupar` (alta de beneficiario con las etiquetas a la misma distancia de los dos campos, y agrupada) y `espaciado-ancho` (ajustes de la cuenta estirados, y en dos columnas).

- [✅] Escribir tipografia.md con sus imágenes
  Reglas:
  **Letra.** Inter, pesos 400 y 600, desde Google Fonts en `index.html`. Es neutra, se lee bien en pequeño y tiene cifras de ancho fijo. Ninguna otra letra, salvo la monoespaciada de una traza de error.
  **Escala.** La tabla «Qué usa cada texto» del anexo. Los tamaños van en px por token, nunca en `em`: dentro de otro elemento darían un valor que no está en la escala.
  **Interlineado y longitud.** A letra más grande, menos interlineado: 1.5 hasta 16px, 1.4 en 18 y 20px, 1.2 desde 24px. Un párrafo no pasa de 640px, unos 75 caracteres por línea, aunque el bloque de al lado sea más ancho.
  **Alineación del texto.** A la izquierda. Centrado, solo un título o una frase de una o dos líneas, como en un estado vacío. Nunca justificado. Los importes y las cantidades, a la derecha, con `font-variant-numeric: tabular-nums` y siempre los mismos decimales, para que las unidades queden una debajo de otra. Un DNI, un IBAN o una fecha no se comparan como cantidades: a la izquierda.
  **Mayúsculas.** Se escribe como una frase normal, también en botones y títulos. El espacio entre letras solo se toca en cabeceras de tabla y rótulos de 12px (`letter-spacing-1`).
  **Enlaces.** Dentro de un párrafo, `principal-5` y subrayado. En un menú, una tabla o una tarjeta, donde casi todo se pulsa, basta el peso 600 o el hover.
  Imágenes: `tipografia-importes` (extracto con importes a la izquierda y decimales distintos, y alineado) y `tipografia-escala` (ficha de una mesa de la tienda con el tamaño y el peso de cada texto anotados al margen).

- [✅] Escribir color.md con sus imágenes
  Reglas:
  **Gamas.** La tabla del anexo y cómo se añade otra: primero el tono 5, que tiene que valer de fondo con texto blanco (4,5:1); después el 1, para texto, y el 9, para fondos teñidos; luego el 3 y el 7, y por último los demás, mirándolos juntos. En los extremos hay que subir la saturación para que no queden grises. En un amarillo, los oscuros giran un poco hacia el naranja para no volverse verdosos. No se calculan con `lighten`, `darken` ni `color-mix`.
  **Semánticos.** Las dos tablas del anexo. `error` es un estado y `peligroso` una acción, aunque hoy compartan gama.
  **Qué tono en cada sitio.** 9, fondo teñido (aviso, etiqueta, fila seleccionada); 8 y 7, borde o adorno sobre ese fondo; 6, detalle decorativo, nunca texto; 5, botón, enlace, icono con significado y franja; 4, hover; 3, pulsado; 2 y 1, texto sobre el 9.
  **Grises.** Azulados, para que casen con el azul principal. Ni gris puro ni negro.
  **Cantidad.** Casi todo es blanco y gris. El color principal va en la acción primaria, lo activo y lo seleccionado. Rojo, ámbar y verde, solo con su significado. Si hay más de un color llamativo en una pantalla, sobra alguno.
  **Contraste.** AA: 4,5:1 en texto; 3:1 en texto de 24px (o 18,66px en negrita), bordes de campo e iconos con significado. La tabla del anexo son las combinaciones comprobadas; cualquier otra se comprueba.
  **No solo el color.** Siempre hay además un signo, un icono o una palabra: «+120,00 €» y «−35,50 €», no solo verde y rojo. En un gráfico, tonos claros y oscuros de una gama se distinguen mejor que varios colores.
  Imágenes: `color-cantidad` (movimientos con cinco colores, y con uno), `color-gamas` (las seis gamas con su número y valor, y para qué es cada tono) y `color-signo` (ingresos y gastos solo con color, y con signo).

- [✅] Escribir profundidad.md con sus imágenes
  Reglas:
  **Luz.** Viene de arriba: la sombra cae hacia abajo y lo que está más cerca es más claro. La página es gris-9 y lo que está encima, blanco. Nada de relieves, brillos ni degradados.
  **Sombras.** Se elige por la altura del elemento, no por cómo queda. 1, botón primario; 2, tarjeta y tabla; 3, menú desplegable; 4, aviso flotante; 5, diálogo. Al pulsar un botón, pierde la sombra: parece que baja. Cuanto más arriba, más desplazada y difuminada. Un campo no lleva sombra.
  **Fondos.** Para separar zonas, primero un cambio de fondo entre `superficie` y `fondo`: el pie de un diálogo o una zona hundida dentro de una tarjeta van en `fondo`.
  **Menos bordes.** En este orden: más espacio, otro fondo, sombra y, al final, borde. Llevan borde los campos (`borde-campo`), los botones secundarios y la línea entre filas (`borde`). Una tarjeta lleva sombra y no borde: nunca las dos cosas.
  **Franja de color.** 4px (`width-3`): a la izquierda en la opción activa del menú y en los mensajes, y abajo en una pestaña activa. Una por bloque.
  **Esquinas.** 6px en todo (`border-radius-1`). Píldora (`border-radius-2`), solo en etiquetas de estado y en el círculo de un icono. Nunca se mezclan esquinas rectas y redondeadas.
  **Transiciones.** 150ms (`duration-1`) en color, fondo y borde al pasar el ratón o recibir el foco. No se anima el tamaño ni la posición.
  Imágenes: `profundidad-sombras` (los cinco niveles, con el elemento de cada uno), `profundidad-bordes` (elegir proveedor con todo rodeado de líneas, y con sombra, fondo y espacio) y `profundidad-franja` (menú con lo activo solo en azul, y con franja y fondo).

- [✅] Comprobar que todo funciona
  Lanza `scripts/capturar.sh` entero y mira cada PNG: letra Inter, sin texto cortado, rótulos legibles y, en las parejas, los mismos datos en «Mal» y en «Bien», con una diferencia que se vea de un vistazo. Compara los valores de las páginas con `estilos/examples/`: tienen que ser los mismos.
  Busca en `agents_wiki/` que no se nombra ningún libro ni los planes. Pasa `just build` y `just test-offline-fast`.

- [✅] Actualizar la wiki
  Crea `TEMA.md` con el índice de lo que hay hasta ahora y estos apartados:
  **Carácter**: sobrio. Fondo gris azulado muy claro, superficies blancas, un color de acento, letra neutra y esquinas de 6px. Los textos son claros y directos, tratan de tú, dicen qué ha pasado y qué hacer, sin exclamaciones ni bromas: es dinero de otros.
  **Solo valores del sistema**: si un valor no está en una escala, no se usa; si de verdad hace falta, se añade a la escala y vale para todos.
  **Qué cambia cada aplicación**: solo la gama de `principal`, que dice en su propia página.
  **Cómo se diseña una pantalla**: se empieza por la tarea (qué datos y qué acción hacen falta para una transferencia), no por el menú ni la cabecera; primero sin color, solo con espacio, peso y tamaño; se hace lo mínimo que sirva, se mira funcionando y se corrige; y no se dibuja nada que no funcione todavía, salvo que la especificación lo pida desactivado.
  Crea `ADR.md` con los dos de [Documentación](tareas.md#documentación). Añade el tema a `agents_wiki/index.md` y enlázalo desde `estilos/TEMA.md`.
