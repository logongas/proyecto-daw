---
description: "El color principal del banco (cian) y la disposición de sus pantallas: portada, entrada al panel, marco del panel, listado, detalle y confirmación"
---

# Diseño gráfico

El banco se ve como dicen el tema común [Diseño gráfico](../../comun/front/diseno-grafico/TEMA.md), y sus estilos se escriben como dice el tema [Estilos](../../comun/front/estilos/TEMA.md). Cómo están repartidos en `banco/front/src/styles/` lo cuenta la [arquitectura del front](arquitectura.md#diseño-gráfico). Aquí está solo lo propio del banco.

## Color principal

Cian: `principal` apunta a la gama `cian` y `principal-blanco` a `cian-blanco`, en `banco/front/src/styles/s01_utilities/_variables.scss`.

## Disposición de las pantallas

No hay versión móvil.

| Pantalla | Disposición |
|---|---|
| Portada (`features/portada/`) | Columna centrada de ancho `--mlt-sys-max-width-4`. «Banco Mislata» con el enlace «Acceso de trabajadores» a la derecha del título; debajo, el texto y los botones «Hazte cliente» (primario) y «Entrar» (secundario), de tamaño `l` y desactivados |
| Entrar al panel (`shared/common/login/`) | Tarjeta centrada de ancho `--mlt-sys-max-width-1`: título, los dos campos, los mensajes y, a la derecha, «Cancelar» y «Entrar» |
| Panel (`shared/common/main-layout/`) | Ocupa la altura de la ventana. Cabecera a todo el ancho, con el logotipo (el icono de un banco, blanco sobre cian), «Panel de Banco Mislata» y a la derecha el icono de usuario y el nombre del trabajador, y debajo el menú lateral fijo, siempre visible, los dos en blanco, y la zona central, sobre el color de fondo. La opción en la que se está va en cian, teñida y con una franja a la izquierda |
| Listado de trabajadores | El título con «Nuevo trabajador» a la derecha y debajo la tabla a todo el ancho, con el nombre como columna destacada |
| Detalle de un trabajador | Diálogo de ancho `--mlt-sys-max-width-2`, con los campos en una columna: la fecha de alta arriba y la nota bajo la contraseña, solo al editar. Abajo, los mensajes y los botones, con «Borrar» separado a la izquierda |
| Confirmación del borrado | Diálogo de ancho `--mlt-sys-max-width-1` |
