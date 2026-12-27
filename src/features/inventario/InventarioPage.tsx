import { useState } from "react";
import { Boxes, History, SlidersHorizontal } from "lucide-react";
import { inventarioApi, type Inventario } from "./inventarioApi";
import { MovimientoForm } from "./MovimientoForm";
import { HistorialModal } from "./HistorialModal";
import { StockMinimoModal } from "./StockMinimoModal";
import { useCatalogo } from "../productos/useCatalogo";
import { useAuth } from "../auth/AuthContext";
import type { Pagina } from "../../shared/api/paginacion";
import { useCarga } from "../../shared/hooks/useCarga";
import { Encabezado } from "../../shared/ui/Encabezado";
import { Exportar } from "../../shared/ui/Exportar";
import { Accion } from "../../shared/ui/Boton";
import { Campo } from "../../shared/ui/Campo";
import { Cargando } from "../../shared/ui/Cargando";
import { Insignia } from "../../shared/ui/Insignia";
import { NivelStock } from "../../shared/ui/NivelStock";
import { Paginacion } from "../../shared/ui/Paginacion";
import { Vacio } from "../../shared/ui/Vacio";
import { useToast } from "../../shared/ui/Toasts";
import type { Columna } from "../../shared/utils/exportar";
import { todasLasPaginas } from "../../shared/api/paginacion";

type Vista = "todos" | "bajo-minimo";

/** /inventario/bajo-minimo devuelve una lista: se presenta como una sola página para reutilizar la tabla. */
const unaPagina = (items: Inventario[]): Pagina<Inventario> => ({ items, pagina: 1, paginas: 1, total: items.length });

export default function InventarioPage() {
  const { tienePermiso } = useAuth();
  const catalogo = useCatalogo();
  const [filtros, setFiltros] = useState<{ vista: Vista; pagina: number }>({ vista: "todos", pagina: 1 });
  const { datos, cargando, error, recargar } = useCarga(
    async () => (filtros.vista === "todos" ? inventarioApi.listar(filtros.pagina) : unaPagina(await inventarioApi.bajoMinimo())),
    [filtros.vista, filtros.pagina],
  );
  const [historial, setHistorial] = useState<Inventario | null>(null);
  const [minimo, setMinimo] = useState<Inventario | null>(null);
  const toast = useToast();

  const columnas: Columna<Inventario>[] = [
    { titulo: "Producto", valor: (i) => catalogo.nombreDe(i.productoId) },
    { titulo: "SKU", valor: (i) => catalogo.skuDe(i.productoId) },
    { titulo: "Stock", valor: (i) => i.cantidad, tipo: "numero" },
    { titulo: "Stock mínimo", valor: (i) => i.stockMinimo, tipo: "numero" },
    { titulo: "Estado", valor: (i) => (i.cantidad === 0 ? "Agotado" : i.bajoMinimo ? "Bajo mínimo" : "OK") },
  ];

  return (
    <>
      <Encabezado icono={Boxes} titulo="Inventario" descripcion="Stock por producto (inventario-service) y movimientos (movimiento-service)." />
      <div className="columnas">
        {tienePermiso("movimiento:registrar") && <MovimientoForm onRegistrado={recargar} />}
        <section className="panel">
          <div className="barra-filtros">
            <h2>Stock</h2>
            <Campo etiqueta="Mostrar" tipo="select" value={filtros.vista} onChange={(e) => setFiltros({ vista: e.target.value as Vista, pagina: 1 })}>
              <option value="todos">Todos</option>
              <option value="bajo-minimo">Solo bajo mínimo</option>
            </Campo>
            <div className="barra-filtros__acciones">
              <Exportar titulo="Stock de inventario" archivo="inventario" columnas={columnas}
                filtros={filtros.vista === "bajo-minimo" ? "solo bajo mínimo" : undefined}
                obtenerFilas={() => (filtros.vista === "todos"
                  ? todasLasPaginas((pagina) => inventarioApi.listar(pagina, 100))
                  : inventarioApi.bajoMinimo())} />
            </div>
          </div>
          {cargando && <Cargando />}
          {error && <p className="alerta alerta--error">{error}</p>}
          {datos && (datos.items.length === 0 ? <Vacio>{filtros.vista === "todos" ? "Aún no hay inventario registrado." : "Ningún producto está bajo el mínimo."}</Vacio> : (
            <>
              <div className="tabla-contenedor">
                <table className="tabla">
                  <thead><tr><th>Producto</th><th className="num">Stock</th><th className="num">Mínimo</th><th>Estado</th><th /></tr></thead>
                  <tbody>
                    {datos.items.map((i) => (
                      <tr key={i.id}>
                        <td><strong>{catalogo.nombreDe(i.productoId)}</strong><br /><small className="texto-2">{catalogo.skuDe(i.productoId)}</small></td>
                        <td className="num"><span className="celda-stock"><NivelStock cantidad={i.cantidad} minimo={i.stockMinimo} />{i.cantidad}</span></td>
                        <td className="num">{i.stockMinimo}</td>
                        <td>
                          {i.cantidad === 0 ? <Insignia tono="error">Agotado</Insignia>
                            : i.bajoMinimo ? <Insignia tono="alerta">Bajo mínimo</Insignia> : <Insignia tono="exito">OK</Insignia>}
                        </td>
                        <td className="tabla__acciones">
                          {tienePermiso("movimiento:leer") && <Accion icono={History} onClick={() => setHistorial(i)}>Historial</Accion>}
                          {tienePermiso("inventario:escribir") && <Accion icono={SlidersHorizontal} onClick={() => setMinimo(i)}>Mínimo</Accion>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Paginacion {...datos} onCambio={(pagina) => setFiltros({ ...filtros, pagina })} />
            </>
          ))}
        </section>
      </div>

      {historial && <HistorialModal productoId={historial.productoId} nombre={catalogo.nombreDe(historial.productoId)} onCerrar={() => setHistorial(null)} />}
      {minimo && (
        <StockMinimoModal inventario={minimo} nombre={catalogo.nombreDe(minimo.productoId)} onCerrar={() => setMinimo(null)}
          onGuardado={() => { toast("Stock mínimo actualizado"); setMinimo(null); void recargar(); }} />
      )}
    </>
  );
}
