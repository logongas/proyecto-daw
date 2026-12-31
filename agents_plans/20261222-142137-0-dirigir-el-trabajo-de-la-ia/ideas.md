---
description: Ideas, problemas y conclusiones sobre cómo dirigir el trabajo de los agentes de IA desde algo coherente - el encargo como centro y el issue como recibo, qué se decide sin el usuario, los vídeos de los tests a petición, cómo encajan human-markdown, agent-progress, la telemetría y el servidor, y por dónde empezar.
---

# Dirigir el trabajo de la IA: ideas

Recoge lo pensado sobre cómo unir las herramientas del kit en algo coherente desde lo que el usuario dirija a los agentes. Es un documento de ideas, no un plan para aplicar: casi todo son propuestas que el usuario **todavía no ha aprobado**.

## Intención

La conversación empezó con una duda pequeña: si guardar un vídeo de cada test e2e junto a su `.spec.ts`. Al intentar responderla se vio que faltaba saber antes para qué se quieren los vídeos y quién los vería, y detrás de eso había un problema mayor:

- El usuario ha hecho muchas herramientas independientes (human-markdown, agent-progress, la Software Factory, un panel de telemetría, los skills de e2e) y «no encajan entre ellas o si lo hacen no queda como algo coherente en el que se vea todo».
- Quiere una visión global del ciclo de vida del software y de cómo se verifica lo que hace la IA.
- No quiere automatizarlo todo: «yo ir dirigiendo la fábrica como un titiritero maneja sus marionetas».

Al acabar, el usuario debería poder pedir, soltar, frenar y aceptar trabajo de los agentes sabiendo qué han hecho y qué han decidido sin él, sin añadir burocracia a las tareas pequeñas.

## Contexto

### Lo que ha dicho el usuario

- Trabaja solo. Sus issues duran segundos porque son tareas pequeñas y no se molesta en crear antes el issue ni el worktree. «Aunque eso podría cambiarlo».
- Hay issues que no necesitan human-markdown porque tiene muy claro lo que quiere.
- Quiere poder ver el vídeo de un test en cualquier momento.
- Quiere lanzar prompts para que se ejecuten en su servidor, como tareas y no como issues; quizá sub-issues, para que todas estén dentro del mismo issue.
- La Software Factory tendrá que cambiar bastante, porque su función es otra y no conoce `just`, pero lo hará cuando tenga claro qué quiere.

### Dónde está cada cosa

Abreviaturas de este documento:

- `KIT`: `/home/logongas/Documentos/desarrollo/agent-kit`
- `PLAN`: `/agents_plans/20261221-133310-0-banco-panel-trabajadores` de este repositorio
- `PANEL`: `/home/logongas/Documentos/desarrollo/prueba-bucle-ralph/agents_plans/20261220-133209-0-dashboard-telemetria` (no cargar enteros sus JSON: ocupan hasta 28 MB)

| Herramienta | Qué hace hoy |
| --- | --- |
| Skills `do-plan`, `do-plan-aplicar` | Planes encadenados en `agents_plans/`; cada check se hace en un subagente |
| Skills `do-git-*` | Issues, ramas, worktrees y commits. En la rama principal, `do-git-commit` crea y cierra un issue por cada grupo de cambios |
| `KIT/human-markdown` | App web local para revisar una especificación, marcar lo revisado y pedir cambios al agente por herdr |
| `KIT/agent-progress` | Barras de progreso en la terminal. `lib/extraer.py` da el progreso en JSON |
| herdr | Terminal con muchos agentes; sabe cuáles están parados o bloqueados |
| Skills `do-test-e2e-*` | Escenario (`ESC-07`) → guion → test (`test-007-….spec.ts`), emparejados por número |
| `KIT/software-factory` | Lleva sola un issue de GitHub por varias fases, en máquinas virtuales de `agent-sandbox` |
| `PANEL` | Prototipo HTML con coste, tiempo, tamaño, calidad e issues con riesgo |
| Wiki y ADR | Lo ya decidido; `do-wiki-update` aprende de las correcciones a mano |

### Cómo se ha llegado a esto

1. Un subagente analizó los tests e2e del banco.
2. Cuatro subagentes estudiaron por separado la fábrica como ejecutor de tareas, el modelo común de las herramientas, el puesto de dirección y lo que ya existe en el mercado.
3. Diez agentes con miradas distintas debatieron el mismo problema en tres rondas: proponer, discutir y converger. Eran el mismo modelo, así que su acuerdo orienta pero no demuestra nada.

## Problemas encontrados

### Comprobados directamente

- **Los issues nacen al commitear, no al empezar.** Los 17 de `proyecto-daw` estuvieron abiertos 12 segundos como mucho, y los 179 del kit, 81. Son etiquetas de commit y no cuentan qué se pidió.
- **10 de los 27 escenarios e2e del banco cambiaron en el commit `f3371d9`**: ESC-03, 04, 06, 07, 08, 12, 13, 18, 19 y 20. Lo visto del diff parece razonable (cambiar «Dar de baja» por «Borrar», no depender de la fecha de hoy). No se sabe si los pidió el usuario.
- **El trabajo a mano no guarda el coste**: `tareas.aplicado.json` solo tiene inicio, fin y duración.

### Según los subagentes, que leyeron el código

**Sobre la confianza**

- Esos 10 escenarios ya estaban marcados como revisados (131 marcas en `vista.revisado` de `PLAN/spec.json`) y nada avisó. human-markdown debería enseñarlo, pero solo si se abre esa especificación.
- El verificador de los tests compara el test con el guion, no con el escenario. Nadie independiente comprueba que el guion cumple el escenario ni que los escenarios cubren todas las reglas.
- `do-plan-aplicar` no exige un revisor aparte: la tarea la da por hecha quien la encargó.

**Sobre los vídeos**

- `playwright.config.ts` del banco solo guarda la traza si un test falla.
- `scripts/test-online-slow.sh` usa una carpeta de salida temporal y la borra al acabar, así que `video: 'on'` no basta para conservar los vídeos en ella.
- 18 de los 27 tests limpian datos por la interfaz antes y después, y esa limpieza saldría en el vídeo.
- La suite tarda unos 69 segundos, unos 2,5 por test: a esa velocidad un vídeo se sigue mal.
- `.gitignore` no ignora `*.webm` ni `*.mp4`.

**Sobre la coherencia de las herramientas**

- human-markdown levanta un servidor por especificación, no por proyecto.
- La Software Factory y los skills usan nombres de carpeta de planes, formatos de tarea y formatos de `ESC-nn` distintos. La fábrica no encuentra los planes hechos con `/do-plan`.
- La fábrica exige el skill `do-software-factory-build` y no conoce `just`. Tampoco usa los skills de e2e.
- La fábrica cierra siempre con el tipo `feat`, así que la tasa de defectos del panel saldría siempre 0.
- «Fase» significa dos cosas: un trozo del plan y una columna del tablero.
- El panel responde «¿cómo va la fábrica?», no «¿qué tengo entre manos?».
- El pid y el log de human-markdown de `PLAN` están commiteados (`.human-markdown.json` y `.human-markdown.log`).

## La idea central: el encargo

**El centro no siempre es el issue: es el encargo**, es decir, la frase del usuario, hasta dónde suelta al agente y con qué vuelve. El issue es el recibo donde queda guardado. Lo dijeron los diez agentes del debate.

| Encargo | Cómo se trabaja |
| --- | --- |
| **Pequeño** | Como ahora: carpeta principal, sin issue previo ni worktree. El issue se crea y se cierra al commitear, pero con contenido útil |
| **Grande** | El issue se abre antes solo si hace falta una rama propia: va al servidor o se quiere hacer otra cosa a la vez |
| **Lanzado al servidor** dentro de un issue grande | Un sub-issue, que crea la herramienta, solo si modifica código |

human-markdown depende de las dudas, no del tamaño: si el usuario lo tiene claro, no se abre. Otra forma de verlo es medir un encargo por las decisiones que deja abiertas:

- **Ninguna**: se hace y basta una línea.
- **Pocas**: se hace y se ven al volver.
- **Muchas**: conviene decidirlas antes, y eso es human-markdown.

### Con qué vuelve un encargo

1. Lo que se pidió, con las palabras del usuario.
2. Lo que la IA decidió sin él.
3. Lo que nadie ha comprobado.
4. Los escenarios que había revisado y han cambiado, con el antes y el ahora.

El usuario responde **«vale»**, **«así no»** o **«siempre así»**, que propone una regla para la wiki.

### Los hilos del titiritero

- **Dónde se para**: en la especificación, en el plan, en la prueba o al final (por defecto, al final).
- **Qué no puede cambiar sin avisar**: lo que el usuario marcó como revisado.
- **La respuesta al volver**.

## Cómo se vería

Si hace falta una pantalla, sería la portada de human-markdown, común a todos los proyectos. Los datos son inventados:

```
 > di qué quieres: ______________________   (aquí)  servidor
   párate en:  especificación   plan   prueba   (al final)
 ───────────────────────────────────────────────────────────
 TE ESPERAN
   #18 Cuentas   «¿un cliente puede tener dos?»  [contestar]

 CAMBIÓ ALGO QUE HABÍAS REVISADO              (comprobado)
   ESC-07   antes / ahora         [enséñamelo] [vale] [no…]

 DECIDIDO SIN TI                             (según la IA)
   #20 «avisa si el DNI ya existe»
       además, vacía el formulario
                 [enséñamelo] [vale] [así no…] [siempre así]

 EN MARCHA
   #18 Cuentas    servidor   ######----  9/15       3,10 €
 ───────────────────────────────────────────────────────────
 Como pediste, hoy: 6     [escenarios]  [métricas]  [wiki]
```

La portada no guardaría estado propio: leería lo que las herramientas dejan en ficheros, en GitHub y en herdr.

### Dónde queda cada herramienta

| Herramienta | Su papel |
| --- | --- |
| human-markdown | Decidir antes, cuando hay dudas; sus marcas dicen qué está revisado |
| `do-plan` y `do-plan-aplicar` | La forma de un encargo grande |
| agent-progress y herdr | Qué está en marcha y quién espera al usuario |
| Tests e2e y vídeos | La prueba de lo que se ve en pantalla |
| `do-git-commit` y `do-git-issue-close` | Escriben el recibo |
| `do-wiki-update` y ADR | El destino de «siempre así» |
| Telemetría | El coste va en cada encargo; el panel, para consultarlo de vez en cuando |
| Servidor y `agent-sandbox` | Otro sitio donde lanzar la misma frase |

## Los vídeos

- **Para qué**: para que el usuario juzgue lo que se ve en pantalla cuando duda. No prueban que algo esté bien (un vídeo de un test en verde enseña lo mismo que el test) y para investigar un fallo es mejor la traza.
- **Quién los ve**: el usuario. Si también son para clase, serían material docente aparte.
- **Cómo**: «enséñame el 07» lanza ese test despacio o lo graba en ese momento. Así siempre enseña la aplicación de hoy y no hay que gestionar un almacén.
- **Dónde**: fuera de git. Como mucho se guarda el último aprobado, para comparar.
- **Variante**: «ponme en el 07, paso 5», que deja la aplicación en ese punto y le da el ratón al usuario.

## Lanzar tareas en el servidor

Es para más adelante. Lo que se ha averiguado:

- **Sub-issue como representación de la tarea**: tiene historial y estado propios, admite dependencias y se ve desde la web de GitHub. Las tareas irían de una en una sobre la rama del issue padre.
- **Hoy no basta con crearlo**: la fábrica lo trataría como un issue suelto, con su rama y sus fases. Haría falta un «modo tarea» en el Engine que no decida fases ni reintente solo.
- **Los skills del kit no llegan hoy a la máquina virtual** de la fábrica, que solo ve los del Brain.
- **Skills que en principio podrían correr sin persona delante**: `do-plan-aplicar` (con la ruta del plan y Sonnet), `do-programar` y los de e2e de un solo test. No podrían `do-plan`, human-markdown ni los `do-git-*`.
- **Si falta una decisión**, el agente debería acabar devolviendo sus preguntas, y el usuario contestar y relanzar.
- **Mientras corre una tarea no se sube nada a esa rama**: si el push del servidor se rechaza, el Engine descarta sus commits.
- **Primeras tareas buenas para el servidor**: las que solo comprueban («intenta romper el alta») y vuelven con una prueba, sin modificar código.
- **Ensayo sin programar**: lanzar a mano un `/do-plan-aplicar` con `agent-sandbox.sh run` sobre un worktree. Nadie ha probado si los skills funcionan allí.

**Seguridad**, antes de aceptar prompts libres:

- El riesgo de los hooks de git y del token está documentado en `KIT/software-factory/README.md`.
- Habría que limitar quién puede lanzar tareas y prohibir que toquen `.github/workflows/`.

### Lo que ya existe y conviene mirar

Lo encontró un subagente en internet; no se ha probado nada:

- [Projects de Claude Code](https://code.claude.com/docs/en/claude-projects), en beta: reparte trabajo en hilos y los agrupa por lo que espera al usuario. Es lo más parecido a la idea.
- [Remote Control](https://code.claude.com/docs/en/remote-control) y [`claude --bg`](https://code.claude.com/docs/en/agent-view): sesiones en una máquina propia, sin el aislamiento de una máquina virtual.
- [Kandev](https://github.com/kdlbs/kandev): tablero de código abierto para agentes; la alternativa si no se quiere construir nada.
- `gh` está en la versión 2.45 en este ordenador. Para crear sub-issues hace falta la 2.94 y para adjuntar vídeos, la 2.99.

## Otras ideas del debate

Quedan apuntadas por si sirven más adelante:

- **Repetir la orden antes de empezar**: el agente dice en una a tres líneas qué ha entendido, qué va a tocar y qué no, sin esperar aprobación. Al acabar, un programa compara lo anunciado con git y enseña los desvíos.
- **Lo que no tiene explicación, primero**: si un script detecta un cambio en algo revisado y el agente no lo declaró, sale al principio de la lista.
- **Medir la dirección**: cuántas decisiones toma la IA sin el usuario y cuántas le corrige. Si corrige mucho del mismo tipo, falta una regla en la wiki.
- **Repetir encargos antiguos** con el kit de hoy, para saber si un cambio en un skill o en la wiki mejora algo. Es caro; probarlo a mano con uno.
- **Vigilancia por zonas** de la aplicación: más estrecha en «Borrar» o «Contraseña» que en «Listado».
- **Decir cuánto tiempo se tiene** y que la herramienta enseñe primero lo más importante.

## Por dónde empezar

Orden propuesto, sin aprobar:

1. **Ensayo a mano, sin programar**: sacar de los cinco últimos commits de `proyecto-daw`, y de sus conversaciones si se conservan, qué decidió la IA sin que se lo pidieran. Solo se lee. Si nada sorprende al usuario, la idea no vale.
2. **El recibo**: que `/do-git-commit` escriba en el issue, y enseñe en la terminal, con qué vuelve el encargo. Los escenarios cambiados los calcula un script. Lo decidido sin el usuario lo escribe un agente que no hizo el trabajo, comparando la frase con el diff, con cinco líneas como máximo.
3. **«Enséñame el 07»**.
4. **Decidir si hace falta la portada**, tras unas dos semanas de uso. Si el usuario nunca ha respondido «así no», no construirla.
5. **El servidor y la Software Factory**.

Arreglo suelto: sacar de git el pid y el log de human-markdown.

## Cosas que tener en cuenta

- **«Decidido sin ti» lo escribe una IA** y puede callarse justo lo que no reconoce como decisión. En pantalla hay que distinguir lo comprobado por un script de lo que dice la IA, y una lista vacía no significa que todo esté bien.
- **El ruido mata la idea**: con demasiados avisos, el usuario aceptaría sin leer.
- **Las marcas protegen el texto, no el comportamiento**: un agente puede respetar una regla escrita y programarla mal.
- **Lanzar más trabajo sin saber revisarlo** solo aumenta lo pendiente; por eso el servidor va al final.

## Decisiones

Lo único que ha dejado claro el usuario:

- Dirige él: no quiere que todo se automatice.
- human-markdown no es obligatorio en todos los issues.
- La Software Factory se cambiará cuando esté claro qué se quiere.

Lo demás son propuestas.

## Dudas pendientes

- ¿Convence al usuario el encargo como centro y el issue como recibo?
- ¿Se hace el ensayo con los cinco últimos commits?
- ¿Los 10 escenarios que cambiaron los pidió el usuario o los descubre ahora?
- Si un agente va a cambiar algo revisado, ¿se le frena o solo se avisa? Se propone empezar avisando, porque con 131 marcas frenar llenaría de preguntas.
- ¿Hace falta una portada o basta con la terminal?
- ¿Los vídeos son solo para el usuario o también para clase?
- ¿Las tareas del servidor serán sub-issues?
- ¿Se conserva el modo de la Software Factory que decide las fases?

## Descartado

Son descartes de los agentes y de esta conversación; el usuario no los ha confirmado uno a uno:

- **Guardar los vídeos en git junto al `.spec.ts`**: son binarios que se regeneran, engordan el repositorio y pueden quedarse anticuados.
- **Una galería o un archivo de vídeos**: lanzar un test cuesta segundos, y un almacén hay que gestionarlo.
- **Una aplicación con pestañas por issue**: la mayoría de los issues son pequeños y saldrían casi vacías.
- **Abrir siempre el issue al empezar**: añade burocracia a las tareas pequeñas.
- **Otra aplicación suelta u otro chat**: ya están human-markdown y herdr.
- **Un «vale» obligatorio en lo pequeño**: se acabaría pulsando sin leer.
- **Fases que avancen solas**: es justo lo que no quiere el usuario.
- **Comparar imágenes automáticamente**: daría falsas alarmas por fechas y datos.
- **El panel de métricas como portada**: no dice qué hacer ahora.

## Fuera de alcance

- Rehacer la Software Factory, por ahora: lo ha dicho el usuario.
