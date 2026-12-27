import { useState } from "react";
import { Bell, RefreshCw } from "lucide-react";
import { notificacionesApi } from "./notificacionesApi";
import { useCatalogo } from "../productos/useCatalogo";
import { useCarga } from "../../shared/hooks/useCarga";
import { Encabezado } from "../../shared/ui/Encabezado";
import { Boton } from "../../shared/ui/Boton";
import { Cargando } from "../../shared/ui/Cargando";
import { Insignia } from "../../shared/ui/Insignia";
import { Paginacion } from "../../shared/ui/Paginacion";
import { Vacio } from "../../shared/ui/Vacio";
import { formatoFechaHora } from "../../shared/utils/formato";

/**
 * Alertas de stock bajo. inventario-service publica un evento en RabbitMQ cuando un producto
 * cruza su mínimo; notificacion-service lo consume y lo guarda en MongoDB.
 */
export default function NotificacionesPage() {
  const catalogo = useCatalogo();
  const [pagina, setPagina] = useState(1);
  const { datos, cargando, error, recargar } = useCarga(() => notificacionesApi.listar(pagina), [pagina]);

  return (
    <>
      <Encabezado icono={Bell} titulo="Alertas de stock" descripcion="Eventos de RabbitMQ procesados por notificacion-service."
        acciones={<Boton variante="secundario" icono={RefreshCw} onClick={recargar}>Actualizar</Boton>} />
      <section className="panel">
        {cargando && <Cargando />}
        {error && <p className="alerta alerta--error">{error}</p>}
        {datos && (datos.items.length === 0 ? <Vacio>No hay alertas. Aparecen cuando un producto baja de su stock mínimo.</Vacio> : (
          <>
            <div className="tabla-contenedor">
              <table className="tabla">
                <thead><tr><th>Recibida</th><th>Producto</th><th>Mensaje</th><th className="num">Stock / mín.</th></tr></thead>
                <tbody>
                  {datos.items.map((n) => (
                    <tr key={n.id}>
                      <td>{formatoFechaHora(n.fechaRecepcion)}</td>
                      <td><strong>{catalogo.nombreDe(n.productoId)}</strong></td>
                      <td className="texto-2">{n.mensaje}</td>
                      <td className="num"><Insignia tono={n.cantidadActual === 0 ? "error" : "alerta"}>{n.cantidadActual} / {n.stockMinimo}</Insignia></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Paginacion {...datos} onCambio={setPagina} />
          </>
        ))}
      </section>
    </>
  );
}
