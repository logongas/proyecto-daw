---
description: Fase 4 - probar la app arrancada recorriendo con playwright-cli todos los escenarios de la spec y arreglando lo que falle, comprobar que todo sigue en verde y reescribir la wiki de un CRUD (front y back) con lo aprendido.
---

# Fase 4 · Probar de verdad y llevarlo a la wiki

Deja la app probada como la usaría una persona, con todos los escenarios de la [spec](spec.md) cumpliéndose, y
la wiki contando cómo se hace un CRUD de verdad, con los errores encontrados convertidos en reglas.

Antes de cada tarea, leer la [Intención y las Decisiones de tareas.md](tareas.md) y el registro
[tareas/registro.md](tareas/registro.md), que cuenta lo que ya se tropezó en las fases anteriores.

**Cómo se prueba** (tareas 1 y 2): skills `k-just` y `playwright-cli`. `just info`; si no está arrancada,
`just start` (y `just stop` al acabar la tarea si la arrancaste tú). La URL es la de `front` en `just info`
(`http://localhost:4280`). Cada escenario se recorre en el navegador con `playwright-cli` **como lo haría una
persona** (pulsando botones y enlaces por su texto o su nombre accesible, escribiendo en los campos por su
etiqueta), y se comprueba **todo** lo que dice su `espera:`, además de que no haya `console.error` ni
respuestas `5xx` (y ningún `4xx` que el escenario no provoque). La situación de partida (`partida:`) se prepara
por la propia app cuando se puede (dar de alta a Luis y a Carmen desde el CRUD) y, cuando no (fechas de alta
concretas, como en ESC-06 o ESC-13), con SQL directo en la base de datos de desarrollo
(`mariadb -h127.0.0.1 -P3307 -ubanco -pbanco banco`; las contraseñas, con el hash BCrypt que haya generado la
app al dar de alta a alguien con esa contraseña). Para volver a empezar, se borran todos los trabajadores salvo
el Administrador. Datos de la spec: Luis Martínez `23456789D` `luis@bancomislata.es`; Carmen Soler
`34567890V` `carmen@bancomislata.es` `carmen2026`.

**Si un escenario falla**: se busca la causa, se arregla **el código de la app** (front o back; nunca la spec
ni el escenario), se vuelve a compilar o arrancar lo que haga falta (`just stop` + `just start`) y se repite el
escenario hasta que pase. Si un cambio rompe un test unitario, se arregla también. Cada error se apunta en el
registro con su síntoma, causa, solución y **regla general** (es lo que necesita la última tarea). Si un
escenario no se puede cumplir sin cambiar la spec, se deja anotado en el registro y en el informe de la tarea, y
la tarea acaba mal.

- [✅] **Probar el acceso al panel con `playwright-cli` y arreglar lo que falle.** Escenarios de CU-01 y CU-06:
      ESC-01 (entra en el panel: título, «Administrador» arriba, menú completo), ESC-02 (email que no existe),
      ESC-26 (contraseña equivocada, el email se conserva), ESC-27 (entrar sin escribir nada: los dos
      mensajes), ESC-03 («Hazte cliente» y «Entrar» desactivados), ESC-04 (opciones del menú desactivadas, no
      navega), ESC-05 (cancelar vuelve a la portada) y ESC-21 (salir vuelve a la portada y, al volver a
      `/panel`, lleva a «Entrar al panel»). Además, RN-07/RES-07: recargar la página dentro del panel mantiene la
      sesión. Al acabar, apuntar en el registro una línea por escenario con «pasa» o lo que se arregló.
  - **Hecho cuando**: los ocho escenarios pasan seguidos, sin errores en la consola ni respuestas inesperadas, y
    `just test-offline-fast` sigue en verde.

- [✅] **Probar el CRUD de trabajadores con `playwright-cli` y arreglar lo que falle.** Todos los escenarios de
      CU-02 a CU-05, conectado como Administrador salvo ESC-20 (conectado como Luis): ESC-06 (listado ordenado
      por apellidos, fechas `dd/MM/yyyy`, sin contraseña —mirar también la respuesta de la API en la red—),
      ESC-07 (alta de Carmen con la fecha de hoy), ESC-08, ESC-09, ESC-10, ESC-11 (los cinco mensajes),
      ESC-22, ESC-23 (errores de alta: el diálogo sigue abierto con lo escrito y el mensaje en su
      `mlt-mensajes`), ESC-12 (cancelar el alta), ESC-13 (cambiar apellidos sin tocar la contraseña: después
      Carmen sigue entrando con `carmen2026` y la fecha de alta no cambia), ESC-14 (cambiar la contraseña:
      después entra con `nuevaclave26`), ESC-15, ESC-16, ESC-17, ESC-24, ESC-25 (errores de modificación: no
      cambia nada), ESC-18 (baja de Carmen; luego se puede dar de alta otra con su email), ESC-19 (cancelar la
      baja vuelve al detalle) y ESC-20 (Luis no se puede dar de baja: se cierra la confirmación, el mensaje sale
      en su detalle y sigue conectado). Comprobar también las reglas de pantalla R-11 a R-15: el listado se ve
      detrás del diálogo, «Guardar» cierra sin mensaje y el listado sale al día, la contraseña sale vacía en
      edit (RUI-12) y la fecha de alta y la nota solo en edit (RUI-11). Al acabar, dejar la base de datos solo
      con el Administrador y apuntar en el registro una línea por escenario con «pasa» o lo que se arregló.
  - **Hecho cuando**: todos esos escenarios pasan, sin errores en la consola ni respuestas inesperadas, y
    `just test-offline-fast` sigue en verde.

- [✅] **Comprobar que todo funciona.** Desde la raíz, en este orden: `just stop` (si estaba arrancada),
      `just build`, `just test-offline-fast`, `just start`, `just info` (todo `running`),
      `just test-online-fast`, un recorrido corto con `playwright-cli` (entrar, dar de alta un trabajador,
      modificarlo, darlo de baja, salir) sin errores en la consola, y `just stop`. Comprobar que `git status` no
      lleva a git nada que no debe (`.env`, `.run/`, `node_modules/`, `target/`, `dist/`). Todo en verde; si
      no, arreglarlo y apuntarlo en el registro.

- [✅] **Actualizar la wiki con cómo se hace un CRUD de verdad.** Con el skill `k-wiki`. Las fuentes son **el
      código real** de `banco/` (front y back) y **el registro** [tareas/registro.md](tareas/registro.md):
      cada entrada cuya «Regla general» afecte a la wiki tiene que acabar escrita en su página, generalizada
      (sin hablar del banco ni de trabajadores en las páginas comunes) y con el porqué. Lo que se haga:
  - **Front, tema `agents_wiki/comun/front/crud/`**: corregir `TEMA.md` (ficheros, reglas, código de ejemplo,
    tests y el procedimiento «Generar un CRUD nuevo con las plantillas», que tiene que funcionar a la primera:
    qué hay que tener antes —los `mlt-*` de `shared/ui`, `util/`, `api/api.ts`—, cómo se registra la ruta,
    cómo se enlazan campos que no son texto si ha hecho falta, la contraseña que no se devuelve, validadores
    que solo valen en un modo...), las plantillas de `templates/` (que generen código que compila y pasa sus
    tests, como el del trabajador) y el ejemplo de `examples/producto/` (alineado con las plantillas y con lo
    que funciona de verdad). Si alguna decisión cambia, reescribir su ADR en `ADR.md` (o añadir uno nuevo).
  - **Back, tema nuevo `agents_wiki/comun/back/crud/`**: `TEMA.md` con cómo se hace un CRUD en el back
    siguiendo la arquitectura común (ficheros de cada capa, migración de Flyway, DTO de entrada con Bean
    Validation y los mensajes de la spec, reglas de negocio en el servicio con `BusinessRuleException`,
    unicidad, `JdbcClient`, caso de uso transaccional, `*HttpApi` + controller, tests de servicio, de
    controller y de arquitectura), con `examples/` del módulo `trabajador` (los ficheros de verdad, copiados o
    resumidos) y, si sale natural, `templates/`. Su ADR si hay decisiones (por ejemplo `JdbcClient` frente a
    JPA). Enlazarlo desde `agents_wiki/index.md` y desde `comun/back/arquitectura.md`.
  - **Páginas comunes**: corregir `comun/front/arquitectura.md`, `comun/back/arquitectura.md`,
    `comun/back/ADR.md`, `comun/api.md` y `comun/ADR.md` donde el registro diga que estaban mal o les faltaba
    algo (componentes de `shared/ui` y su API real, `mensajesError` sin envoltorio, sesión, versiones,
    dependencias que no casan, etc.).
  - **Banco**: `banco/comun/e2e.md` (cómo se probó la app con `playwright-cli`: arranque, datos de partida por
    SQL, qué escenarios se recorrieron; que no hay tests e2e automáticos todavía) y lo que quede desfasado
    de las páginas del banco tocadas en las fases anteriores.
  - Al final del registro, una sección «Llevado a la wiki» que diga, entrada por entrada, a qué página fue cada
    regla (o por qué no se llevó).
  - **Hecho cuando**: toda entrada del registro con «Regla general» está en la wiki o justificada en «Llevado a
    la wiki»; las plantillas del tema CRUD del front, sustituidos sus huecos por los del trabajador, dan
    ficheros equivalentes a los de `banco/front` (salvo los campos `CAMPOS`); `agents_wiki/index.md` y
    `banco/index.md` enlazan todas las páginas nuevas con su `description`.
