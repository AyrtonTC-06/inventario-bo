import { Link } from "react-router";
import { ArrowRight, Bell, Boxes, Package, PackageX, type LucideIcon } from "lucide-react";
import { NOMBRE_TIENDA } from "../../app/config";
import { useAuth, useUsuario } from "../auth/AuthContext";
import { productosApi } from "../productos/productosApi";
import { useCatalogo } from "../productos/useCatalogo";
import { inventarioApi } from "../inventario/inventarioApi";
import { notificacionesApi } from "../notificaciones/notificacionesApi";
import { useCarga } from "../../shared/hooks/useCarga";
import { EscenaCinta } from "../../shared/ilustraciones/Cinta";
import { NivelStock } from "../../shared/ui/NivelStock";
import { Cargando } from "../../shared/ui/Cargando";
import { Insignia } from "../../shared/ui/Insignia";
import { formatoFechaHora } from "../../shared/utils/formato";

/**
 * No hay un endpoint "/dashboard": cada tarjeta consulta al microservicio dueño del dato
 * y aparece solo si el usuario tiene el permiso correspondiente.
 */
export default function DashboardPage() {
  const usuario = useUsuario();
  const { tienePermiso } = useAuth();
  const verInventario = tienePermiso("inventario:leer") && tienePermiso("producto:leer");

  return (
    <div className="pila">
      <section className="bienvenida">
        <div className="bienvenida__texto">
          <span className="bienvenida__tienda">{NOMBRE_TIENDA} · {usuario.rol}</span>
          <h1>Hola, {usuario.nombre.split(" ")[0]}</h1>
          <p>Así va tu inventario hoy: catálogo, productos por reponer y las últimas alertas.</p>
        </div>
        <EscenaCinta className="bienvenida__escena" />
      </section>

      <div className="tarjetas">
        {tienePermiso("producto:leer") && <TotalProductos />}
        {verInventario && <TotalBajoMinimo />}
      </div>
      <div className="paneles">
        {verInventario && <ReponerPronto />}
        {tienePermiso("notificacion:leer") && <UltimasAlertas />}
      </div>
    </div>
  );
}

type Tono = "primario" | "exito" | "alerta" | "error" | "info";

function Tarjeta({ titulo, valor, nota, icono: Icono, tono = "primario" }: { titulo: string; valor: string | number; nota?: string; icono: LucideIcon; tono?: Tono }) {
  return (
    <article className="tarjeta tarjeta--indicador">
      <span className={`tarjeta__icono tono--${tono}`}><Icono size={22} aria-hidden="true" /></span>
      <div>
        <span className="texto-2">{titulo}</span>
        <strong>{valor}</strong>
        {nota && <small className="texto-2">{nota}</small>}
      </div>
    </article>
  );
}

function TotalProductos() {
  // Pide una página de 1 elemento: solo interesa el total que devuelve PagedModel.
  const { datos } = useCarga(() => productosApi.listar({ tamano: 1 }));
  return <Tarjeta titulo="Productos activos" valor={datos?.total ?? "…"} icono={Package} />;
}

function TotalBajoMinimo() {
  const { datos } = useCarga(() => inventarioApi.bajoMinimo());
  const agotados = datos?.filter((i) => i.cantidad === 0).length ?? 0;
  return (
    <Tarjeta titulo="Bajo stock mínimo" valor={datos?.length ?? "…"} nota={`${agotados} agotado(s)`} icono={PackageX}
      tono={datos && datos.length > 0 ? "alerta" : "exito"} />
  );
}

function ReponerPronto() {
  const catalogo = useCatalogo();
  const { datos, cargando, error } = useCarga(() => inventarioApi.bajoMinimo());
  if (cargando) return <Cargando />;
  if (error) return <p className="alerta alerta--error">{error}</p>;
  if (!datos || datos.length === 0) return null;
  return (
    <section className="panel">
      <h2 className="panel__titulo"><Boxes size={18} aria-hidden="true" /> Reponer pronto</h2>
      <ul className="lista-simple">
        {datos.slice(0, 8).map((i) => (
          <li key={i.id}>
            <span>{catalogo.nombreDe(i.productoId)} <small className="texto-2">{catalogo.skuDe(i.productoId)}</small></span>
            <span className="lista-simple__stock">
              <NivelStock cantidad={i.cantidad} minimo={i.stockMinimo} />
              <Insignia tono={i.cantidad === 0 ? "error" : "alerta"}>{i.cantidad} / mín. {i.stockMinimo}</Insignia>
            </span>
          </li>
        ))}
      </ul>
      <Link to="/inventario" className="enlace enlace--icono">Ir a inventario <ArrowRight size={16} aria-hidden="true" /></Link>
    </section>
  );
}

function UltimasAlertas() {
  const catalogo = useCatalogo();
  const { datos, cargando, error } = useCarga(() => notificacionesApi.listar(1, 5));
  return (
    <section className="panel">
      <h2 className="panel__titulo"><Bell size={18} aria-hidden="true" /> Últimas alertas</h2>
      {cargando && <Cargando />}
      {error && <p className="alerta alerta--error">{error}</p>}
      {datos && (datos.items.length === 0 ? <p className="texto-2">Sin alertas por ahora.</p> : (
        <ul className="lista-simple">
          {datos.items.map((n) => (
            <li key={n.id}>
              <span>{catalogo.nombreDe(n.productoId)} <small className="texto-2">{formatoFechaHora(n.fechaRecepcion)}</small></span>
              <Insignia tono={n.cantidadActual === 0 ? "error" : "alerta"}>{n.cantidadActual} / mín. {n.stockMinimo}</Insignia>
            </li>
          ))}
        </ul>
      ))}
      <Link to="/notificaciones" className="enlace enlace--icono">Ver todas <ArrowRight size={16} aria-hidden="true" /></Link>
    </section>
  );
}
