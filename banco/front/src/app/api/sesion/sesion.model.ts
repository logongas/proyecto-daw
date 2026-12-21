/** Quién está conectado (lo que devuelve `GET /api/Sesion`). */
export interface Sesion {
  tipoUsuario: string;
  idUsuario: number;
  nombre: string;
  apellidos: string;
}

/** Lo que se manda para entrar (`POST /api/Sesion`). */
export interface Credenciales {
  email: string;
  contrasena: string;
}
