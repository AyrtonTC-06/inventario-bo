import { ShieldCheck } from "lucide-react";
import { usuariosApi } from "./usuariosApi";
import { nombreRol } from "../auth/sesion";
import { useCarga } from "../../shared/hooks/useCarga";
import { Cargando } from "../../shared/ui/Cargando";
import { Vacio } from "../../shared/ui/Vacio";

/** Roles y permisos definidos en auth-service (solo lectura: se siembran en DataInitializer). */
export function RolesPanel() {
  const { datos, cargando, error } = useCarga(() => usuariosApi.roles());

  return (
    <section className="panel">
      <p className="texto-2">Los roles y sus permisos se definen en auth-service. Aquí puedes ver qué habilita cada uno.</p>
      {cargando && <Cargando />}
      {error && <p className="alerta alerta--error">{error}</p>}
      {datos && (datos.length === 0 ? <Vacio>No hay roles.</Vacio> : (
        <div className="tarjetas">
          {datos.map((r) => (
            <article key={r.nombre} className="tarjeta">
              <h3><ShieldCheck size={18} aria-hidden="true" /> {nombreRol(r.nombre)}</h3>
              {r.descripcion && <p className="texto-2">{r.descripcion}</p>}
              <div className="chips">
                {r.permisos.map((p) => <span key={p} className="chip">{p}</span>)}
              </div>
            </article>
          ))}
        </div>
      ))}
    </section>
  );
}
