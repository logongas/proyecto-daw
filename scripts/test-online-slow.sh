#!/usr/bin/env bash
# Tests e2e y de integración, con guion. Necesita la app arrancada: no la arranca.
set -euo pipefail
# shellcheck source=scripts/lib/comun.sh
source "$(dirname "$0")/lib/comun.sh"

exigir_app_arrancada
puerto_ocupado "$front_port" || { echo "El front no está arrancado: lanza antes start" >&2; exit 1; }

salida=$(mktemp -d)
trap 'rm -rf "$salida"' EXIT
cd "$raiz/banco/front"   # la carpeta del playwright.config.ts
[ -d node_modules ] || instalar_front
E2E_BASE_URL="$front_url" PLAYWRIGHT_HTML_OPEN=never pnpm exec playwright test --output="$salida"
