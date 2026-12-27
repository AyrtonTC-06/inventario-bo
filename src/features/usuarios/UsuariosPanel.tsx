import { useState } from "react";
import { KeyRound, Plus, UserCheck, UserX } from "lucide-react";
import { usuariosApi, type Usuario } from "./usuariosApi";
import { UsuarioFormModal } from "./UsuarioFormModal";
import { RolesModal } from "./RolesModal";
import { nombreRol } from "../auth/sesion";
import { useUsuario } from "../auth/AuthContext";
import { useCarga } from "../../shared/hooks/useCarga";
import { Exportar } from "../../shared/ui/Exportar";
import { Accion, Boton } from "../../shared/ui/Boton";
import { Avatar } from "../../shared/ui/Avatar";
import { Cargando } from "../../shared/ui/Cargando";
import { Insignia } from "../../shared/ui/Insignia";
import { Paginacion } from "../../shared/ui/Paginacion";
import { Vacio } from "../../shared/ui/Vacio";
import { useToast } from "../../shared/ui/Toasts";
import { formatoFecha } from "../../shared/utils/formato";
import type { Columna } from "../../shared/utils/exportar";
import { todasLasPaginas } from "../../shared/api/paginacion";

const COLUMNAS: Columna<Usuario>[] = [
  { titulo: "Nombre", valor: (u) => u.nombre },
  { titulo: "Email", valor: (u) => u.email },
  { titulo: "Roles", valor: (u) => u.roles.map(nombreRol).join(", ") },
  { titulo: "Estado", valor: (u) => (u.activo ? "Activo" : "Inactivo") },
  { titulo: "Alta", valor: (u) => formatoFecha(u.fechaCreacion) },
];

export function UsuariosPanel() {
  const yo = useUsuario();
  const [pagina, setPagina] = useState(1);
  const { datos, cargando, error, recargar } = useCarga(() => usuariosApi.listar(pagina), [pagina]);
  const [creando, setCreando] = useState(false);
  const [editandoRoles, setEditandoRoles] = useState<Usuario | null>(null);
  const toast = useToast();

  async function cambiarEstado(u: Usuario) {
    if (u.activo && !confirm(`¿Desactivar a ${u.nombre}? No podrá iniciar sesión y se cerrarán sus sesiones.`)) return;
    try {
      await usuariosApi.cambiarEstado(u.id, !u.activo);
      toast(u.activo ? "Usuario desactivado" : "Usuario activado");
      void recargar();
    } catch (e) {
      toast(e instanceof Error ? e.message : "No se pudo cambiar el estado", "error");
    }
  }

  return (
    <section className="panel">
      <div className="barra-filtros">
        <h2>Usuarios</h2>
        <div className="barra-filtros__acciones">
          <Exportar titulo="Usuarios" archivo="usuarios" columnas={COLUMNAS}
            obtenerFilas={() => todasLasPaginas((p) => usuariosApi.listar(p, 100))} />
          <Boton icono={Plus} onClick={() => setCreando(true)}>Nuevo usuario</Boton>
        </div>
      </div>
      {cargando && <Cargando />}
      {error && <p className="alerta alerta--error">{error}</p>}
      {datos && (datos.items.length === 0 ? <Vacio>No hay usuarios.</Vacio> : (
        <>
          <div className="tabla-contenedor">
            <table className="tabla">
              <thead><tr><th>Usuario</th><th>Roles</th><th>Estado</th><th>Alta</th><th /></tr></thead>
              <tbody>
                {datos.items.map((u) => {
                  const soyYo = u.id === yo.id;
                  return (
                    <tr key={u.id}>
                      <td>
                        <div className="fila">
                          <Avatar usuario={u} tamano={34} />
                          <span><strong>{u.nombre}</strong>{soyYo && <small className="texto-2"> (tú)</small>}<br /><small className="texto-2">{u.email}</small></span>
                        </div>
                      </td>
                      <td><div className="chips">{u.roles.map((r) => <span key={r} className="chip">{nombreRol(r)}</span>)}</div></td>
                      <td>{u.activo ? <Insignia tono="exito">Activo</Insignia> : <Insignia tono="apagado">Inactivo</Insignia>}</td>
                      <td>{formatoFecha(u.fechaCreacion)}</td>
                      <td className="tabla__acciones">
                        {/* auth-service impide cambiarse los roles o desactivarse a uno mismo: aquí solo se oculta. */}
                        {!soyYo && (
                          <>
                            <Accion icono={KeyRound} onClick={() => setEditandoRoles(u)}>Roles</Accion>
                            {u.activo
                              ? <Accion icono={UserX} tono="peligro" onClick={() => void cambiarEstado(u)}>Desactivar</Accion>
                              : <Accion icono={UserCheck} onClick={() => void cambiarEstado(u)}>Activar</Accion>}
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Paginacion {...datos} onCambio={setPagina} />
        </>
      ))}

      {creando && <UsuarioFormModal onCerrar={() => setCreando(false)} onGuardado={() => { toast("Usuario creado"); setCreando(false); void recargar(); }} />}
      {editandoRoles && (
        <RolesModal usuario={editandoRoles} onCerrar={() => setEditandoRoles(null)}
          onGuardado={() => { toast("Roles actualizados"); setEditandoRoles(null); void recargar(); }} />
      )}
    </section>
  );
}
