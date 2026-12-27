/** Permisos que emite auth-service en el claim "permisos" del JWT (ver DataInitializer). */
export type Permiso =
  | "producto:leer"
  | "producto:escribir"
  | "inventario:leer"
  | "inventario:escribir"
  | "movimiento:leer"
  | "movimiento:registrar"
  | "notificacion:leer"
  | "usuario:gestionar";

/** Respuesta de POST /api/auth/login y /api/auth/refresh (TokenResponse). */
export interface TokenResponse {
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: number;
  refreshToken: string;
}

/** Respuesta de GET /api/auth/me (PerfilResponse). */
export interface PerfilResponse {
  id: number;
  email: string;
  nombre: string;
  fotoPerfilUrl: string | null;
  roles: string[];
  permisos: Permiso[];
}

/** Usuario de la sesión, tal como lo usan las pantallas del BO. */
export interface UsuarioSesion extends PerfilResponse {
  /** Nombre legible del rol principal (ej. "Administrador"). */
  rol: string;
  esAdmin: boolean;
}
