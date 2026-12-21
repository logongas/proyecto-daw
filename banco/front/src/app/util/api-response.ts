import { ResultMessage } from './result-message';

/** El envoltorio de toda respuesta de la API, también de las de error (en un error, `data` es `null`). */
export interface ApiResponse<T> {
  data: T;
  messages: ResultMessage[];
}
