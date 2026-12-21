/**
 * Un solo modelo para leer y para guardar (ver ADR-03 de crud/ADR.md).
 * El `id` y los campos calculados (`fechaAlta`) son opcionales: solo vienen de la API.
 */
export interface Producto {
  id?: number;
  nombre: string;
  descripcion: string;
  fechaAlta?: string;
}
