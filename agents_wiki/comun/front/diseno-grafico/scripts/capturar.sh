#!/usr/bin/env bash
# Uso: capturar.sh [nombre]
# Compila imagenes.scss en assets/imagenes.css y captura el elemento #captura de
# cada assets/*.html (o solo de assets/<nombre>.html) en assets/<nombre>.png, a
# doble resolución. La cabecera de esos HTML y las clases i-* están en
# imagenes.scss. Usa sass y Playwright del front de una aplicación (FRONT=ruta,
# por defecto banco/front). Necesita red para las letras de Google Fonts.
set -euo pipefail

error() {
  echo "capturar.sh: $*" >&2
  exit 1
}

scripts="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
assets="$(cd "$scripts/.." && pwd)/assets"
raiz="$(cd "$scripts/../../../../.." && pwd)"

front="${FRONT:-$raiz/banco/front}"
[[ -d "$front" ]] || front="$raiz/$front"
[[ -d "$front" ]] || error "no existe el front ${FRONT:-banco/front}"
front="$(cd "$front" && pwd)"

command -v node >/dev/null || error "falta node"
sass=""
for candidato in "$front"/node_modules/.pnpm/sass@*/node_modules/sass/sass.js; do
  [[ -f "$candidato" ]] && sass="$candidato"
done
[[ -n "$sass" ]] || error "falta sass en $front/node_modules: instala las dependencias (just setup)"
[[ -d "$front/node_modules/@playwright/test" ]] ||
  error "falta @playwright/test en $front/node_modules: instala las dependencias (just setup)"

mkdir -p "$assets"
htmls=()
if [[ $# -gt 0 ]]; then
  nombre="$(basename "$1" .html)"
  [[ -f "$assets/$nombre.html" ]] || error "no existe $assets/$nombre.html"
  htmls=("$assets/$nombre.html")
else
  for html in "$assets"/*.html; do
    [[ -f "$html" ]] && htmls+=("$html")
  done
fi

node "$sass" --no-source-map "$scripts/imagenes.scss" "$assets/imagenes.css"

if [[ ${#htmls[@]} -eq 0 ]]; then
  echo "Compilado imagenes.css. No hay ningún HTML que capturar."
  exit 0
fi

FRONT_DIR="$front" node - "${htmls[@]}" <<'JS'
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const front = process.env.FRONT_DIR;
const { chromium } = require(`${front}/node_modules/@playwright/test`);

async function capturar(pagina, html) {
  await pagina.goto(pathToFileURL(html).href, { waitUntil: 'load' });
  const faltan = await pagina.evaluate(async () => {
    await document.fonts.ready;
    const cargada = (familia) =>
      [...document.fonts].some(
        (f) => f.family.replaceAll('"', '') === familia && f.status === 'loaded',
      );
    const familias = ['Inter'];
    if (document.querySelector('.material-symbols-outlined')) {
      familias.push('Material Symbols Outlined');
    }
    return familias.filter((familia) => !cargada(familia));
  });
  if (faltan.length) {
    throw new Error(`no se ha cargado la letra ${faltan.join(' ni ')} (¿cabecera o red?)`);
  }
  const captura = pagina.locator('#captura');
  if ((await captura.count()) !== 1) throw new Error('tiene que haber un elemento #captura');
  const png = html.replace(/\.html$/, '.png');
  await captura.screenshot({ path: png, animations: 'disabled' });
  console.log(png);
}

(async () => {
  if (!fs.existsSync(chromium.executablePath())) {
    throw new Error(
      `falta Chromium: ejecuta ${front}/node_modules/.bin/playwright install --with-deps chromium`,
    );
  }
  const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
  const navegador = await chromium.launch(proxy ? { proxy: { server: proxy } } : {});
  try {
    const pagina = await navegador.newPage({
      viewport: { width: 1600, height: 1000 },
      deviceScaleFactor: 2,
    });
    for (const html of process.argv.slice(2)) {
      await capturar(pagina, html).catch((e) => {
        throw new Error(`${html}: ${e.message}`);
      });
    }
  } finally {
    await navegador.close();
  }
})().catch((e) => {
  console.error(`capturar.sh: ${e.message}`);
  process.exit(1);
});
JS
