import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { CajaCarga } from "../ilustraciones/Pequenas";

interface CargandoProps {
  /** Ocupa toda la pantalla (arranque de la app, validación de sesión). */
  pantallaCompleta?: boolean;
  texto?: string;
}

/** Indicador de carga dentro de una página: tres barras de stock que suben y bajan. */
export function Cargando({ pantallaCompleta = false, texto = "Cargando" }: CargandoProps) {
  if (pantallaCompleta) return <CargandoBloque texto={texto} />;
  return (
    <div className="cargando" role="status">
      <span className="barras-carga" aria-hidden="true"><i /><i /><i /></span>
      <span>{texto}…</span>
    </div>
  );
}

interface CargandoBloqueProps {
  texto?: string;
  /** Cubre toda la pantalla difuminando la página (capa superior del navegador: popover). */
  superpuesto?: boolean;
}

/** Indicador grande: pantalla de arranque o capa sobre la página mientras responde la API. */
export function CargandoBloque({ texto = "Cargando", superpuesto = false }: CargandoBloqueProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (superpuesto) ref.current?.showPopover();
  }, [superpuesto]);

  const contenido = (
    <div ref={ref} popover={superpuesto ? "manual" : undefined} className={`carga ${superpuesto ? "carga--superpuesta" : ""}`} role="status" aria-live="polite">
      <div className="carga__tarjeta">
        <CajaCarga />
        <strong>{texto}<span className="carga__puntos" aria-hidden="true"><i /><i /><i /></span></strong>
      </div>
    </div>
  );
  return superpuesto ? createPortal(contenido, document.body) : contenido;
}
