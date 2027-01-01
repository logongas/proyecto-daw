---
description: La gestión de los trabajadores en el panel, con el listado, el detalle en modo new y edit con sus campos y validaciones, y el borrado con confirmación y sus mensajes
---

# Trabajadores

Se llega con la opción «Trabajadores» del [panel](panel.md). Quién es un trabajador y qué puede hacer: [usuarios](../usuarios.md).

## Listado

- Título «Trabajadores», con un icono de tarjeta de identificación, y debajo el botón «Nuevo trabajador».
- Una tabla con **Nombre, Apellidos, DNI, Email y Fecha de alta**, ordenada por apellidos y, con los mismos apellidos, por nombre. No tiene buscador ni paginación.
- Pulsar una fila abre su detalle en modo edit; «Nuevo trabajador» lo abre en modo new.

## Detalle

Es un diálogo encima del listado, con una × arriba a la derecha que lo cierra como «Cancelar».

| | Modo new | Modo edit |
|---|----------|-----------|
| Título | Nuevo trabajador | Editar trabajador |
| Campos | Nombre, Apellidos, DNI, Email y Contraseña, vacíos | Los mismos con los datos del trabajador, menos la contraseña |
| Fecha de alta | No sale | Arriba, de solo lectura |
| Nota bajo la contraseña | No sale | «Déjala vacía para no cambiarla» |
| Botones | Cancelar, Guardar | Borrar (separado a la izquierda, en rojo), Cancelar, Guardar |

- **La contraseña sale siempre vacía**, también en modo edit: nunca se enseña la que hay. En modo edit, vacía conserva la anterior y, si se escribe, la sustituye.
- «Cancelar» cierra el diálogo sin guardar lo escrito. «Guardar» da de alta (new) o guarda los cambios (edit) y, si va bien, cierra el diálogo y el listado sale al día, sin ningún mensaje.

### Validaciones

Se comprueban al pulsar «Guardar», antes de pedir nada al servidor, y el servidor las vuelve a comprobar. Si fallan salen todas a la vez en el panel de mensajes del diálogo y lo escrito se conserva:

| Campo | Mensaje | Cuándo |
|-------|---------|--------|
| Nombre | Escribe el nombre | Vacío |
| Apellidos | Escribe los apellidos | Vacío |
| DNI | Escribe el DNI | Vacío |
| DNI | El DNI no es válido | No son 8 cifras y una letra mayúscula |
| Email | Escribe el email | Vacío |
| Email | El email no es válido | No tiene formato de email |
| Contraseña | Escribe la contraseña | Vacía, solo en modo new |
| Contraseña | La contraseña debe tener al menos 8 caracteres | Escrita con menos de 8 caracteres |

Solo el servidor comprueba lo que sigue, y sus mensajes salen en el mismo panel:

| Campo | Mensaje | Cuándo |
|-------|---------|--------|
| Nombre | El nombre no puede tener más de 100 caracteres | Más de 100 caracteres |
| Apellidos | Los apellidos no pueden tener más de 100 caracteres | Más de 100 caracteres |
| Email | El email no puede tener más de 100 caracteres | Más de 100 caracteres |
| Contraseña | La contraseña debe tener al menos 8 caracteres | Más de 100 caracteres (el servidor usa el mismo mensaje que para la corta) |
| DNI | El DNI no es válido | La letra no es la que corresponde a las 8 cifras |
| Email | Ya hay un trabajador con ese email | Otro trabajador ya lo tiene |
| DNI | Ya hay un trabajador con ese DNI | Otro trabajador ya lo tiene |

Si el DNI no es válido, el servidor no llega a comprobar si el email o el DNI están repetidos. Si los dos están repetidos, salen los dos mensajes a la vez.

Si mientras tanto otro trabajador lo ha borrado, al abrir, guardar o borrar su detalle sale «No existe el trabajador» seguido de su número interno.

## Borrar

El botón «Borrar» del detalle (modo edit) abre una confirmación encima del diálogo:

- Título «¿Borrar a Carmen Soler?» (con el nombre y los apellidos del trabajador).
- Texto «Se borrará el trabajador. Esto no se puede deshacer.»
- Botones «Cancelar» y «Aceptar», este en rojo. Con «Aceptar» se borra, se cierra el detalle y el listado sale al día.

Si es el trabajador conectado, la confirmación se cierra y en el panel de mensajes del detalle, que sigue abierto, sale «No puedes borrarte a ti mismo». No se borra nada.
