---
description: "Commits, ramas e issues"
---

# Git

Lo fija `/agents.config.json`: el repositorio está en GitHub (`"repositorio": "github"`, los issues se crean con `gh`) y la rama principal de desarrollo es `master` (`"ramaPrincipalDesarrollo": "master"`).

- Cada commit en `master` va ligado a un issue y su mensaje es `<tipo>(#nnn):<título del issue>` (por ejemplo `docs(#5):Especificar el panel de trabajadores del banco`), como ve `git log`.
- El trabajo de un issue largo va en una rama `issue_nnn_titulo_acortado` con su worktree, que al acabar se junta en un solo commit sobre `master`.
- Cómo se hace cada paso lo dicen los skills `do-git-commit`, `do-git-issue-create`, `do-git-issue-close` y `do-git-update`.
- No se commitea lo de `/.gitignore`: `.env`, `.run/`, `target/`, `node_modules/`, `.angular/`, `dist/` y `.idea/`.
