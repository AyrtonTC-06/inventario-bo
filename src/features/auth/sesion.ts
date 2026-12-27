import type { PerfilResponse, UsuarioSesion } from "./tipos";

// Traduce el perfil del backend (PerfilResponse de auth-service) a la forma que usa el BO.
// Capa anticorrupción: si el backend cambia, solo se toca este archivo.

export const NOMBRES_ROL: Record<string, string> = {
  ADMIN: "Administrador",
  ALMACENERO: "Almacenero",
  CONSULTA: "Consulta",
};

export const nombreRol = (rol: string): string => NOMBRES_ROL[rol] ?? rol;

export function aUsuarioSesion(perfil: PerfilResponse): UsuarioSesion {
  const rolPrincipal = perfil.roles[0] ?? "";
  return {
    ...perfil,
    rol: nombreRol(rolPrincipal),
    esAdmin: perfil.roles.includes("ADMIN"),
  };
}
