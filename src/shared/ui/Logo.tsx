import { NOMBRE_TIENDA } from "../../app/config";

/**
 * Marca de la app: una estantería de almacén con dos niveles y sus cajas.
 * Es la misma figura que public/favicon.svg.
 */
export function LogoMarca({ tamano = 40, className = "" }: { tamano?: number; className?: string }) {
  return (
    <svg className={`logo-marca ${className}`} width={tamano} height={tamano} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#0f6b62" />
      <path d="M13 11v42M51 11v42" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M13 32h38M13 50h38" stroke="#ff7a1a" strokeWidth="5" />
      <path d="M20 17h13v12.5H20ZM36 22h9v7.5h-9ZM20 38h9v9.5h-9ZM32 35h13v12.5H32Z" fill="#f3cf9f" />
    </svg>
  );
}

interface LogoProps {
  tamano?: number;
  subtitulo?: string;
  className?: string;
}

/** Marca + nombre de la tienda. */
export function Logo({ tamano = 40, subtitulo = "Backoffice de inventario", className = "" }: LogoProps) {
  return (
    <span className={`logo ${className}`}>
      <LogoMarca tamano={tamano} />
      <span className="logo__texto">
        <strong>{NOMBRE_TIENDA}</strong>
        {subtitulo && <small>{subtitulo}</small>}
      </span>
    </span>
  );
}
