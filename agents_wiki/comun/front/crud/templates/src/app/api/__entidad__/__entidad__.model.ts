/**
 * Un solo modelo para leer y para guardar (ver ADR-03 de crud/ADR.md).
 * El `id` y los campos calculados (`fechaAlta`) son opcionales: solo vienen de la API.
 * CAMPOS: los campos de solo escritura (una contraseña) también son opcionales: solo se mandan, la API nunca los devuelve.
 */
export interface __Entidad__ {
  id?: number;
  // CAMPOS: un campo por cada campo de la entidad (se repite)
  nombre: string;
  // CAMPOS: los campos de solo escritura, opcionales (se repite)
  // CAMPOS: los campos calculados, que solo vienen de la API, son opcionales (se repite)
  fechaAlta?: string;
}
