import { useState, type FormEvent } from "react";
import { PackageMinus, PackagePlus, Save } from "lucide-react";
import { movimientosApi, type Movimiento, type TipoMovimiento } from "./inventarioApi";
import { BuscadorProducto } from "./BuscadorProducto";
import type { Producto } from "../productos/productosApi";
import { ApiError } from "../../shared/api/httpClient";
import { useFormulario } from "../../shared/hooks/useFormulario";
import { CajaMovimiento } from "../../shared/ilustraciones/Pequenas";
import { Pestanas } from "../../shared/ui/Pestanas";
import { Boton } from "../../shared/ui/Boton";
import { Campo } from "../../shared/ui/Campo";
import { useToast } from "../../shared/ui/Toasts";

const VACIO = { cantidad: "", motivo: "" };

/** Registra una ENTRADA o SALIDA en movimiento-service, que actualiza el stock en inventario-service (Saga). */
export function MovimientoForm({ onRegistrado }: { onRegistrado: () => void }) {
  const [tipo, setTipo] = useState<TipoMovimiento>("ENTRADA");
  const [producto, setProducto] = useState<Producto | null>(null);
  const [rechazo, setRechazo] = useState("");
  const f = useFormulario(VACIO);
  const toast = useToast();
  const v = f.valores;

  function registrar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!producto) return toast("Elige un producto.", "error");
    setRechazo("");
    void f.enviar(async () => {
      try {
        await movimientosApi.registrar({ productoId: producto.id, tipo, cantidad: Number(v.cantidad), motivo: v.motivo.trim() || undefined });
      } catch (err) {
        // 422: la Saga no pudo completarse (p. ej. stock insuficiente). El cuerpo trae el movimiento FALLIDO.
        if (err instanceof ApiError && err.status === 422) {
          const fallido = err.cuerpo as Movimiento | undefined;
          setRechazo(fallido?.detalleError ?? "El movimiento no se pudo completar.");
          return;
        }
        throw err;
      }
      toast("Movimiento registrado");
      f.setValores(VACIO);
      setProducto(null);
      onRegistrado();
    });
  }

  return (
    <section className="panel">
      <h2>Registrar movimiento</h2>
      <Pestanas<TipoMovimiento> valor={tipo} onCambio={(t) => { setTipo(t); setRechazo(""); }} opciones={[
        { valor: "ENTRADA", etiqueta: "Entrada", icono: PackagePlus },
        { valor: "SALIDA", etiqueta: "Salida", icono: PackageMinus },
      ]} />
      <CajaMovimiento tipo={tipo} />
      <form className="pila" onSubmit={registrar}>
        <BuscadorProducto seleccionado={producto} onElegir={setProducto} />
        <Campo etiqueta="Cantidad" type="number" min="1" value={v.cantidad} onChange={f.cambiar("cantidad")} error={f.errorDe("cantidad")} required />
        <Campo etiqueta="Motivo" value={v.motivo} onChange={f.cambiar("motivo")} error={f.errorDe("motivo")} maxLength={255}
          placeholder={tipo === "ENTRADA" ? "Ej.: compra a proveedor" : "Ej.: venta, merma"} />
        {rechazo && <p className="alerta alerta--error">{rechazo}</p>}
        {f.errorGeneral && <p className="alerta alerta--error">{f.errorGeneral}</p>}
        <Boton type="submit" icono={Save} cargando={f.enviando}>Registrar</Boton>
      </form>
    </section>
  );
}
