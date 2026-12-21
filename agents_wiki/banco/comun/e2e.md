---
description: "Cómo se probó la aplicación del banco en el navegador con playwright-cli (arranque con just, datos de partida por la propia app y por SQL, qué escenarios se recorrieron y cómo) y que todavía no hay tests e2e automáticos"
---

# Pruebas en el navegador (e2e)

**Todavía no hay tests e2e automáticos** (ni `.spec.ts` de Playwright, ni Playwright en `banco/front/package.json`, ni fases de e2e, ni tests exploratorios): las recetas `test-offline-slow`, `test-offline-long-running`, `test-online-slow` y `test-online-long-running` del `justfile` están `sin_implementar` ([compilar y arrancar](compilar-y-arrancar.md#recetas)). Lo que hay es un recorrido **a mano con `playwright-cli`** de todos los escenarios de la especificación del panel, hecho al terminar el primer prototipo, cuyo método se cuenta aquí para repetirlo o convertirlo en tests (cómo se hacen, en el skill `k-test-e2e`). Los `.spec.ts` de `banco/front/src` son tests unitarios de Vitest (`ng test`), no e2e.

## Cómo se arranca

1. `just stop` (si estaba arrancada), `just build` y `just start`: `start` no compila, arranca el jar que dejó el último `build`, así que sin `build` se prueba código viejo. Después `just info` tiene que enseñar `back`, `front` y `db` con `running`.
2. La URL es la de `front` en `just info` (con los puertos del `.env` de ejemplo de [compilar y arrancar](compilar-y-arrancar.md#puertos-y-env), `http://localhost:4280`). El front es `ng serve` con el proxy de `/api`: el navegador ve un solo origen y la cookie de sesión funciona.
3. Al acabar, `just stop` si la arrancó quien prueba.
4. Se entra con `admin@bancomislata.es` y `admin1234` (el trabajador inicial, ADR-02 de [`ADR.md`](ADR.md)).

## Cómo se recorre

Con `playwright-cli` (skill `playwright-cli`), con una sesión propia y el navegador sin cabeza, **como lo haría una persona**: pulsando botones y enlaces por su texto o su nombre accesible y escribiendo en los campos por su etiqueta, nunca por selectores CSS. De cada escenario se comprueba **todo** lo que dice su `espera:` y además:

- que la consola del navegador no tenga `console.error`, ni haya respuestas `5xx`, ni `4xx` que el escenario no provoque. Los únicos `4xx` que salen son los `422` de las reglas del back que provocan a propósito los escenarios de errores (email o DNI repetido, DNI con la letra mal, baja propia, contraseña incorrecta). `GET /api/Sesion` sin sesión no es un `4xx` (ADR-02 de [`back/ADR.md`](../back/ADR.md)); si saliera un `401` en rojo al abrir `/entrar`, se ha vuelto a romper;
- en las respuestas de la API (pestaña de red), que la contraseña no sale nunca;
- el aspecto, que los tests de componentes no ven: el ancho del diálogo con un email largo, la separación de los botones de la confirmación, qué opciones del menú se ven desactivadas.

Si un escenario falla se arregla **el código** (nunca la especificación ni el escenario), se vuelve a `just stop`, `just build` y `just start` y se repite. Cada error se convierte en una regla de la wiki ([CRUD en el front](../../comun/front/crud/TEMA.md) y [CRUD en el back](../../comun/back/crud/TEMA.md)).

## Datos de partida

Se preparan **por la propia aplicación** siempre que se puede: dar de alta desde el CRUD a Luis Martínez (`23456789D`, `luis@bancomislata.es`) y a Carmen Soler (`34567890V`, `carmen@bancomislata.es`, contraseña `carmen2026`), con las contraseñas que pida cada escenario. Cuando hace falta una situación que la aplicación no puede crear (una fecha de alta concreta, como la de ESC-06 o ESC-13), con SQL directo en la base de desarrollo:

```bash
mariadb -h127.0.0.1 -P3307 -ubanco -pbanco banco -e "update trabajador set fecha_alta = '2026-09-15' where email = 'carmen@bancomislata.es'"
```

(el puerto es el `DB_PORT` del `.env`; `3307` es el del ejemplo). Una contraseña concreta en una fila insertada a mano necesita el hash BCrypt; es más cómodo dar de alta a ese trabajador desde el CRUD. Para volver a empezar se borran todos los trabajadores menos el Administrador:

```bash
mariadb -h127.0.0.1 -P3307 -ubanco -pbanco banco -e "delete from trabajador where email <> 'admin@bancomislata.es'"
```

La base queda así al acabar cada recorrido, para que el siguiente parta de lo mismo.

## Qué escenarios se recorrieron

Los de la especificación del panel ([pantallas](../dominio/pantallas/TEMA.md)), todos con éxito:

- **Entrar y salir**: ESC-01 (entra y ve el título, «Administrador» arriba y el menú entero), ESC-02 (email que no existe), ESC-26 (contraseña equivocada: el email se conserva), ESC-27 (sin escribir nada: los dos mensajes, sin llamar al back), ESC-03 («Hazte cliente» y «Entrar» de la portada desactivados), ESC-04 (las opciones del menú sin hacer están desactivadas y no navegan), ESC-05 (cancelar vuelve a la portada), ESC-21 (salir lleva a la portada y volver a `/panel` lleva a «Entrar al panel»), y recargar la página dentro del panel mantiene la sesión.
- **Listado**: ESC-06 (ordenado por apellidos, fechas `dd/MM/yyyy`, la respuesta de `GET /api/Trabajador` y de `GET /api/Trabajador/{id}` sin `contrasena`).
- **Alta**: ESC-07 (alta de Carmen con la fecha de hoy), ESC-08 (email repetido), ESC-09 (email mal escrito), ESC-10 (contraseña corta), ESC-11 (todo vacío: exactamente cinco mensajes, en el orden de los campos), ESC-22 (DNI con la letra mal, que sale del back), ESC-23 (DNI repetido, con otro email para aislar el mensaje) y ESC-12 (cancelar: al volver a abrir el alta, los campos salen vacíos).
- **Modificación**: ESC-13 (cambia los apellidos sin tocar la contraseña: Carmen sigue entrando con la suya y la fecha de alta no cambia), ESC-14 (cambia la contraseña: entra con la nueva y la vieja da `422`), ESC-15 (email de otro), ESC-16 (contraseña nueva corta), ESC-17 (nombre vacío), ESC-24 (DNI de otro) y ESC-25 (DNI mal escrito), sin cambiar nada en la base de datos.
- **Baja**: ESC-18 (baja de Carmen y alta posterior con el mismo email), ESC-19 (cancelar la baja vuelve al detalle) y ESC-20 (conectado como Luis, no se puede dar de baja: se cierra la confirmación, el mensaje sale en el detalle y sigue conectado).
- **Reglas de pantalla**: el listado se ve detrás del diálogo, «Guardar» cierra sin mensaje y el listado sale al día, la confirmación solo lleva la pregunta con «Cancelar» y «Aceptar», la contraseña sale vacía en edit y la fecha de alta y la nota «Déjala vacía para no cambiarla» solo en edit.

ESC-09, ESC-10, ESC-11, ESC-16, ESC-17 y ESC-25 se paran en el front (no llaman al back); el resto de los errores vienen de la API.

## Hacerlo tests automáticos

Cuando se quiera, cada escenario de la especificación (el bloque `escenario ESC-nn`) se convierte en un test siguiendo el skill `k-test-e2e`: un `.guion.md` por escenario, observado con `playwright-cli` sobre la aplicación arrancada con `just`, y de él un `.spec.ts` de Playwright que se ejecuta con `just test-online-slow`. Van en `banco/front/e2e/`, en una subcarpeta por fichero de escenarios ([dónde van los tests e2e](../../comun/front/arquitectura.md#tests-e2e)). Los datos de partida de arriba serán entonces la `seed` de los tests. Hasta entonces, los tests que protegen el panel son los unitarios y de arquitectura del back y los unitarios del front (`just test-offline-fast`) y el smoke test con `curl` (`just test-online-fast`, en `scripts/test-online-fast.sh`).
