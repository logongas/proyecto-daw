#!/usr/bin/env bash
# Para todos los servicios.
set -euo pipefail
# shellcheck source=scripts/lib/comun.sh
source "$(dirname "$0")/lib/comun.sh"

# Cada servicio se lanzó con setsid: su pid es el de su grupo, y se paran el proceso y sus hijos.
parar() {
    local nombre="$1" pidfile="$run_dir/$1.pid" i
    if pid_vivo "$pidfile"; then
        local pid; pid=$(cat "$pidfile")
        kill -- "-$pid" 2>/dev/null || kill "$pid" 2>/dev/null || true
        for ((i = 0; i < 30; i++)); do kill -0 "$pid" 2>/dev/null || break; sleep 1; done
        kill -9 -- "-$pid" 2>/dev/null || true
        echo "$nombre parado"
    fi
    rm -f "$pidfile"
}

parar front
parar back
if docker container inspect "$db_contenedor" >/dev/null 2>&1; then
    docker stop "$db_contenedor" >/dev/null && echo "db parada"
fi
