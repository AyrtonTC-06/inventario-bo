import type { ButtonHTMLAttributes } from "react";
import { LoaderCircle, type LucideIcon } from "lucide-react";

interface BotonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: "primario" | "secundario" | "peligro";
  chico?: boolean;
  cargando?: boolean;
  /** Icono de lucide-react que se muestra antes del texto. */
  icono?: LucideIcon;
}

/** Botón de la app. */
export function Boton({ variante = "primario", chico = false, cargando = false, icono: Icono, disabled, children, className = "", ...props }: BotonProps) {
  return (
    <button
      type="button"
      className={`boton boton--${variante} ${chico ? "boton--chico" : ""} ${className}`}
      disabled={disabled || cargando}
      {...props}
    >
      {cargando ? <LoaderCircle className="girando" size={18} aria-hidden="true" /> : Icono && <Icono size={18} aria-hidden="true" />}
      {cargando ? "Procesando…" : children}
    </button>
  );
}

interface AccionProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icono?: LucideIcon;
  tono?: "normal" | "peligro";
}

/** Acción compacta para filas de tablas y tarjetas: icono + texto. */
export function Accion({ icono: Icono, tono = "normal", children, ...props }: AccionProps) {
  return (
    <button type="button" className={`accion accion--${tono}`} {...props}>
      {Icono && <Icono size={15} aria-hidden="true" />}
      <span>{children}</span>
    </button>
  );
}
