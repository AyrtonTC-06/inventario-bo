import { useEffect } from "react";
import { useAuth } from "./AuthContext";

/**
 * Al cambiar de módulo (ruta) se recarga el perfil: así un cambio de roles o de foto
 * se refleja sin cerrar sesión. Si la sesión ya no es válida, el httpClient avisa y se vuelve al login.
 */
export function useRefrescarPerfilAlNavegar(ruta: string): void {
  const { recargarPerfil } = useAuth();
  useEffect(() => {
    recargarPerfil().catch(() => {});
  }, [ruta, recargarPerfil]);
}
