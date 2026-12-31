#!/usr/bin/env bash
# Explica el proyecto y las recetas (es lo que sale con `just` a secas).
set -euo pipefail
# shellcheck source=scripts/lib/comun.sh
source "$(dirname "$0")/lib/comun.sh"

cat <<'TXT'
Fichero .env (opcional, en la raíz; no se sube a git)
  BACK_PORT   Puerto del back.   Por defecto 8080.
  FRONT_PORT  Puerto del front.  Por defecto 4200.
  DB_PORT     Puerto de la BD.   Por defecto 3306.
  ENTORNO     Con el valor desarrollo, reset-database-develop puede borrar la BD. Por defecto, sin valor:
              no se puede borrar. En producción no se pone.
Si no existe el .env, o falta una variable, se usa su valor por defecto.
TXT
echo "Valores actuales: BACK_PORT=$back_port  FRONT_PORT=$front_port  DB_PORT=$db_port  ENTORNO=${ENTORNO:-}  (.env: $([ -f .env ] && echo existe || echo no existe))"
just --list
