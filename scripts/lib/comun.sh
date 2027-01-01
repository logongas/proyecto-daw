# shellcheck shell=bash
# Código común de los scripts que lanza el justfile. Se carga con `source`, no se ejecuta.
# Las variables (back_port, front_port, db_port...) las exporta el justfile (`set export`).

: "${back_port:?Lanza el script con just, que exporta las variables}"
: "${front_port:?Lanza el script con just, que exporta las variables}"
: "${db_port:?Lanza el script con just, que exporta las variables}"

# Datos de los servicios (los de la plantilla; cada proyecto pone los suyos).
back_url="http://localhost:${back_port}"
front_url="http://localhost:${front_port}"
db_url="jdbc:mariadb://localhost:${db_port}/banco"
db_user="banco"
db_password="banco"

# Sale con 0 si alguien escucha en el puerto $1.
# Con `ss` si está y funciona; si no (Git Bash en Windows no lo tiene), intenta conectarse con /dev/tcp de bash.
puerto_ocupado() {
    local salida
    if salida=$(ss -Hltn "sport = :$1" 2>/dev/null); then
        [ -n "$salida" ]
    else
        (exec 3<>"/dev/tcp/localhost/$1") 2>/dev/null
    fi
}

# Sale del script con error si la app no está arrancada.
exigir_app_arrancada() {
    puerto_ocupado "$back_port" || { echo "La app no está arrancada: lanza antes start" >&2; exit 1; }
}

# Sale con 0 si el .env de la raíz dice que esta máquina es de desarrollo. Sin la variable, no lo es.
entorno_desarrollo() { [ "${ENTORNO:-}" = "desarrollo" ]; }

# Sale del script con error si no es seguro que la base de datos es la de desarrollo. En la duda, no se borra.
# 1. El .env de esta máquina dice que es de desarrollo.
# 2. db_url apunta a esta máquina, sin más servidores ni parámetros (que podrían cambiar el servidor).
# 3. El contenedor del que se borra es el de db_url.
exigir_bd_desarrollo() {
    if ! entorno_desarrollo; then
        echo "ERROR: no se borra nada: el .env no tiene ENTORNO=desarrollo" >&2
        exit 1
    fi
    local local_re='^(jdbc:)?[a-z0-9+]+://(localhost|127\.0\.0\.1|\[::1\])(:[0-9]+)?/[A-Za-z0-9_-]+$'
    if ! [[ "$db_url" =~ $local_re ]]; then
        echo "ERROR: no se borra nada: $db_url no es una base de datos de esta máquina" >&2
        exit 1
    fi
    if ! db_contenedor_en_puerto; then
        echo "ERROR: no se borra nada: el contenedor $db_contenedor no es el de $db_url" >&2
        exit 1
    fi
}

# Para los scripts que aún no tienen código: falla, para que una receta vacía nunca parezca que pasa.
sin_implementar() {
    echo "ERROR: $(basename "$0") no está implementado" >&2
    exit 1
}

# JSON de los servicios, en una línea: es el formato del contrato, no se cambia (ver use-just.md).
# Recibe `running` (true o false) de back, front y db.
servicios_json() {
    local rb=",\"running\":$1" rf=",\"running\":$2" rd=",\"running\":$3"
    printf '{"services":{"back":{"url":"%s"%s},"front":{"url":"%s"%s},"db":{"url":"%s","user":"%s","password":"%s"%s}}}\n' \
        "$back_url" "$rb" "$front_url" "$rf" "$db_url" "$db_user" "$db_password" "$rd"
}

# --- Propio del banco ---
raiz="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
run_dir="$raiz/.run"
# Cada copia del proyecto (worktree) tiene su propia base de datos: el nombre lleva el número de issue, si la carpeta
# es issue_<número>_..., para no heredar la de otro issue que usó el mismo puerto, y el puerto, para que al cambiar
# DB_PORT no se arranque el contenedor que publica en el antiguo.
db_issue=""
if [[ "$(basename "$raiz")" =~ ^issue_([0-9]+)(_|$) ]]; then db_issue="-issue-${BASH_REMATCH[1]}"; fi
db_contenedor="proyecto-daw-banco-db${db_issue}-${db_port}"
db_imagen="mariadb:11"

# Stylelint y sus reglas, que son los mismos para el front de todas las aplicaciones.
stylelint_dir="$raiz/comun/front/stylelint"

# Instala las dependencias del pnpm-lock.yaml de la carpeta actual (un front o stylelint_dir). No pregunta nada.
instalar_pnpm() { pnpm install --frozen-lockfile --config.confirmModulesPurge=false; }

# Ejecuta la sentencia SQL $1 en la base de datos del contenedor, sin cabeceras.
db_sql() { docker exec "$db_contenedor" mariadb -u"$db_user" -p"$db_password" -N -B -e "$1"; }

# Sale con 0 si el contenedor publica MariaDB en db_port: que el servidor de db_url y el de db_sql son el mismo.
db_contenedor_en_puerto() {
    local puerto
    puerto=$(docker container inspect -f '{{(index (index .HostConfig.PortBindings "3306/tcp") 0).HostPort}}' "$db_contenedor" 2>/dev/null) || return 1
    [ "$puerto" = "$db_port" ]
}

# Espera a que MariaDB acepte consultas.
esperar_db() { esperar db "db_sql 'use banco; select 1' >/dev/null 2>&1" 90; }

# Sale con 0 si el proceso con el pid guardado en $1 sigue vivo.
pid_vivo() { [ -f "$1" ] && kill -0 "$(cat "$1")" 2>/dev/null; }

# Espera (hasta $3 segundos) a que se cumpla la orden $2; $1 es el nombre del servicio para el mensaje.
esperar() {
    local nombre="$1" orden="$2" segundos="$3" i
    for ((i = 0; i < segundos; i++)); do
        if eval "$orden"; then echo "$nombre listo"; return 0; fi
        sleep 1
    done
    echo "ERROR: $nombre no responde tras ${segundos}s (mira .run/)" >&2
    return 1
}
