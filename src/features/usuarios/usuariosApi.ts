import { http, query } from "../../shared/api/httpClient";
import { aPagina, paramsPagina, type PagedModel, type Pagina } from "../../shared/api/paginacion";
import type { Permiso } from "../auth/tipos";

/** UsuarioResponse de auth-service. */
export interface Usuario {
  id: number;
  email: string;
  nombre: string;
  fotoPerfilUrl: string | null;
  activo: boolean;
  roles: string[];
  fechaCreacion: string;
}

/** RolResponse de auth-service. */
export interface Rol {
  nombre: string;
  descripcion: string | null;
  permisos: Permiso[];
}

export interface CrearUsuarioRequest {
  email: string;
  nombre: string;
  password: string;
  roles: string[];
}

export const usuariosApi = {
  listar: async (pagina = 1, tamano = 10): Promise<Pagina<Usuario>> =>
    aPagina(await http.get<PagedModel<Usuario>>(`/usuarios${query(paramsPagina(pagina, tamano, "id"))}`)),
  crear: (datos: CrearUsuarioRequest) => http.post<Usuario>("/usuarios", datos, { textoCarga: "Creando usuario" }),
  actualizarRoles: (id: number, roles: string[]) => http.put<Usuario>(`/usuarios/${id}/roles`, { roles }, { textoCarga: "Guardando" }),
  cambiarEstado: (id: number, activo: boolean) => http.patch<Usuario>(`/usuarios/${id}/estado`, { activo }, { textoCarga: "Guardando" }),
  roles: () => http.get<Rol[]>("/roles"),
};
