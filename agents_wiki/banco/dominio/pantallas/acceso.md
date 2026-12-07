---
description: "Portada, registro, entrada y datos propios de cliente y trabajador"
---

# Acceso y datos propios

El cliente se registra él solo y, al registrarse o entrar, llega a sus cuentas. Los trabajadores no se registran, y al entrar llegan al listado de clientes. La portada, el registro y la entrada del cliente llevan en la cabecera «Acceso de trabajadores» → Entrar al panel.

| Pantalla | Ruta | Contenido | Botones → destino |
|----------|------|-----------|-------------------|
| [Portada](assets/portada.png) | `/` | Qué ofrece el banco: cuentas sin comisiones, tarjetas y transferencias a otros bancos | «Hazte cliente» → Registrarse; «Entrar» → Entrar; «Acceso de trabajadores» → Entrar al panel |
| [Registrarse](assets/registrarse.png) | `/registro` | Campos: tipo (particular o empresa), nombre, DNI o CIF y contraseña | «Registrarse» → mis cuentas |
| [Entrar](assets/entrar.png) | `/entrar` | Campos: DNI o CIF y contraseña | «Entrar» → mis cuentas |
| [Entrar al panel](assets/entrar-al-panel.png) | `/panel/entrar` | Campos: email y contraseña | «Entrar» → listado de clientes |
| [Detalle del cliente](assets/detalle-del-cliente.png) («Mis datos») | `/mis-datos` | Nombre, tipo y DNI o CIF | «Cambiar la contraseña» |
| [Cambiar la contraseña](assets/cambiar-la-contrasena.png) | `/mis-datos/contrasena` | Campos: contraseña actual y nueva | «Cambiar la contraseña» → Mis datos |
| [Detalle del trabajador (edición)](assets/detalle-del-trabajador-edicion.png) («Mis datos») | `/panel/mis-datos` | Fecha de alta. Campos: nombre y email | «Guardar»; «Cambiar la contraseña» |
| [Cambiar la contraseña](assets/panel-cambiar-la-contrasena.png) (trabajador) | `/panel/mis-datos/contrasena` | Campos: contraseña actual y nueva | «Cambiar la contraseña» → Mis datos |

## Validaciones y mensajes

En «Registrarse» y en «Entrar», el DNI o CIF se pasa a mayúsculas y se le quitan los espacios antes de comprobar nada: `b46 123456` es `B46123456`. No se valida su formato.

| Pantalla | Se comprueba | Mensaje |
|----------|--------------|---------|
| Registrarse | Todos los campos rellenos | «Rellena todos los campos» |
| Registrarse | El DNI o CIF no es de otro cliente, particular o empresa | «Ya hay un cliente con ese DNI o CIF» |
| Entrar | 1.º El acceso del cliente de ese DNI o CIF no está bloqueado (se mira antes que la contraseña, y no suma intentos fallidos) | «Tu acceso está bloqueado. Pide al banco que lo desbloquee» |
| Entrar | 2.º El DNI o CIF y la contraseña son de un cliente | «DNI o CIF o contraseña incorrectos». En el cuarto fallo seguido el acceso se bloquea y sale ya «Tu acceso está bloqueado. Pide al banco que lo desbloquee» |
| Entrar al panel | El email y la contraseña son de un trabajador | «Email o contraseña incorrectos». Al trabajador no se le bloquea el acceso |
| Cambiar la contraseña (las dos) | La contraseña actual es la correcta | «La contraseña actual no es correcta» |
| Cambiar la contraseña (las dos) | La nueva no está vacía | «Escribe la contraseña nueva» |
| Detalle del trabajador (edición) | Nombre y email rellenos | «Rellena todos los campos» |
| Detalle del trabajador (edición) | El email no es de otro trabajador, tampoco de uno dado de baja | «Ya hay un trabajador con ese email» |
