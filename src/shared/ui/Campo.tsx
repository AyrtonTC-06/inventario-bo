import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";

interface Base {
  etiqueta?: string;
  error?: string | null;
  ayuda?: string;
  className?: string;
}

type CampoInput = Base & { tipo?: "input" } & InputHTMLAttributes<HTMLInputElement>;
type CampoSelect = Base & { tipo: "select"; children: ReactNode } & SelectHTMLAttributes<HTMLSelectElement>;
type CampoTextarea = Base & { tipo: "textarea" } & TextareaHTMLAttributes<HTMLTextAreaElement>;

/** Campo de formulario con etiqueta y error. `tipo`: input (por defecto) | select | textarea. */
export function Campo(props: CampoInput | CampoSelect | CampoTextarea) {
  const id = useId();
  const { etiqueta, error, ayuda, className = "" } = props;

  return (
    <div className={`campo ${className}`}>
      {etiqueta && <label htmlFor={id}>{etiqueta}</label>}
      {control(props, id, Boolean(error))}
      {error ? <small className="campo__error">{error}</small> : ayuda && <small className="texto-2">{ayuda}</small>}
    </div>
  );
}

function control(props: CampoInput | CampoSelect | CampoTextarea, id: string, invalido: boolean) {
  if (props.tipo === "select") {
    const { etiqueta: _e, error: _er, ayuda: _a, className: _c, tipo: _t, children, ...resto } = props;
    return <select id={id} aria-invalid={invalido} {...resto}>{children}</select>;
  }
  if (props.tipo === "textarea") {
    const { etiqueta: _e, error: _er, ayuda: _a, className: _c, tipo: _t, ...resto } = props;
    return <textarea id={id} aria-invalid={invalido} {...resto} />;
  }
  const { etiqueta: _e, error: _er, ayuda: _a, className: _c, tipo: _t, ...resto } = props;
  return <input id={id} aria-invalid={invalido} {...resto} />;
}
