import { http, query } from "../../shared/api/httpClient";
import { aPagina, paramsPagina, type PagedModel, type Pagina } from "../../shared/api/paginacion";

/** ProductoResponse de producto-service. */
export interface Producto {
  id: number;
  sku: string;
  nombre: string;
  descripcion: string | null;
  precio: number;
  unidadMedida: string;
  activo: boolean;
  categoriaId: number;
  categoriaNombre: string;
  fechaCreacion: string;
  fechaActualizacion: string;
}

/** ProductoRequest de producto-service. */
export interface ProductoRequest {
  sku: string;
  nombre: string;
  descripcion?: string;
  precio: number;
  unidadMedida: string;
  categoriaId: number;
}

export interface Categoria {
  id: number;
  nombre: string;
  descripcion: string | null;
}

export interface CategoriaRequest {
  nombre: string;
  descripcion?: string;
}

export interface FiltrosProductos {
  pagina?: number;
  tamano?: number;
  buscar?: string;
  categoriaId?: number;
}

export const productosApi = {
  /**
   * producto-service expone tres listados distintos (todos, por nombre, por categoría) y no permite combinarlos:
   * si hay texto se busca por nombre; si no, se filtra por categoría.
   */
  listar: async ({ pagina = 1, tamano = 10, buscar, categoriaId }: FiltrosProductos = {}): Promise<Pagina<Producto>> => {
    const params = paramsPagina(pagina, tamano, "nombre");
    const ruta = buscar
      ? `/productos/buscar${query({ nombre: buscar, ...params })}`
      : categoriaId
        ? `/productos/categoria/${categoriaId}${query(params)}`
        : `/productos${query(params)}`;
    return aPagina(await http.get<PagedModel<Producto>>(ruta, { silenciosa: Boolean(buscar) }));
  },
  /** Catálogo completo para cruzar nombres (inventario y alertas solo guardan el productoId). */
  todos: async (): Promise<Producto[]> =>
    (await http.get<PagedModel<Producto>>(`/productos${query(paramsPagina(1, 1000, "nombre"))}`, { silenciosa: true })).content,
  crear: (datos: ProductoRequest) => http.post<Producto>("/productos", datos, { textoCarga: "Guardando" }),
  actualizar: (id: number, datos: ProductoRequest) => http.put<Producto>(`/productos/${id}`, datos, { textoCarga: "Guardando" }),
  eliminar: (id: number) => http.delete(`/productos/${id}`, { textoCarga: "Eliminando" }),
};

export const categoriasApi = {
  listar: () => http.get<Categoria[]>("/categorias"),
  crear: (datos: CategoriaRequest) => http.post<Categoria>("/categorias", datos, { textoCarga: "Guardando" }),
  actualizar: (id: number, datos: CategoriaRequest) => http.put<Categoria>(`/categorias/${id}`, datos, { textoCarga: "Guardando" }),
};
