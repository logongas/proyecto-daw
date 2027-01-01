#!/usr/bin/env bash
# Instala todo lo que necesita la app para compilar, arrancar y probarse, menos los runtimes (Java, Node...).
# Se puede repetir: lo que ya está no se toca. Si falta un runtime, falla y dice cuál.
set -euo pipefail
# shellcheck source=scripts/lib/comun.sh
source "$(dirname "$0")/lib/comun.sh"

falta() { echo "ERROR: $1" >&2; exit 1; }

echo "== runtimes =="
for orden in java javac mvn node docker curl; do
    command -v "$orden" >/dev/null || falta "falta $orden: instálalo y vuelve a lanzar setup"
done
java_version=$(javac -version 2>&1 | sed -E 's/^javac ([0-9]+).*/\1/')
[ "$java_version" -ge 21 ] || falta "hace falta Java 21 o posterior y hay $java_version"
# Las versiones de Node que admite Angular 22
node -e 'const [a, b, c] = process.versions.node.split(".").map(Number);
    process.exit(a >= 26 || (a === 24 && b >= 15) || (a === 22 && (b > 22 || (b === 22 && c >= 3))) ? 0 : 1)' ||
    falta "hace falta Node 22.22.3, 24.15 o 26 (o posterior de esas ramas) y hay $(node -v)"
docker info >/dev/null 2>&1 || falta "Docker no responde: arráncalo, o da permiso a tu usuario para usarlo"

echo "== pnpm =="
if ! command -v pnpm >/dev/null; then
    npm install -g pnpm || falta "no se ha podido instalar pnpm; lanza tú: sudo npm install -g pnpm"
fi

echo "== back: dependencias de Maven =="
(cd "$raiz/banco/back" && mvn -q -B dependency:go-offline)

echo "== stylelint: dependencias =="
(cd "$stylelint_dir" && instalar_pnpm)

echo "== front: dependencias y Chromium de Playwright =="
cd "$raiz/banco/front"
instalar_pnpm
pnpm exec playwright install chromium
# Chromium necesita librerías del sistema, que se instalan con sudo: se comprueba que arranca.
node -e 'require("@playwright/test").chromium.launch().then(n => n.close()).catch(e => { console.error(e.message); process.exit(1); })' ||
    falta "Chromium no arranca; si faltan librerías del sistema, lanza tú en banco/front: sudo env \"PATH=\$PATH\" pnpm exec playwright install-deps chromium"

echo "== db: imagen de Docker =="
docker image inspect "$db_imagen" >/dev/null 2>&1 || docker pull "$db_imagen"

echo "setup: todo instalado"
