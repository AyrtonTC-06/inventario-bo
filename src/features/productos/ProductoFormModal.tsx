import type { FormEvent } from "react";
import { productosApi, type Categoria, type Producto, type ProductoRequest } from "./productosApi";
import { inventarioApi } from "../inventario/inventarioApi";
import { useAuth } from "../auth/AuthContext";
import { useFormulario } from "../../shared/hooks/useFormulario";
import { Modal } from "../../shared/ui/Modal";
import { Boton } from "../../shared/ui/Boton";
import { Campo } from "../../shared/ui/Campo";
import { useToast } from "../../shared/ui/Toasts";

const UNIDADES = ["UNIDAD", "KG", "LITRO", "CAJA", "PAQUETE", "METRO"];

interface ProductoFormModalProps {
  /** null = crear. */
  producto: Producto | null;
  categorias: Categoria[];
  onCerrar: () => void;
  onGuardado: (mensaje: string) => void;
}

/** Crear o editar un producto. Al crear, también puede registrar su inventario inicial (inventario-service). */
export function ProductoFormModal({ producto, categorias, onCerrar, onGuardado }: ProductoFormModalProps) {
  const { tienePermiso } = useAuth();
  const toast = useToast();
  const editando = producto !== null;
  const conInventario = !editando && tienePermiso("inventario:escribir");

  const f = useFormulario({
    sku: producto?.sku ?? "",
    nombre: producto?.nombre ?? "",
    descripcion: producto?.descripcion ?? "",
    categoriaId: producto ? String(producto.categoriaId) : "",
    precio: producto ? String(producto.precio) : "",
    unidadMedida: producto?.unidadMedida ?? "UNIDAD",
    stockInicial: "0",
    stockMinimo: "5",
  });
  const v = f.valores;

  function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void f.enviar(async () => {
      const datos: ProductoRequest = {
        sku: v.sku.trim(),
        nombre: v.nombre.trim(),
        descripcion: v.descripcion.trim() || undefined,
        precio: Number(v.precio),
        unidadMedida: v.unidadMedida.trim().toUpperCase(),
        categoriaId: Number(v.categoriaId),
      };
      if (editando) {
        await productosApi.actualizar(producto.id, datos);
        return onGuardado("Producto actualizado");
      }

      const creado = await productosApi.crear(datos);
      if (conInventario) {
        // Son dos microservicios: si el segundo paso falla, el producto ya existe (no hay transacción distribuida).
        try {
          await inventarioApi.crear({ productoId: creado.id, cantidadInicial: Number(v.stockInicial), stockMinimo: Number(v.stockMinimo) });
        } catch (err) {
          toast(`Producto creado, pero no se pudo registrar su inventario: ${err instanceof Error ? err.message : ""}`, "error");
        }
      }
      onGuardado("Producto creado");
    });
  }

  return (
    <Modal abierto titulo={editando ? "Editar producto" : "Nuevo producto"} onCerrar={onCerrar} ancho={640}>
      <form className="pila" onSubmit={guardar}>
        <div className="rejilla rejilla--sku">
          <Campo etiqueta="SKU" value={v.sku} onChange={f.cambiar("sku")} error={f.errorDe("sku")} maxLength={30} required />
          <Campo etiqueta="Nombre" value={v.nombre} onChange={f.cambiar("nombre")} error={f.errorDe("nombre")} maxLength={120} required />
        </div>
        <Campo etiqueta="Descripción" tipo="textarea" rows={2} value={v.descripcion} onChange={f.cambiar("descripcion")} error={f.errorDe("descripcion")} maxLength={500} />
        <div className="rejilla">
          <Campo etiqueta="Categoría" tipo="select" value={v.categoriaId} onChange={f.cambiar("categoriaId")} error={f.errorDe("categoriaId")} required>
            <option value="" disabled>Elige una categoría</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </Campo>
          <Campo etiqueta="Unidad de medida" value={v.unidadMedida} onChange={f.cambiar("unidadMedida")} error={f.errorDe("unidadMedida")}
            list="unidades-medida" maxLength={20} required />
          <datalist id="unidades-medida">{UNIDADES.map((u) => <option key={u} value={u} />)}</datalist>
          <Campo etiqueta="Precio (S/)" type="number" step="0.01" min="0.01" value={v.precio} onChange={f.cambiar("precio")} error={f.errorDe("precio")} required />
          {conInventario && (
            <>
              <Campo etiqueta="Stock inicial" type="number" min="0" value={v.stockInicial} onChange={f.cambiar("stockInicial")} required />
              <Campo etiqueta="Stock mínimo" type="number" min="0" value={v.stockMinimo} onChange={f.cambiar("stockMinimo")}
                ayuda="Al bajar de aquí se genera una alerta." required />
            </>
          )}
        </div>
        {f.errorGeneral && <p className="alerta alerta--error">{f.errorGeneral}</p>}
        <div className="fila fila--fin">
          <Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton>
          <Boton type="submit" cargando={f.enviando}>Guardar</Boton>
        </div>
      </form>
    </Modal>
  );
}
