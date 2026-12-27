import type { LucideIcon } from "lucide-react";

export interface OpcionPestana<V extends string> {
  valor: V;
  etiqueta: string;
  icono?: LucideIcon;
}

interface PestanasProps<V extends string> {
  opciones: OpcionPestana<V>[];
  valor: V;
  onCambio: (valor: V) => void;
}

export function Pestanas<V extends string>({ opciones, valor, onCambio }: PestanasProps<V>) {
  return (
    <div className="pestanas" role="tablist">
      {opciones.map(({ valor: v, etiqueta, icono: Icono }) => (
        <button key={v} type="button" role="tab" aria-selected={valor === v}
          className={valor === v ? "activa" : ""} onClick={() => onCambio(v)}>
          {Icono && <Icono size={16} aria-hidden="true" />}
          {etiqueta}
        </button>
      ))}
    </div>
  );
}
