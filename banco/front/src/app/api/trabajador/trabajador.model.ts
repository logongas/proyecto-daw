/**
 * Un solo modelo para leer y para guardar (ver ADR-03 de crud/ADR.md).
 * El `id` y los campos calculados (`fechaAlta`) son opcionales: solo vienen de la API.
 * La `contrasena` solo se manda: la API nunca la devuelve.
 */
export interface Trabajador {
  id?: number;
  nombre: string;
  apellidos: string;
  dni: string;
  email: string;
  contrasena?: string;
  fechaAlta?: string;
}
