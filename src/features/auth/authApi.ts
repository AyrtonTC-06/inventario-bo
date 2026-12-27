import { http } from "../../shared/api/httpClient";
import type { PerfilResponse, TokenResponse } from "./tipos";

export const authApi = {
  login: (email: string, password: string) =>
    http.post<TokenResponse>("/auth/login", { email, password }, { textoCarga: "Ingresando" }),
  logout: (refreshToken: string) =>
    http.post<void>("/auth/logout", { refreshToken }, { textoCarga: "Cerrando sesión" }),
  me: () => http.get<PerfilResponse>("/auth/me", { silenciosa: true }),
  /** El nombre "archivo" debe coincidir con @RequestParam("archivo") de AuthController. */
  cambiarFoto: (archivo: File) => {
    const datos = new FormData();
    datos.append("archivo", archivo);
    return http.put<PerfilResponse>("/auth/me/foto", datos, { textoCarga: "Subiendo foto" });
  },
};
