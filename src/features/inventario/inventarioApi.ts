import { http, query } from "../../shared/api/httpClient";
import { aPagina, paramsPagina, type PagedModel, type Pagina } from "../../shared/api/paginacion";

/** InventarioResponse de inventario-service. */
export interface Inventario {
  id: number;
  productoId: number;
  cantidad: number;
  stockMinimo: number;
  bajoMinimo: boolean;
  version: number;
  fechaCreacion: string;
  fechaActualizacion: string;
}

export interface InventarioRequest {
  productoId: number;
  cantidadInicial: number;
  stockMinimo: number;
}

export type TipoMovimiento = "ENTRADA" | "SALIDA";
export type EstadoMovimiento = "PENDIENTE" | "COMPLETADO" | "FALLIDO";

/** MovimientoResponse de movimiento-service. */
export interface Movimiento {
  id: number;
  productoId: number;
  tipo: TipoMovimiento;
  cantidad: number;
  motivo: string | null;
  estado: EstadoMovimiento;
  detalleError: string | null;
  fechaCreacion: string;
}

export interface MovimientoRequest {
  productoId: number;
  tipo: TipoMovimiento;
  cantidad: number;
  motivo?: string;
}

export const inventarioApi = {
  listar: async (pagina = 1, tamano = 10): Promise<Pagina<Inventario>> =>
    aPagina(await http.get<PagedModel<Inventario>>(`/inventario${query(paramsPagina(pagina, tamano))}`)),
  bajoMinimo: () => http.get<Inventario[]>("/inventario/bajo-minimo"),
  crear: (datos: InventarioRequest) => http.post<Inventario>("/inventario", datos, { textoCarga: "Registrando inventario" }),
  actualizarStockMinimo: (productoId: number, stockMinimo: number) =>
    http.put<Inventario>(`/inventario/producto/${productoId}/stock-minimo`, { stockMinimo }, { textoCarga: "Guardando" }),
};

export const movimientosApi = {
  /**
   * Registra una entrada o salida. movimiento-service orquesta la Saga contra inventario-service:
   * si el stock no alcanza responde 422 con el movimiento en estado FALLIDO (ver ApiError.cuerpo).
   */
  registrar: (datos: MovimientoRequest) => http.post<Movimiento>("/movimientos", datos, { textoCarga: "Registrando movimiento" }),
  historial: async (productoId: number, pagina = 1): Promise<Pagina<Movimiento>> =>
    aPagina(await http.get<PagedModel<Movimiento>>(`/movimientos/producto/${productoId}${query(paramsPagina(pagina, 8, "fechaCreacion,desc"))}`)),
};
