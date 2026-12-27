import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

export function Vacio({ children = "No hay registros." }: { children?: ReactNode }) {
  return (
    <div className="vacio">
      <Inbox size={28} strokeWidth={1.5} aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}
