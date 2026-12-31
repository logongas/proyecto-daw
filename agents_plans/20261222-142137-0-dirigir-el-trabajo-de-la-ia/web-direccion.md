---
description: Cómo sería la web para dirigir el desarrollo de software con agentes de IA - vistas, qué se hace en cada una, qué se reutiliza de las herramientas del kit y qué cambiaría en ellas, con un prototipo en HTML con datos inventados.
sources:
  - resource: ideas.md
---

# Web para dirigir el desarrollo de software

Describe una web desde la que el usuario encarga trabajo a los agentes, lo frena, lo juzga y lo acepta, viendo todo el ciclo de vida. Se acompaña de un [prototipo en HTML](web-direccion/prototipo.html) con datos inventados, que se abre directamente en el navegador.

## Intención

El motivo es el de [ideas.md](ideas.md#intención): las herramientas del kit funcionan sueltas y no hay un sitio donde se vea todo. Este documento le da forma de pantalla para poder juzgar la idea usándola, antes de programar nada.

## Contexto

- El prototipo es un solo fichero, sin instalar nada ni usar internet. Se pueden pulsar los botones, pero no guarda nada: al recargar vuelve a empezar.
- Los títulos de los 27 escenarios son los reales del panel de trabajadores del banco. Todo lo demás (estados, costes, cambios y el proyecto `reservas-aulas`) es inventado.
- El aspecto copia el del panel de telemetría, que a su vez usa los colores de human-markdown.

## Cómo es la web

### La idea en una frase

Todo gira alrededor del **encargo**: lo que pide el usuario con sus palabras, hasta dónde suelta al agente y con qué vuelve. El issue es el recibo.

### Vistas

| Vista | Para qué | Nuevo o ya existe |
| --- | --- | --- |
| **Bandeja** | Encargar y contestar. Es la portada | Nuevo |
| **Encargos** | Todos los encargos, con su estado | Nuevo |
| **Detalle de un encargo** | Su ciclo de vida y con qué ha vuelto | Nuevo |
| **Especificaciones** | Lista de todos los proyectos y qué cambió tras revisarla | La lista es nueva; se abren en human-markdown |
| **Planes** | Lista de todos los proyectos y su avance | La lista es nueva; el detalle está en agent-progress |
| **Escenarios y pruebas** | Qué está revisado, qué pasa y «Enséñamelo» | Nuevo; los tests siguen con sus skills |
| **Reglas y wiki** | Las reglas que salen de «siempre así» | La lista es nueva; la wiki sigue igual |
| **Métricas** | Qué decide la IA sin el usuario y cuánto se le corrige | Solo eso es nuevo; lo demás está en el panel |
| **Servidor** | Los encargos hechos en el servidor | La lista es nueva; lo hace la Software Factory |

Se ven todos los proyectos juntos, con un filtro en la cabecera.

### Bandeja

De arriba abajo, por lo que más urge:

1. **¿Qué quieres?** El usuario escribe la frase y elige dónde se para el agente, si se hace aquí o en el servidor, si es solo para comprobar y en qué proyecto.
2. **Te esperan**: una pregunta que bloquea, una parada pedida o algo que el agente ha encontrado. Es lo único que cuenta el número del menú.
3. **Cambió algo que habías revisado**: el antes y el ahora. Primero, lo que el agente no ha explicado.
4. **Decidido sin ti**: no hace falta contestar; lo que no se toque queda en el recibo.

Al lado, lo que está en marcha y lo que hoy ha salido como se pidió, sin pedir nada.

Cada grupo dice de dónde sale: **comprobado por un script** o **lo dice la IA**. Así una lista vacía de la IA no se toma por una garantía.

### Las respuestas

| Respuesta | Qué hace |
| --- | --- |
| **Vale** | Lo da por bueno |
| **Así no** | Pregunta cómo se quiere y el agente lo rehace |
| **Siempre así** | Propone una regla editable, con el fichero de la wiki al que iría |
| **Enséñamelo** | Lanza el test despacio, paso a paso; «Déjame aquí con el ratón» abre la aplicación en ese paso |

Las tres primeras se pueden deshacer.

### Detalle de un encargo

- **El ciclo de vida** en seis pasos: pedido, especificación, plan, código, prueba y recibo. Los que no hicieron falta salen como tales, para que un encargo pequeño no parezca incompleto. Una bandera marca dónde se para, y se puede cambiar mientras trabaja.
- **Al pulsar un paso** se ve su resumen y, si ya hay una herramienta para eso, el enlace a ella.
- **Con qué ha vuelto**: lo que espera, lo revisado que ha cambiado, lo decidido sin el usuario y lo que nadie ha comprobado.
- **Frenar** y **Hablar con el agente**, que abre su panel de herdr. La web no tiene un chat propio.

### Qué cambiaría en lo que ya hay

| Herramienta | Se queda igual | Cambiaría |
| --- | --- | --- |
| human-markdown | Revisar, marcar y pedir cambios | Un servidor para todos los proyectos; enlace de vuelta al encargo; avisar en la Bandeja de lo que cambie tras revisarlo |
| agent-progress | Barras, tarea actual y aviso de agente parado | La web lee su JSON (`lib/extraer.py`); guardar también el coste al acabar un plan |
| Panel de telemetría | Todas sus gráficas | Contar los encargos hechos a mano; usar el tipo de commit de verdad en vez de `feat` siempre |
| Wiki y ADR | Markdown en el repositorio y `do-wiki-update` | Recibir las reglas propuestas y saber de qué encargo salieron |
| Skills de e2e | Escenario, guion y test | Que alguien independiente compruebe que el guion cumple el escenario |
| Software Factory | Máquinas virtuales y Engine | Modo tarea, planes de `/do-plan`, `just`, skills del kit y límites de seguridad |
| `do-git-*` | Ramas, worktrees y commits | Escribir el recibo en el issue |

### De dónde saldría cada dato

| Dato | Origen | ¿Existe hoy? |
| --- | --- | --- |
| Avance de un plan | `agent-progress/lib/extraer.py` | Sí |
| Agente parado o bloqueado | herdr | Sí |
| Qué está revisado | `vista.revisado` de `spec.json` | Sí |
| Escenarios revisados que han cambiado | Un script que compare `spec.md` en git | No |
| La frase del encargo y dónde se para | El recibo, en el issue | No |
| Decidido sin el usuario y sin comprobar | Un agente que no hizo el trabajo, comparando la frase con el diff | No |
| Coste de lo hecho a mano | Telemetría | No |
| Las respuestas del usuario | Sin decidir (ver «Dudas pendientes») | No |

## Decisiones

Tomadas por el usuario para este documento:

- **La web abarca el ciclo de vida completo**, pero no repite lo que ya existe: en su lugar dice que es como lo que hay y qué cambiaría.
- **El encargo es el centro** y el issue, el recibo.
- **Todos los proyectos juntos**, con un filtro.
- **Aspecto de human-markdown**, para que parezca una sola herramienta.

El resto (nombres, orden de la Bandeja, seis pasos, textos) es una propuesta para juzgar con el prototipo.

## Dudas pendientes

- ¿Cómo se llama la web? En el prototipo, «Dirección».
- ¿Es una aplicación nueva o la portada de human-markdown, como proponía `ideas.md`?
- ¿Dónde se guardan las respuestas? Recomiendo un comentario en el issue, para que la web no tenga datos propios.
- ¿Qué número tiene un encargo pequeño antes de que exista su issue, que hoy se crea al commitear? En el prototipo ya lo tiene desde el principio.
- ¿Lo decidido sin el usuario se va solo de la Bandeja? Recomiendo que sí, a la semana, para que no se acumule.
- Si el agente va a cambiar algo revisado, ¿se le frena o solo se avisa? El prototipo solo avisa.
- ¿«Frenar» para al agente al momento o al acabar la tarea? Recomiendo al acabarla, para no dejar código a medias.

## Discrepancias con los planes anteriores

- `ideas.md` proponía decidir si hace falta la portada tras unas dos semanas usando el recibo en la terminal. El prototipo se adelanta para poder verla, pero **no cambia ese orden**: sigue siendo mejor hacer antes el ensayo y el recibo, porque sin ellos la Bandeja no tiene datos.
- `ideas.md` dibujaba una sola pantalla. Aquí hay nueve vistas porque el usuario ha pedido el ciclo completo.

## Descartado

- **Copiar dentro de la web la revisión, las barras o las gráficas**: lo ha descartado el usuario; ya existen.
- **Organizarla por issues o por fases del proyecto**: el usuario ha elegido el encargo.
- **Elegir un proyecto y ver solo ese**: obligaría a mirarlos uno a uno.

## Fuera de alcance

- Programar la web: esto es una descripción y un prototipo.
- Rehacer la Software Factory, como ya decía `ideas.md`.
