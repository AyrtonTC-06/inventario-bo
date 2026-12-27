import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { authApi } from "./authApi";
import { aUsuarioSesion } from "./sesion";
import type { Permiso, PerfilResponse, UsuarioSesion } from "./tipos";
import { ApiError, httpEventos, refrescarTokens } from "../../shared/api/httpClient";
import { tokenStore } from "../../shared/api/tokenStore";
import { useToast } from "../../shared/ui/Toasts";

interface EstadoAuth {
  cargando: boolean;
  usuario: UsuarioSesion | null;
  error: string;
}

interface ValorAuth extends EstadoAuth {
  iniciarSesion: (email: string, password: string) => Promise<void>;
  cerrarSesion: () => Promise<void>;
  /** Vuelve a pedir /me (roles, permisos y foto actualizados). */
  recargarPerfil: () => Promise<void>;
  /** Reemplaza el perfil con uno que ya devolvió el backend (p. ej. tras subir la foto). */
  actualizarPerfil: (perfil: PerfilResponse) => void;
  tienePermiso: (permiso: Permiso) => boolean;
}

const AuthContext = createContext<ValorAuth | null>(null);

const SIN_SESION: EstadoAuth = { cargando: false, usuario: null, error: "" };

export function AuthProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<EstadoAuth>({ cargando: true, usuario: null, error: "" });
  const toast = useToast();

  const actualizarPerfil = useCallback((perfil: PerfilResponse) => {
    setEstado({ cargando: false, usuario: aUsuarioSesion(perfil), error: "" });
  }, []);

  const recargarPerfil = useCallback(async () => {
    actualizarPerfil(await authApi.me());
  }, [actualizarPerfil]);

  // Al abrir la app: el access token no sobrevive a la recarga (vive en memoria),
  // así que si hay un refresh token guardado se pide uno nuevo y se carga el perfil.
  useEffect(() => {
    void (async () => {
      if (!tokenStore.getRefresh() || !(await refrescarTokens())) {
        setEstado(SIN_SESION);
        return;
      }
      try {
        await recargarPerfil();
      } catch (e) {
        setEstado({ ...SIN_SESION, error: e instanceof ApiError && e.status === 0 ? e.message : "" });
      }
    })();
  }, [recargarPerfil]);

  // El httpClient avisa cuando la sesión ya no se puede recuperar (refresh vencido o revocado).
  useEffect(() => {
    const alExpirar = (e: Event) => {
      toast((e as CustomEvent<string>).detail, "error");
      setEstado(SIN_SESION);
    };
    httpEventos.addEventListener("no-autorizado", alExpirar);
    return () => httpEventos.removeEventListener("no-autorizado", alExpirar);
  }, [toast]);

  const iniciarSesion = useCallback(async (email: string, password: string) => {
    tokenStore.guardar(await authApi.login(email, password));
    await recargarPerfil();
  }, [recargarPerfil]);

  const cerrarSesion = useCallback(async () => {
    const refreshToken = tokenStore.getRefresh();
    if (refreshToken) await authApi.logout(refreshToken).catch(() => {});
    tokenStore.limpiar();
    setEstado(SIN_SESION);
  }, []);

  const valor = useMemo<ValorAuth>(() => ({
    ...estado,
    iniciarSesion,
    cerrarSesion,
    recargarPerfil,
    actualizarPerfil,
    tienePermiso: (permiso) => Boolean(estado.usuario?.permisos.includes(permiso)),
  }), [estado, iniciarSesion, cerrarSesion, recargarPerfil, actualizarPerfil]);

  return <AuthContext value={valor}>{children}</AuthContext>;
}

export function useAuth(): ValorAuth {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return contexto;
}

/** Para pantallas dentro de ProtectedRoute: ahí el usuario siempre existe. */
export function useUsuario(): UsuarioSesion {
  const { usuario } = useAuth();
  if (!usuario) throw new Error("useUsuario solo se usa en pantallas con sesión iniciada");
  return usuario;
}
