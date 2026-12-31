#!/usr/bin/env bash
# Arranca todos los servicios en segundo plano (logs en .run/<servicio>.log); vuelve cuando responden.
set -euo pipefail
# shellcheck source=scripts/lib/comun.sh
source "$(dirname "$0")/lib/comun.sh"

mkdir -p "$run_dir"
export BACK_PORT="$back_port" FRONT_PORT="$front_port" DB_PORT="$db_port"

# --- db: contenedor Docker (si existe se arranca, si no se crea; los datos se conservan entre arranques) ---
if puerto_ocupado "$db_port"; then
    echo "db ya arrancada"
else
    if docker container inspect "$db_contenedor" >/dev/null 2>&1; then
        docker start "$db_contenedor" >/dev/null
    else
        docker create --name "$db_contenedor" -p "${db_port}:3306" \
            -e MARIADB_RANDOM_ROOT_PASSWORD=1 -e MARIADB_DATABASE=banco \
            -e MARIADB_USER="$db_user" -e MARIADB_PASSWORD="$db_password" "$db_imagen" >/dev/null
        # La marca de desarrollo, que exige reset-database-develop: MariaDB la crea solo si estrena los datos.
        docker cp -q "$raiz/scripts/db-desarrollo/." "$db_contenedor:/docker-entrypoint-initdb.d/"
        docker start "$db_contenedor" >/dev/null
    fi
fi
esperar_db

# --- back: el jar que deja `build` ---
if puerto_ocupado "$back_port"; then
    echo "back ya arrancado"
else
    jar=$(ls "$raiz"/banco/back/target/banco-*.jar 2>/dev/null | grep -v '\.original$' | head -n1 || true)
    [ -n "$jar" ] || { echo "ERROR: no hay jar del back: lanza antes build" >&2; exit 1; }
    setsid java -jar "$jar" >"$run_dir/back.log" 2>&1 </dev/null &
    echo $! >"$run_dir/back.pid"
fi
esperar back "puerto_ocupado $back_port && curl -s -m 3 -o /dev/null $back_url/v3/api-docs" 120

# --- front: ng serve con el proxy de /api al back ---
if puerto_ocupado "$front_port"; then
    echo "front ya arrancado"
else
    (
        cd "$raiz/banco/front"
        setsid pnpm exec ng serve --port "$front_port" --proxy-config proxy.conf.mjs >"$run_dir/front.log" 2>&1 </dev/null &
        echo $! >"$run_dir/front.pid"
    )
fi
esperar front "curl -sf -m 3 -o /dev/null $front_url/" 180
