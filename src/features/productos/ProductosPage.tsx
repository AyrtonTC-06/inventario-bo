import { useState, type ChangeEvent } from "react";
import { Package, Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { categoriasApi, productosApi, type Producto } from "./productosApi";
import { ProductoFormModal } from "./ProductoFormModal";
import { CategoriasPanel } from "./CategoriasPanel";
import { useAuth } from "../auth/AuthContext";
import { useCarga } from "../../shared/hooks/useCarga";
import { useDebounce } from "../../shared/hooks/useDebounce";
import { Encabezado } from "../../shared/ui/Encabezado";
import { Exportar } from "../../shared/ui/Exportar";
import { Pestanas } from "../../shared/ui/Pestanas";
import { Accion, Boton } from "../../shared/ui/Boton";
import { Campo } from "../../shared/ui/Campo";
import { Cargando } from "../../shared/ui/Cargando";
import { Paginacion } from "../../shared/ui/Paginacion";
import { Vacio } from "../../shared/ui/Vacio";
import { useToast } from "../../shared/ui/Toasts";
import { moneda } from "../../shared/utils/formato";
import type { Columna } from "../../shared/utils/exportar";
import { todasLasPaginas } from "../../shared/api/paginacion";

type Pestana = "productos" | "categorias";

export default function ProductosPage() {
  const [pestana, setPestana] = useState<Pestana>("productos");
  return (
    <>
      <Encabezado icono={Package} titulo="Productos" descripcion="Catálogo y categorías (producto-service)." />
      <Pestanas<Pestana> valor={pestana} onCambio={setPestana} opciones={[
        { valor: "productos", etiqueta: "Productos", icono: Package },
        { valor: "categorias", etiqueta: "Categorías", icono: Tags },
      ]} />
      {pestana === "productos" ? <Catalogo /> : <CategoriasPanel />}
    </>
  );
}

const COLUMNAS: Columna<Producto>[] = [
  { titulo: "SKU", valor: (p) => p.sku },
  { titulo: "Producto", valor: (p) => p.nombre },
  { titulo: "Categoría", valor: (p) => p.categoriaNombre },
  { titulo: "Unidad", valor: (p) => p.unidadMedida },
  { titulo: "Precio", valor: (p) => p.precio, tipo: "moneda" },
];

/** null = modal cerrado; "nuevo" = crear; Producto = editar. */
type Edicion = null | "nuevo" | Producto;

function Catalogo() {
  const { tienePermiso } = useAuth();
  const puedeEscribir = tienePermiso("producto:escribir");
  const [filtros, setFiltros] = useState({ buscar: "", categoriaId: "", pagina: 1 });
  const buscar = useDebounce(filtros.buscar.trim());
  const consulta = { buscar: buscar || undefined, categoriaId: filtros.categoriaId ? Number(filtros.categoriaId) : undefined };
  const { datos, cargando, error, recargar } = useCarga(
    () => productosApi.listar({ ...consulta, pagina: filtros.pagina }),
    [buscar, filtros.categoriaId, filtros.pagina],
  );
  const { datos: categorias } = useCarga(() => categoriasApi.listar());
  const [edicion, setEdicion] = useState<Edicion>(null);
  const toast = useToast();

  const filtrar = (campo: "buscar" | "categoriaId") => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setFiltros({ ...filtros, [campo]: e.target.value, pagina: 1 });

  async function eliminar(p: Producto) {
    if (!confirm(`¿Eliminar "${p.nombre}"? Dejará de aparecer en el catálogo.`)) return;
    try {
      await productosApi.eliminar(p.id);
      toast("Producto eliminado");
      void recargar();
    } catch (e) {
      toast(e instanceof Error ? e.message : "No se pudo eliminar", "error");
    }
  }

  return (
    <section className="panel">
      <div className="barra-filtros">
        <Campo etiqueta="Buscar" placeholder="Nombre del producto" value={filtros.buscar} onChange={filtrar("buscar")} />
        <Campo etiqueta="Categoría" tipo="select" value={filtros.categoriaId} onChange={filtrar("categoriaId")} disabled={Boolean(filtros.buscar.trim())}
          title={filtros.buscar.trim() ? "La búsqueda por nombre recorre todas las categorías" : undefined}>
          <option value="">Todas</option>
          {categorias?.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </Campo>
        <div className="barra-filtros__acciones">
          <Exportar titulo="Catálogo de productos" archivo="productos" columnas={COLUMNAS}
            filtros={buscar ? `"${buscar}"` : undefined}
            obtenerFilas={() => todasLasPaginas((pagina) => productosApi.listar({ ...consulta, pagina, tamano: 100 }))} />
          {puedeEscribir && <Boton icono={Plus} onClick={() => setEdicion("nuevo")}>Nuevo producto</Boton>}
        </div>
      </div>

      {cargando && <Cargando />}
      {error && <p className="alerta alerta--error">{error}</p>}
      {datos && (datos.items.length === 0 ? <Vacio>No hay productos con esos filtros.</Vacio> : (
        <>
          <div className="tabla-contenedor">
            <table className="tabla">
              <thead><tr><th>Producto</th><th>Categoría</th><th>Unidad</th><th className="num">Precio</th>{puedeEscribir && <th />}</tr></thead>
              <tbody>
                {datos.items.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.nombre}</strong><br /><small className="texto-2">{p.sku}</small></td>
                    <td>{p.categoriaNombre}</td>
                    <td>{p.unidadMedida}</td>
                    <td className="num">{moneda(p.precio)}</td>
                    {puedeEscribir && (
                      <td className="tabla__acciones">
                        <Accion icono={Pencil} onClick={() => setEdicion(p)}>Editar</Accion>
                        <Accion icono={Trash2} tono="peligro" onClick={() => eliminar(p)}>Eliminar</Accion>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacion {...datos} onCambio={(pagina) => setFiltros({ ...filtros, pagina })} />
        </>
      ))}

      {edicion && (
        <ProductoFormModal producto={edicion === "nuevo" ? null : edicion} categorias={categorias ?? []} onCerrar={() => setEdicion(null)}
          onGuardado={(mensaje) => { toast(mensaje); setEdicion(null); void recargar(); }} />
      )}
    </section>
  );
}
