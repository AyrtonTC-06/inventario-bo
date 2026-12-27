import type { FormEvent } from "react";
import { inventarioApi, type Inventario } from "./inventarioApi";
import { useFormulario } from "../../shared/hooks/useFormulario";
import { Modal } from "../../shared/ui/Modal";
import { Boton } from "../../shared/ui/Boton";
import { Campo } from "../../shared/ui/Campo";

interface StockMinimoModalProps {
  inventario: Inventario;
  nombre: string;
  onCerrar: () => void;
  onGuardado: () => void;
}

/** Cambia el stock mínimo. Si el stock queda por debajo, inventario-service publica la alerta en RabbitMQ. */
export function StockMinimoModal({ inventario, nombre, onCerrar, onGuardado }: StockMinimoModalProps) {
  const f = useFormulario({ stockMinimo: String(inventario.stockMinimo) });

  function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void f.enviar(async () => {
      await inventarioApi.actualizarStockMinimo(inventario.productoId, Number(f.valores.stockMinimo));
      onGuardado();
    });
  }

  return (
    <Modal abierto titulo={`Stock mínimo: ${nombre}`} onCerrar={onCerrar} ancho={420}>
      <form className="pila" onSubmit={guardar}>
        <p className="texto-2">Stock actual: <strong>{inventario.cantidad}</strong>. Al bajar del mínimo se genera una alerta.</p>
        <Campo etiqueta="Stock mínimo" type="number" min="0" value={f.valores.stockMinimo} onChange={f.cambiar("stockMinimo")}
          error={f.errorDe("stockMinimo")} required autoFocus />
        {f.errorGeneral && <p className="alerta alerta--error">{f.errorGeneral}</p>}
        <div className="fila fila--fin">
          <Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton>
          <Boton type="submit" cargando={f.enviando}>Guardar</Boton>
        </div>
      </form>
    </Modal>
  );
}
