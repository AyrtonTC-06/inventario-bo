import { useMemo } from "react";
import { useCarga } from "../../shared/hooks/useCarga";
import { productosApi, type Producto } from "./productosApi";

/**
 * Inventario, movimientos y alertas solo guardan el productoId (cada microservicio es dueño de sus datos).
 * Este hook trae el catálogo una vez y permite mostrar el nombre del producto: es "composición en el cliente".
 * Con miles de productos convendría un endpoint agregador (BFF) en el backend.
 */
export function useCatalogo() {
  const { datos, cargando } = useCarga(() => productosApi.todos());
  const porId = useMemo(() => new Map<number, Producto>((datos ?? []).map((p) => [p.id, p])), [datos]);

  const nombreDe = (productoId: number): string => porId.get(productoId)?.nombre ?? `Producto #${productoId}`;
  const skuDe = (productoId: number): string => porId.get(productoId)?.sku ?? "";

  return { productos: datos ?? [], cargando, nombreDe, skuDe };
}
