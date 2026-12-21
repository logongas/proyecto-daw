---
description: Quién usa el panel del banco hoy, el trabajador, con qué datos se guarda, qué puede hacer, quién gestiona a quién, que nadie se da de baja a sí mismo y cuál es el trabajador inicial
---

# Usuarios

Hoy el banco solo tiene un tipo de usuario con pantallas hechas: el trabajador. Los clientes y las empresas figuran en la especificación del banco, pero no tienen pantallas todavía.

## Trabajador

Empleado de Banco Mislata. Entra en el [panel](pantallas/panel.md) con su email y su contraseña y se identifica por su email.

Se guarda con estos datos:

| Dato | Qué es |
|------|--------|
| Nombre y apellidos | Obligatorios, de hasta 100 caracteres cada uno |
| DNI | Obligatorio y único. Son 8 cifras y la letra que le corresponde |
| Email | Obligatorio, único, con formato de email y de hasta 100 caracteres. Es con lo que entra |
| Contraseña | De 8 a 100 caracteres. Se guarda cifrada y nunca se enseña, ni a quien la escribió |
| Fecha de alta | El día en que se dio de alta. La pone el banco y no cambia |

Un trabajador puede:

- Entrar al panel y salir.
- Ver el listado de trabajadores, ordenado por apellidos y, con los mismos apellidos, por nombre.
- Dar de alta un trabajador.
- Modificar el nombre, los apellidos, el DNI, el email y la contraseña de **cualquier** trabajador, no solo los suyos. En la modificación la contraseña es opcional: si se deja vacía, se conserva la que tenía.
- Dar de baja a un trabajador, que lo borra.

**Nadie se da de baja a sí mismo.** Así el panel nunca se queda sin trabajadores. Si el trabajador conectado intenta darse de baja, el botón «Borrar» de su detalle está disponible y pide la confirmación como con cualquier otro, pero al aceptarla sale «No puedes darte de baja a ti mismo» en su propio detalle y no se borra nada.

## El trabajador inicial

Al instalar el banco existe un solo trabajador, para poder entrar la primera vez: Administrador Banco Mislata, DNI `12345678Z`, email `admin@bancomislata.es`, contraseña `admin1234` y fecha de alta el día de la instalación. El motivo de que no sea `admin` / `admin` está en el [ADR-02](../comun/ADR.md).

Es un trabajador como los demás: se puede modificar y, desde la sesión de otro trabajador, dar de baja.
