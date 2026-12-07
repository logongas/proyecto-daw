---
description: "Qué pantallas tiene la aplicación, qué hay en cada una, a dónde lleva cada botón y sus wireframes"
---

# Pantallas

- [TEMA.md](TEMA.md): esta página; el mapa general, los menús y las convenciones.
- [acceso.md](acceso.md): portada, registro, entrada y datos propios de cliente y trabajador.
- [cuentas.md](cuentas.md): cuentas, movimientos, retenciones, PDF y cierre.
- [transferencias.md](transferencias.md): listado, creación y detalle de transferencias.
- [tarjetas.md](tarjetas.md): listado, petición, detalle y cancelación de tarjetas.
- [comercios.md](comercios.md): comercios y terminales de las empresas.
- [panel.md](panel.md): pantallas del trabajador sobre clientes, bancos y trabajadores.
- [assets/](assets/): wireframes de cada pantalla, con datos de ejemplo: un `.png` por pantalla y el `.html` del que sale.

Los wireframes enseñan qué hay en cada pantalla, no su diseño. Cada `assets/<pantalla>.png` se genera desde `assets/<pantalla>.html` ejecutando desde esta carpeta `python3 <apuntes-clase>/herramientas/wireframe.py --limpio assets/<pantalla>.html assets/<pantalla>.png`, donde `<apuntes-clase>` es el repositorio de los apuntes de clase. De allí solo se usa el script: la fuente de cada wireframe es su `.html` de la wiki.

## Mapa general

Desde la portada, el cliente entra en la banca online y el trabajador en el panel. Cada uno tiene un menú, el mismo en todas sus pantallas. «Salir» vuelve a la portada.

| Parte | Menú | Disposición en los wireframes |
|-------|------|-------------------------------|
| Páginas públicas (portada, registro, entrada) | «Acceso de trabajadores» → Entrar al panel | Cabecera con «Banco Mislata» y el botón a la derecha. En «Entrar al panel» no está, porque ya es su destino |
| Banca online | Cuentas, Transferencias, Tarjetas, Comercios (solo empresas), Mis datos, Salir | Menú arriba, con «Banco Mislata» y el nombre del cliente |
| Panel | Clientes, Bloqueados, Límites, Bancos, Trabajadores, Mis datos, Salir | Cabecera «Banco Mislata · Panel» con el nombre del trabajador y menú lateral |

## Convenciones

- Una pantalla que es el detalle de una sola fila se llama «Detalle de …», con «(creación)» o «(edición)» según el modo.
- Se baja siempre igual: listado → pinchar en una fila → detalle → listado de sus hijos → detalle…
- Las acciones sin vuelta atrás del cliente (cerrar una cuenta, cancelar una tarjeta, dar de baja un comercio) se confirman en una pantalla aparte.
- **Excepción**: en el panel, «Borrar el banco» y «Dar de baja al trabajador» se hacen al momento, sin pantalla de confirmación, y vuelven al listado.
- «Cancelar» y «Volver» llevan a la pantalla anterior.
- Lo cerrado, cancelado o dado de baja se sigue viendo, con su estado, pero sin campos ni botones.
- Cada página tiene una sección «Validaciones y mensajes» con lo que se comprueba al pulsar cada botón y el mensaje que se enseña si falla. El mensaje sale junto al campo o encima del botón, y no se cambia nada.
- El trabajador ve lo de un cliente en sus propias rutas bajo `/panel/clientes/{DNI o CIF}/…`, con el menú del panel: los mismos detalles que el cliente, solo de consulta y sin los botones ni los campos del cliente, salvo el filtro de movimientos y «Descargar PDF». Lo único que cambia el trabajador de un cliente se hace en los listados del panel, no en los detalles: el desbloqueo, en el de accesos bloqueados, y los límites pedidos, en el de límites por autorizar. La API key se crea en el detalle del cliente. Ver [panel.md](panel.md#lo-de-un-cliente).
