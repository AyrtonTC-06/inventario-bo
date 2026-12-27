import { useState } from "react";
import { ShieldCheck, UserRound } from "lucide-react";
import { useAuth, useUsuario } from "../auth/AuthContext";
import { authApi } from "../auth/authApi";
import { nombreRol } from "../auth/sesion";
import { Encabezado } from "../../shared/ui/Encabezado";
import { CampoImagen } from "../../shared/ui/CampoImagen";
import { useToast } from "../../shared/ui/Toasts";
import { dataUrlAArchivo } from "../../shared/utils/imagen";

/**
 * Perfil del usuario de la sesión (GET /api/auth/me).
 * En auth-service el usuario solo puede cambiar su foto; nombre, roles y contraseña los gestiona el administrador.
 */
export default function PerfilPage() {
  const usuario = useUsuario();
  const { actualizarPerfil } = useAuth();
  const toast = useToast();
  const [subiendo, setSubiendo] = useState(false);

  async function cambiarFoto(dataUrl: string | null) {
    if (!dataUrl || subiendo) return;
    setSubiendo(true);
    try {
      const archivo = await dataUrlAArchivo(dataUrl, "perfil.jpg");
      actualizarPerfil(await authApi.cambiarFoto(archivo));
      toast("Foto actualizada");
    } catch (e) {
      toast(e instanceof Error ? e.message : "No se pudo subir la foto", "error");
    } finally {
      setSubiendo(false);
    }
  }

  return (
    <>
      <Encabezado icono={UserRound} titulo="Mi perfil" descripcion="Tus datos de acceso y lo que puedes hacer en el sistema." />
      <div className="columnas">
        <section className="panel pila">
          <h2>Datos</h2>
          <CampoImagen etiqueta="Foto de perfil" valor={usuario.fotoPerfilUrl} onCambio={(v) => void cambiarFoto(v)} redonda recortar permitirQuitar={false} />
          <dl className="datos">
            <dt>Nombre</dt><dd>{usuario.nombre}</dd>
            <dt>Correo</dt><dd>{usuario.email}</dd>
            <dt>Roles</dt><dd>{usuario.roles.map(nombreRol).join(", ")}</dd>
          </dl>
          <p className="texto-2">Para cambiar tu nombre, correo o contraseña, pídeselo a un administrador.</p>
        </section>
        <section className="panel pila">
          <h2><ShieldCheck size={18} aria-hidden="true" /> Permisos</h2>
          <p className="texto-2">Vienen en tu token (claim <code>permisos</code>) y los valida el gateway en cada petición.</p>
          <div className="chips">
            {usuario.permisos.map((p) => <span key={p} className="chip">{p}</span>)}
          </div>
        </section>
      </div>
    </>
  );
}
