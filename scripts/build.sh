#!/usr/bin/env bash
# Compila todos los servicios.
set -euo pipefail
# shellcheck source=scripts/lib/comun.sh
source "$(dirname "$0")/lib/comun.sh"

echo "== back =="
(cd "$raiz/banco/back" && mvn -q -DskipTests package)

echo "== front =="
cd "$raiz/banco/front"
[ -d node_modules ] || instalar_front
pnpm exec ng build
