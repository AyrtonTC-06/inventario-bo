import { usuariosApi } from "./usuariosApi";
import { nombreRol } from "../auth/sesion";
import { useCarga } from "../../shared/hooks/useCarga";

interface SelectorRolesProps {
  seleccion: string[];
  onCambio: (roles: string[]) => void;
  error?: string | null;
}

/** Casillas con los roles que devuelve GET /api/roles. */
export function SelectorRoles({ seleccion, onCambio, error }: SelectorRolesProps) {
  const { datos: roles } = useCarga(() => usuariosApi.roles());

  const alternar = (rol: string) =>
    onCambio(seleccion.includes(rol) ? seleccion.filter((r) => r !== rol) : [...seleccion, rol]);

  return (
    <fieldset className="campo">
      <legend>Roles</legend>
      <div className="pila pila--chica">
        {(roles ?? []).map((r) => (
          <label key={r.nombre} className="casilla">
            <input type="checkbox" checked={seleccion.includes(r.nombre)} onChange={() => alternar(r.nombre)} />
            <span><strong>{nombreRol(r.nombre)}</strong>{r.descripcion && <small className="texto-2"> · {r.descripcion}</small>}</span>
          </label>
        ))}
      </div>
      {error && <small className="campo__error">{error}</small>}
    </fieldset>
  );
}
