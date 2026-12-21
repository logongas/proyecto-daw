/** Un mensaje sobre el resultado de una operación: el `ResultMessage` de la API (ver `comun/api.md`). */
export interface ResultMessage {
  message: string;
  /** Si falta, es `ERROR`. */
  severity?: 'ERROR' | 'WARNING' | 'INFO';
  field?: string;
  label?: string;
  code?: string;
  /** Solo en el mensaje de un `500`. */
  stacktrace?: string;
}
