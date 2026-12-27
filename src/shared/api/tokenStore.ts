// Dónde vive cada token:
// - Access token: SOLO en memoria. Se pierde al recargar la página y se recupera con el refresh.
// - Refresh token: en localStorage, para que la sesión sobreviva a recargas y pestañas nuevas.
const CLAVE_REFRESH = "inventario.refreshToken";

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

let accessToken: string | null = null;

export const tokenStore = {
  getAccess: (): string | null => accessToken,
  getRefresh: (): string | null => localStorage.getItem(CLAVE_REFRESH),
  guardar(tokens: Tokens): void {
    accessToken = tokens.accessToken;
    localStorage.setItem(CLAVE_REFRESH, tokens.refreshToken);
  },
  limpiar(): void {
    accessToken = null;
    localStorage.removeItem(CLAVE_REFRESH);
  },
};
