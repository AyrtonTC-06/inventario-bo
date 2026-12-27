/** Colores de las ilustraciones: postes amarillos, travesaños naranjas y cartón sobre verde petróleo. */
export const COLOR = {
  poste: "#ffc233",
  posteSombra: "#dd9a10",
  travesano: "#ff7a1a",
  travesanoSombra: "#d9590a",
  suelo: "#0c3b38",
  noche: "#2b1a0f",
  acero: "#d9d5cc",
  verde: "#35b26b",
} as const;

const CARTON = {
  claro: { cara: "#e3b47c", sombra: "#c99455", luz: "#f3cf9f", cinta: "#f7e3c4" },
  medio: { cara: "#cf9857", sombra: "#ad7738", luz: "#e6b87f", cinta: "#ecd0a4" },
  blanco: { cara: "#f4f1ea", sombra: "#d3cfc4", luz: "#ffffff", cinta: "#ff7a1a" },
} as const;

export type TonoCaja = keyof typeof CARTON;

export interface CajaProps {
  x: number;
  /** Línea donde se apoya la caja (no su borde superior). */
  base: number;
  ancho: number;
  alto: number;
  tono?: TonoCaja;
  /** Sello verde de "registrada". */
  sellada?: boolean;
}

/** Caja de cartón con cinta, etiqueta y sombra lateral. */
export function Caja({ x, base, ancho, alto, tono = "claro", sellada = false }: CajaProps) {
  const c = CARTON[tono];
  return (
    <g transform={`translate(${x} ${base - alto})`}>
      <rect width={ancho} height={alto} rx="2" fill={c.cara} />
      <rect x={ancho * 0.82} width={ancho * 0.18} height={alto} fill={c.sombra} />
      <rect width={ancho} height="3" rx="1.5" fill={c.luz} />
      <rect x={ancho * 0.4} width={ancho * 0.16} height={alto * 0.34} fill={c.cinta} />
      <g transform={`translate(${ancho * 0.1} ${alto - 18})`}>
        <rect width="20" height="12" rx="1" fill="#fff" />
        <path d="M3 3v6M6 3v6M8 3v6M11 3v6M14 3v6M17 3v6" stroke={COLOR.noche} strokeWidth="1.1" />
      </g>
      {sellada && (
        <g transform={`translate(${ancho - 8} 6)`}>
          <circle r="11" fill={COLOR.verde} />
          <path d="M-5 0l3.5 3.8L5-3.8" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
}
