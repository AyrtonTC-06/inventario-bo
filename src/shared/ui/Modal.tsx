import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  abierto: boolean;
  titulo: string;
  onCerrar?: () => void;
  children: ReactNode;
  ancho?: number;
  pie?: ReactNode;
}

/** Ventana modal accesible basada en <dialog>. */
export function Modal({ abierto, titulo, onCerrar, children, ancho = 520, pie }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);

  // Variable CSS propia (--ancho): TypeScript no la conoce, por eso el "as CSSProperties".
  const estilo = { "--ancho": `${ancho}px` } as CSSProperties;

  return (
    <dialog ref={ref} className="modal" style={estilo} onCancel={(e) => { e.preventDefault(); onCerrar?.(); }}>
      {abierto && (
        <>
          <header className="modal__cabecera">
            <h2>{titulo}</h2>
            {onCerrar && <button type="button" className="modal__cerrar" onClick={onCerrar} aria-label="Cerrar"><X size={20} /></button>}
          </header>
          <div className="modal__cuerpo">{children}</div>
          {pie && <footer className="modal__pie">{pie}</footer>}
        </>
      )}
    </dialog>
  );
}
