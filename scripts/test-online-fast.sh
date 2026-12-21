#!/usr/bin/env bash
# Smoke test. Necesita la app arrancada: no la arranca.
set -euo pipefail
# shellcheck source=scripts/lib/comun.sh
source "$(dirname "$0")/lib/comun.sh"

exigir_app_arrancada

mkdir -p "$run_dir"
cookies="$run_dir/smoke-cookies.txt"
cuerpo="$run_dir/smoke-cuerpo.json"
rm -f "$cookies"
trap 'rm -f "$cookies" "$cuerpo"' EXIT

fallos=0

# Llama a curl dejando el cuerpo en $cuerpo; devuelve el estado HTTP.
llamar() { curl -s -m 10 -b "$cookies" -c "$cookies" -o "$cuerpo" -w '%{http_code}' "$@"; }

# comprobar <descripción> <estado esperado> <estado real> [texto que debe estar en el cuerpo] [texto que NO debe estar]
comprobar() {
    local desc="$1" esperado="$2" real="$3" tiene="${4:-}" no_tiene="${5:-}" ok=1
    [ "$real" = "$esperado" ] || ok=0
    if [ -n "$tiene" ] && ! grep -q -- "$tiene" "$cuerpo"; then ok=0; fi
    if [ -n "$no_tiene" ] && grep -q -- "$no_tiene" "$cuerpo"; then ok=0; fi
    if [ "$ok" = 1 ]; then
        echo "OK    $desc"
    else
        echo "ERROR $desc (esperado $esperado, recibido $real): $(cat "$cuerpo")" >&2
        fallos=$((fallos + 1))
    fi
}

# Sin cookie: no se entra en /api
estado=$(llamar "$back_url/api/Trabajador")
comprobar "GET /api/Trabajador sin cookie -> 401" 401 "$estado" NO_AUTENTICADO

# Sin sesión, preguntar quién está conectado no es un error: 200 con data null
estado=$(llamar "$back_url/api/Sesion")
comprobar "GET /api/Sesion sin cookie -> 200 con data null" 200 "$estado" '"data":null'

# Entrar
estado=$(llamar -X POST -H 'Content-Type: application/json' \
    -d '{"email":"admin@bancomislata.es","contrasena":"admin1234"}' "$back_url/api/Sesion")
comprobar "POST /api/Sesion (entrar) -> 200" 200 "$estado" Administrador

# Quién está conectado
estado=$(llamar "$back_url/api/Sesion")
comprobar "GET /api/Sesion -> 200 con el nombre" 200 "$estado" '"nombre":"Administrador"'

# Listado de trabajadores: está el Administrador y no sale la contraseña
estado=$(llamar "$back_url/api/Trabajador")
comprobar "GET /api/Trabajador -> 200 con el Administrador y sin contrasena" 200 "$estado" admin@bancomislata.es contrasena

# Salir y comprobar que ya no hay sesión
estado=$(llamar -X DELETE "$back_url/api/Sesion")
comprobar "DELETE /api/Sesion (salir) -> 200" 200 "$estado"
estado=$(llamar "$back_url/api/Trabajador")
comprobar "GET /api/Trabajador tras salir -> 401" 401 "$estado" NO_AUTENTICADO

if [ "$fallos" -ne 0 ]; then
    echo "test-online-fast: $fallos comprobaciones fallidas" >&2
    exit 1
fi
echo "test-online-fast: todo correcto"
