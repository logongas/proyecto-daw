---
description: "Dónde van los tests e2e (de Playwright) de todas las aplicaciones: la carpeta front/e2e/ fuera de src/, el config, seed.spec.ts y fixtures.ts, una subcarpeta por fichero de escenarios y el nombre test-NNN-<slug> del guion y del test"
---

# Tests e2e

Los tests e2e (de Playwright) **no van en `src/`**: van en `front/e2e/`, al lado de `src/`, con el `playwright.config.ts` en `front/`. Es igual en todas las aplicaciones; lo propio de cada una (cómo se arranca, sus datos de partida, sus escenarios) está en su `<aplicacion>/comun/e2e.md`.

```
front/
├─ playwright.config.ts          el config de Playwright
├─ src/                          la app y sus tests unitarios (Vitest)
└─ e2e/
   ├─ seed.spec.ts               común a todos los tests
   ├─ fixtures.ts                común: el fixture de errores
   └─ <escenarios>/              una subcarpeta por fichero de escenarios
      ├─ test-NNN-<slug>.guion.md
      └─ test-NNN-<slug>.spec.ts
```

- **Fuera de `src/`**, porque los `.spec.ts` de `src/` son los tests unitarios de Vitest (`ng test`) y los de Playwright no se pueden mezclar con ellos: `ng test` intentaría ejecutarlos.
- **Una subcarpeta por fichero de escenarios**, con un nombre que dé sentido a todos los tests que lleva: los tests nunca van sueltos en `e2e/`. Ahí solo están `seed.spec.ts` y `fixtures.ts`.
- **`test-NNN-<slug>`**, con `NNN` el número del escenario a tres cifras (`ESC-07` → `test-007-<slug>`). El `.guion.md` y su `.spec.ts` van juntos, con el mismo nombre.
- Cómo se hacen (escenario, guion y test) lo dice el skill `k-test-e2e`; se pasan con `just test-online-slow`.
