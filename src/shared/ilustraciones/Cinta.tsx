import { useId } from "react";
import { Caja, COLOR, type CajaProps } from "./Caja";

/** El patrón de cajas se repite cada PERIODO: por eso la animación no tiene saltos (ver .cinta__cajas). */
const PERIODO = 540;
const PATRON: Omit<CajaProps, "base">[] = [
  { x: 30, ancho: 78, alto: 56, tono: "claro" },
  { x: 205, ancho: 58, alto: 72, tono: "blanco" },
  { x: 370, ancho: 92, alto: 48, tono: "medio" },
];

interface CintaProps {
  /** Altura de la superficie de la cinta. */
  y: number;
  /** Posición horizontal del arco lector. */
  lector: number;
  ancho?: number;
}

/**
 * Cinta transportadora: las cajas pasan por el lector y salen con el sello de "registrada".
 * Las cajas se dibujan dos veces (sin sello y con sello) y cada copia se recorta a un lado del lector.
 */
export function Cinta({ y, lector, ancho = 720 }: CintaProps) {
  const repeticiones = Array.from({ length: Math.ceil(ancho / PERIODO) + 1 }, (_, i) => i - 1);
  const rodillos = Array.from({ length: Math.ceil(ancho / 56) }, (_, i) => 24 + i * 56);
  const id = useId();
  const cajas = (sellada: boolean) => (
    <g className="cinta__cajas">
      {repeticiones.flatMap((r) => PATRON.map((c, i) => <Caja key={`${r}-${i}`} {...c} x={c.x + r * PERIODO} base={y} sellada={sellada} />))}
    </g>
  );

  return (
    <g>
      <defs>
        <clipPath id={`${id}-antes`}><rect x="0" y={y - 130} width={lector} height="130" /></clipPath>
        <clipPath id={`${id}-despues`}><rect x={lector} y={y - 130} width={ancho - lector} height="130" /></clipPath>
        <linearGradient id={`${id}-luz`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffb27a" stopOpacity=".85" />
          <stop offset="1" stopColor="#ff7a1a" stopOpacity=".12" />
        </linearGradient>
      </defs>

      {/* Poste trasero del lector */}
      <rect x={lector + 16} y={y - 100} width="8" height="104" fill={COLOR.posteSombra} />

      <g clipPath={`url(#${id}-antes)`}>{cajas(false)}</g>
      <g clipPath={`url(#${id}-despues)`}>{cajas(true)}</g>

      {/* Lector: haz de luz y cabezal */}
      <polygon className="cinta__haz" points={`${lector - 5},${y - 92} ${lector + 5},${y - 92} ${lector + 24},${y} ${lector - 24},${y}`} fill={`url(#${id}-luz)`} />
      <rect x={lector - 34} y={y - 116} width="68" height="24" rx="5" fill="#fff" />
      <rect x={lector - 34} y={y - 99} width="68" height="7" fill={COLOR.acero} />
      <circle className="cinta__luz" cx={lector + 21} cy={y - 107} r="4" fill={COLOR.verde} />
      <rect x={lector - 25} y={y - 110} width="30" height="5" rx="2.5" fill={COLOR.noche} />

      {/* Cinta y rodillos */}
      <rect x="-10" y={y} width={ancho + 20} height="26" fill={COLOR.noche} />
      <path className="cinta__banda" d={`M-40 ${y + 2.5}H${ancho + 20}`} stroke={COLOR.travesano} strokeWidth="5" strokeDasharray="42 12" />
      {rodillos.map((x) => (
        <g key={x} transform={`translate(${x} ${y + 15})`}>
          <g className="cinta__rodillo">
            <circle r="7.5" fill={COLOR.acero} />
            <path d="M-5 0H5" stroke={COLOR.noche} strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>
      ))}
    </g>
  );
}

/** Solo la cinta, para el banner del dashboard. */
export function EscenaCinta({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 720 170" preserveAspectRatio="xMidYMax slice" role="img"
      aria-label="Cajas que avanzan por una cinta transportadora y quedan registradas al pasar por el lector">
      <Cinta y={136} lector={360} />
      <rect y="162" width="720" height="8" fill={COLOR.noche} />
    </svg>
  );
}
