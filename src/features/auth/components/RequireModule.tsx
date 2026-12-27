import type { ReactNode } from "react";
import { useAuth } from "../AuthContext";
import type { Modulo } from "../../../app/modulos";
import { Mensaje } from "../../../shared/ui/Mensaje";

/** Muestra la página solo si el usuario tiene el permiso del módulo (el backend también lo valida). */
export function RequireModule({ modulo, children }: { modulo: Modulo; children: ReactNode }) {
  const { tienePermiso } = useAuth();
  if (!modulo.permiso || tienePermiso(modulo.permiso)) return children;
  return <Mensaje titulo="Sin acceso" texto="Tu rol no tiene acceso a este módulo." />;
}
