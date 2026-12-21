const FECHA_ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Pasa una fecha `yyyy-MM-dd` (como la devuelve la API) a `dd/MM/yyyy`.
 * Se hace con el texto y no con `Date`, para que la zona horaria no cambie el día.
 * Si el valor no es una fecha `yyyy-MM-dd`, lo devuelve tal cual.
 */
export function formatearFecha(valor: unknown): string {
  const texto = valor === null || valor === undefined ? '' : String(valor);
  const partes = FECHA_ISO.exec(texto);
  return partes ? `${partes[3]}/${partes[2]}/${partes[1]}` : texto;
}
