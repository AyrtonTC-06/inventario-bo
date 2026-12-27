import { iniciales } from "../utils/formato";

interface AvatarProps {
  /** Cualquier objeto con nombre y, opcionalmente, foto (usuario de sesión o de la lista). */
  usuario: { nombre: string; fotoPerfilUrl?: string | null };
  tamano?: number;
}

export function Avatar({ usuario, tamano = 40 }: AvatarProps) {
  return usuario.fotoPerfilUrl
    ? <img className="avatar" src={usuario.fotoPerfilUrl} alt="" style={{ width: tamano, height: tamano }} />
    : <span className="avatar avatar--iniciales" style={{ width: tamano, height: tamano, fontSize: tamano * 0.38 }}>{iniciales(usuario.nombre)}</span>;
}
