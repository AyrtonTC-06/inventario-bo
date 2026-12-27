import { useState, type FormEvent } from "react";
import { Pencil, Plus } from "lucide-react";
import { categoriasApi, type Categoria } from "./productosApi";
import { useAuth } from "../auth/AuthContext";
import { useCarga } from "../../shared/hooks/useCarga";
import { useFormulario } from "../../shared/hooks/useFormulario";
import { Accion, Boton } from "../../shared/ui/Boton";
import { Campo } from "../../shared/ui/Campo";
import { Cargando } from "../../shared/ui/Cargando";
import { Modal } from "../../shared/ui/Modal";
import { Vacio } from "../../shared/ui/Vacio";
import { useToast } from "../../shared/ui/Toasts";

type Edicion = null | "nueva" | Categoria;

export function CategoriasPanel() {
  const { tienePermiso } = useAuth();
  const puedeEscribir = tienePermiso("producto:escribir");
  const { datos: categorias, cargando, error, recargar } = useCarga(() => categoriasApi.listar());
  const [edicion, setEdicion] = useState<Edicion>(null);
  const toast = useToast();

  return (
    <section className="panel">
      <div className="barra-filtros">
        <p className="texto-2">Cada producto pertenece a una categoría.</p>
        {puedeEscribir && <Boton icono={Plus} onClick={() => setEdicion("nueva")}>Nueva categoría</Boton>}
      </div>
      {cargando && <Cargando />}
      {error && <p className="alerta alerta--error">{error}</p>}
      {categorias && (categorias.length === 0 ? <Vacio>Aún no hay categorías.</Vacio> : (
        <div className="tabla-contenedor">
          <table className="tabla">
            <thead><tr><th>Nombre</th><th>Descripción</th>{puedeEscribir && <th />}</tr></thead>
            <tbody>
              {categorias.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.nombre}</strong></td>
                  <td className="texto-2">{c.descripcion ?? "—"}</td>
                  {puedeEscribir && (
                    <td className="tabla__acciones"><Accion icono={Pencil} onClick={() => setEdicion(c)}>Editar</Accion></td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
      {edicion && (
        <CategoriaModal categoria={edicion === "nueva" ? null : edicion} onCerrar={() => setEdicion(null)}
          onGuardado={() => { toast("Categoría guardada"); setEdicion(null); void recargar(); }} />
      )}
    </section>
  );
}

function CategoriaModal({ categoria, onCerrar, onGuardado }: { categoria: Categoria | null; onCerrar: () => void; onGuardado: () => void }) {
  const f = useFormulario({ nombre: categoria?.nombre ?? "", descripcion: categoria?.descripcion ?? "" });
  const v = f.valores;

  function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void f.enviar(async () => {
      const datos = { nombre: v.nombre.trim(), descripcion: v.descripcion.trim() || undefined };
      await (categoria ? categoriasApi.actualizar(categoria.id, datos) : categoriasApi.crear(datos));
      onGuardado();
    });
  }

  return (
    <Modal abierto titulo={categoria ? `Categoría: ${categoria.nombre}` : "Nueva categoría"} onCerrar={onCerrar} ancho={440}>
      <form className="pila" onSubmit={guardar}>
        <Campo etiqueta="Nombre" value={v.nombre} onChange={f.cambiar("nombre")} error={f.errorDe("nombre")} maxLength={80} required autoFocus />
        <Campo etiqueta="Descripción" value={v.descripcion} onChange={f.cambiar("descripcion")} error={f.errorDe("descripcion")} maxLength={255} />
        {f.errorGeneral && <p className="alerta alerta--error">{f.errorGeneral}</p>}
        <div className="fila fila--fin">
          <Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton>
          <Boton type="submit" cargando={f.enviando}>Guardar</Boton>
        </div>
      </form>
    </Modal>
  );
}
