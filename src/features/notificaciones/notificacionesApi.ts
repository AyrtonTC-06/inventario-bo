import { http, query } from "../../shared/api/httpClient";
import { aPagina, paramsPagina, type PagedModel, type Pagina } from "../../shared/api/paginacion";

/** NotificacionResponse de notificacion-service (MongoDB, alimentado por RabbitMQ). */
export interface Notificacion {
  id: string;
  tipo: "STOCK_BAJO_MINIMO";
  productoId: number;
  mensaje: string;
  cantidadActual: number;
  stockMinimo: number;
  fechaEvento: string;
  fechaRecepcion: string;
}

export const notificacionesApi = {
  listar: async (pagina = 1, tamano = 10): Promise<Pagina<Notificacion>> =>
    aPagina(await http.get<PagedModel<Notificacion>>(`/notificaciones${query(paramsPagina(pagina, tamano))}`)),
};
