import { ResultMessage } from '../util/result-message';

/** Todas las rutas del back empiezan por `/api`. */
export const API_BASE_URL = '/api';

/** Monta la URL de un recurso: `apiUrl('Producto', 7)` → `/api/Producto/7`. */
export function apiUrl(recurso: string, id?: number | string): string {
  return id === undefined ? `${API_BASE_URL}/${recurso}` : `${API_BASE_URL}/${recurso}/${id}`;
}

/**
 * Saca los `ResultMessage` de una respuesta de error (el `error` de un `HttpErrorResponse`).
 * Si no trae el envoltorio (por ejemplo, el back está parado), devuelve un error global genérico.
 */
export function mensajesError(error: { error?: unknown } | null | undefined): ResultMessage[] {
  const cuerpo = error?.error as { messages?: unknown } | null | undefined;
  if (cuerpo && Array.isArray(cuerpo.messages) && cuerpo.messages.length > 0) {
    return cuerpo.messages as ResultMessage[];
  }
  return [{ severity: 'ERROR', code: 'ERROR_DE_RED', message: 'No se ha podido conectar con el servidor' }];
}
