/**
 * Un solo modelo para leer y para guardar (ver ADR-03 de crud/ADR.md).
 * El `id` y los campos calculados (`fechaAlta`) son opcionales: solo vienen de la API.
 */
export interface __Entidad__ {
  id?: number;
  // CAMPOS: un campo por cada campo de la entidad (se repite)
  nombre: string;
  // CAMPOS: los campos calculados, que solo vienen de la API, son opcionales (se repite)
  fechaAlta?: string;
}
