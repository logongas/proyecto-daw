#!/usr/bin/env bash
# Tests del código por sí solo, rápidos. No necesita la app arrancada.
set -euo pipefail
# shellcheck source=scripts/lib/comun.sh
source "$(dirname "$0")/lib/comun.sh"

echo "== back =="
(cd "$raiz/banco/back" && mvn -q test)

# Antes que los tests del front, porque tarda poco.
echo "== estilos =="
cd "$stylelint_dir"
[ -d node_modules ] || instalar_pnpm
node --test "reglas/**/*.test.mjs"
pnpm exec stylelint --config "$raiz/banco/front/stylelint.config.mjs" "$raiz/banco/front/src/**/*.{scss,css,ts}"

echo "== front =="
cd "$raiz/banco/front"
[ -d node_modules ] || instalar_pnpm
pnpm exec ng test --watch=false
