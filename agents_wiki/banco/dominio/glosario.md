---
description: Las palabras del negocio del banco que ya están hechas (trabajador, panel, sesión, dar de baja, baja propia, trabajador inicial) y qué significan
---

# Glosario del dominio

- **Baja propia**: intentar que un trabajador se dé de baja a sí mismo. No se permite: el panel responde «No puedes darte de baja a ti mismo» y no borra nada.
- **Dar de baja**: borrar un trabajador, después de confirmarlo. No hay baja lógica ni «dado de baja»: la fila desaparece y su email y su DNI se pueden volver a usar. No se puede deshacer.
- **Entrar**: abrir una sesión con el email y la contraseña de un trabajador. Salir la cierra y lleva a la portada.
- **Panel**: la zona privada del banco para sus trabajadores. Tiene una cabecera con el nombre del trabajador conectado, un menú lateral con todas las opciones del banco y, en el centro, la pantalla de la opción elegida o una bienvenida. Hoy solo funcionan las opciones «Trabajadores» y «Salir»; las demás (Clientes, Bloqueados, Límites, Bancos y Mis datos) se ven desactivadas. Se llega a él desde la portada con «Acceso de trabajadores».
- **Portada**: la primera pantalla del banco, pública. Enseña qué ofrece y lleva al panel con «Acceso de trabajadores». «Hazte cliente» y «Entrar», de la banca online, se ven pero están desactivados.
- **Sesión**: quién está conectado. Se crea al entrar, el panel la comprueba al abrirse (también al recargar la página) y se borra al salir. No se guarda en la base de datos y no caduca por tiempo, aunque el navegador la olvida al cerrarse.
- **Trabajador**: empleado de Banco Mislata que usa el panel. Ver [usuarios](usuarios.md).
- **Trabajador conectado**: el trabajador de la sesión. Su nombre sale arriba a la derecha en el panel, y es el único al que no se puede dar de baja desde su propia sesión.
- **Trabajador inicial**: el único trabajador con el que se instala el banco, para poder entrar la primera vez. Ver [usuarios](usuarios.md#el-trabajador-inicial).
