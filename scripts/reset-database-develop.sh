#!/usr/bin/env bash
# Borra TODOS los datos de la base de datos y la deja como recién creada, solo si es la de desarrollo.
# exigir_bd_desarrollo va siempre antes de borrar, y no se quita ni se relaja para que la receta pase.
set -euo pipefail
# shellcheck source=scripts/lib/comun.sh
source "$(dirname "$0")/lib/comun.sh"

if puerto_ocupado "$back_port"; then
    echo "La app está arrancada: lanza antes stop" >&2
    exit 1
fi
# Antes de arrancar nada; exigir_bd_desarrollo lo vuelve a comprobar.
entorno_desarrollo || { echo "ERROR: no se borra nada: el .env no tiene ENTORNO=desarrollo" >&2; exit 1; }

if ! puerto_ocupado "$db_port"; then
    if ! docker container inspect "$db_contenedor" >/dev/null 2>&1; then
        docker info >/dev/null   # si lo que falla es Docker, sale aquí con su error
        echo "La base de datos aún no existe: no hay nada que borrar (la crea start)"
        exit 0
    fi
    # Estaba parada: se arranca y, pase lo que pase, se vuelve a dejar parada.
    trap 'docker stop "$db_contenedor" >/dev/null' EXIT
    docker start "$db_contenedor" >/dev/null
    esperar_db
fi

exigir_bd_desarrollo

# Las tablas y los datos iniciales los pone Flyway.
db_sql "drop database if exists banco; create database banco"
echo "Base de datos borrada: el siguiente start crea las tablas y los datos iniciales"
