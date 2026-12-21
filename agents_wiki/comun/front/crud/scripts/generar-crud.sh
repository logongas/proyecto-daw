#!/usr/bin/env bash
# Genera los ficheros de un CRUD nuevo a partir de ../templates, sustituyendo los huecos.
#
# Uso: generar-crud.sh <carpeta src/app> <Entidad> <entidad> <entidadCamel> <entidades> <EntidadesPascal> \
#                      "<Entidades>" "<nueva entidad>" "<editar entidad>" <icono>
# Ejemplo:
#   generar-crud.sh <aplicacion>/front/src/app LineaPedido linea-pedido lineaPedido lineas-pedido LineasPedido \
#                   "Líneas de pedido" "Nueva línea de pedido" "Editar línea de pedido" list_alt
#
# Solo crea api/<entidad>/ y features/<entidad>/ (lo común, util/, shared/ui/ y api/api.ts, tiene que existir ya).
# Si esas carpetas existen, sobrescribe los ficheros que tengan el mismo nombre (se hace con las páginas provisionales).
# Al acabar lista los marcadores CAMPOS que quedan por rellenar: hay que resolverlos y borrarlos todos.
set -euo pipefail

if [ "$#" -ne 10 ]; then
  sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'
  exit 2
fi

AQUI="$(cd "$(dirname "$0")" && pwd)"
DESTINO="$1"; ENTIDAD_PASCAL="$2"; ENTIDAD="$3"; CAMEL="$4"; URL="$5"; PLURAL_PASCAL="$6"
TITULO="$7"; NUEVA="$8"; EDITAR="$9"; ICONO="${10}"

[ -d "$DESTINO" ] || { echo "No existe la carpeta $DESTINO" >&2; exit 1; }
for comun in util/formulario.ts util/result-message.ts util/api-response.ts api/api.ts \
             shared/ui/dialogos/confirmacion/confirmacion-service.ts shared/ui/componentes/recurso/recurso.ts; do
  [ -f "$DESTINO/$comun" ] || { echo "Falta $DESTINO/$comun: copiar antes lo común de examples/base/" >&2; exit 1; }
done
grep -q "type ModoFormulario" "$DESTINO/util/formulario.ts" \
  || { echo "Falta ModoFormulario en $DESTINO/util/formulario.ts: copiarlo de examples/base/" >&2; exit 1; }
grep -q "function validarFormulario" "$DESTINO/util/formulario.ts" \
  || { echo "Falta validarFormulario en $DESTINO/util/formulario.ts: copiarlo de examples/base/" >&2; exit 1; }

escapar() { printf '%s' "$1" | sed -e 's/[\\|&]/\\&/g'; }

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
cp -r "$AQUI/../templates/src/app/." "$TMP/"

# Nombres de ficheros y carpetas (de dentro a fuera)
find "$TMP" -depth -name '*__entidad__*' | while read -r ruta; do
  mv "$ruta" "$(dirname "$ruta")/$(basename "$ruta" | sed "s/__entidad__/$ENTIDAD/g")"
done

# Contenido. El orden importa: los huecos más largos primero.
find "$TMP" -type f -print0 | xargs -0 sed -i \
  -e "s|__EntidadesPascal__|$(escapar "$PLURAL_PASCAL")|g" \
  -e "s|__nueva_entidad__|$(escapar "$NUEVA")|g" \
  -e "s|__editar_entidad__|$(escapar "$EDITAR")|g" \
  -e "s|__Entidades__|$(escapar "$TITULO")|g" \
  -e "s|__entidades__|$(escapar "$URL")|g" \
  -e "s|__entidadCamel__|$(escapar "$CAMEL")|g" \
  -e "s|__icono__|$(escapar "$ICONO")|g" \
  -e "s|__Entidad__|$(escapar "$ENTIDAD_PASCAL")|g" \
  -e "s|__entidad__|$(escapar "$ENTIDAD")|g"

cp -r "$TMP/." "$DESTINO/"

echo "Generado en $DESTINO:"
(cd "$TMP" && find . -type f | sort | sed 's|^\./|  |')
echo
echo "Marcadores CAMPOS por resolver (hay que rellenarlos y borrarlos):"
grep -rn "CAMPOS" "$DESTINO/api/$ENTIDAD" "$DESTINO/features/$ENTIDAD" || true
echo
echo "Huecos sin sustituir (tiene que salir vacío):"
grep -rn "__[A-Za-z_]*__" "$DESTINO/api/$ENTIDAD" "$DESTINO/features/$ENTIDAD" || true
echo
echo "Falta registrar la ruta, como hija del marco en app.routes.ts:"
cat <<RUTA
  {
    path: '$URL',
    loadChildren: () => import('./features/$ENTIDAD/paginas/$ENTIDAD.routes').then((m) => m.routes),
  },
RUTA
