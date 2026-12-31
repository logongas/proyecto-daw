#!/usr/bin/env bash
# Tests del código por sí solo, rápidos. No necesita la app arrancada.
set -euo pipefail
# shellcheck source=scripts/lib/comun.sh
source "$(dirname "$0")/lib/comun.sh"

echo "== back =="
(cd "$raiz/banco/back" && mvn -q test)

echo "== front =="
cd "$raiz/banco/front"
[ -d node_modules ] || instalar_front
pnpm exec ng test --watch=false
