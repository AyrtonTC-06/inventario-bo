import type { ReactNode } from "react";

export type TonoInsignia = "neutro" | "exito" | "alerta" | "error" | "apagado";

/** Etiqueta de estado. */
export function Insignia({ tono = "neutro", children }: { tono?: TonoInsignia; children: ReactNode }) {
  return <span className={`insignia insignia--${tono}`}>{children}</span>;
}
