import type { ReactNode } from "react";
import { CajaVacia } from "../ilustraciones/Pequenas";

export function Vacio({ children = "No hay registros." }: { children?: ReactNode }) {
  return (
    <div className="vacio">
      <CajaVacia />
      <p>{children}</p>
    </div>
  );
}
