import { useState } from "react";
import { movimientosApi, type EstadoMovimiento } from "./inventarioApi";
import { useCarga } from "../../shared/hooks/useCarga";
import { Modal } from "../../shared/ui/Modal";
import { Cargando } from "../../shared/ui/Cargando";
import { Insignia, type TonoInsignia } from "../../shared/ui/Insignia";
import { Paginacion } from "../../shared/ui/Paginacion";
import { Vacio } from "../../shared/ui/Vacio";
import { formatoFechaHora } from "../../shared/utils/formato";

const TONO_ESTADO: Record<EstadoMovimiento, TonoInsignia> = { COMPLETADO: "exito", PENDIENTE: "alerta", FALLIDO: "error" };

interface HistorialModalProps {
  productoId: number;
  nombre: string;
  onCerrar: () => void;
}

/** Historial de movimientos de un producto (movimiento-service). */
export function HistorialModal({ productoId, nombre, onCerrar }: HistorialModalProps) {
  const [pagina, setPagina] = useState(1);
  const { datos, cargando, error } = useCarga(() => movimientosApi.historial(productoId, pagina), [productoId, pagina]);

  return (
    <Modal abierto titulo={`Movimientos: ${nombre}`} onCerrar={onCerrar} ancho={720}>
      {cargando && <Cargando />}
      {error && <p className="alerta alerta--error">{error}</p>}
      {datos && (datos.items.length === 0 ? <Vacio>Este producto aún no tiene movimientos.</Vacio> : (
        <>
          <div className="tabla-contenedor">
            <table className="tabla">
              <thead><tr><th>Fecha</th><th>Tipo</th><th className="num">Cant.</th><th>Estado</th><th>Detalle</th></tr></thead>
              <tbody>
                {datos.items.map((m) => (
                  <tr key={m.id}>
                    <td>{formatoFechaHora(m.fechaCreacion)}</td>
                    <td><Insignia tono={m.tipo === "ENTRADA" ? "exito" : "neutro"}>{m.tipo === "ENTRADA" ? "Entrada" : "Salida"}</Insignia></td>
                    <td className="num">{m.tipo === "ENTRADA" ? `+${m.cantidad}` : `−${m.cantidad}`}</td>
                    <td><Insignia tono={TONO_ESTADO[m.estado]}>{m.estado.toLowerCase()}</Insignia></td>
                    <td className="texto-2">{m.detalleError ?? m.motivo ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacion {...datos} onCambio={setPagina} />
        </>
      ))}
    </Modal>
  );
}
