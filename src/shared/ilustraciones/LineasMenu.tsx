import { COLOR } from "./Caja";

/**
 * Dibujo animado del hueco libre del menú lateral: un circuito de cintas por el que viajan cajas
 * y una pila de cajas isométricas a la que baja una más. Se ancla abajo: si hay poco alto, se recorta
 * por arriba y nunca pasa por detrás de las opciones.
 * Los recorridos se repiten en ilustraciones.css (offset-path de .menu-lineas__caja--*).
 */
const CIRCUITO = "M270 100H34Q18 100 18 116V384Q18 400 34 400H270";
const RAMAL = "M-20 160H80Q96 160 96 176V190Q96 206 112 206H190Q206 206 206 222V356Q206 372 222 372H270";

/** Cubo isométrico de contorno; (x, y) es el vértice central de su cara superior. */
function Cubo({ x, y, s }: { x: number; y: number; s: number }) {
  const a = s * 0.866;
  const b = s / 2;
  return (
    <g strokeLinejoin="round">
      <path d={`M${x} ${y - s}l${a} ${b}v${s}l${-a} ${b}l${-a} ${-b}v${-s}Z`} fill="#4a2e1c" />
      <path d={`M${x} ${y - s}l${a} ${b}l${-a} ${b}l${-a} ${-b}Z`} fill="#6b452b" />
      <path d={`M${x - a} ${y - b}L${x} ${y}L${x + a} ${y - b}M${x} ${y}v${s}M${x - a * 0.5} ${y - s * 0.75}l${a} ${b}`} fill="none" />
    </g>
  );
}

const NODOS: [number, number][] = [[130, 100], [18, 250], [96, 183], [206, 290]];
const VIAJERAS = ["a", "b", "c"];

export function LineasMenu() {
  return (
    <div className="menu-lineas" aria-hidden="true">
      <svg viewBox="0 0 248 416">
        <g fill="none" strokeLinecap="round">
          <path d={CIRCUITO} stroke="#6b452b" strokeWidth="7" />
          <path className="menu-lineas__flujo" d={CIRCUITO} stroke="#e3b47c" strokeOpacity=".55" strokeWidth="1.5" strokeDasharray="6 12" />
          <path d={RAMAL} stroke="#5a3924" strokeWidth="5" />
          <path className="menu-lineas__flujo menu-lineas__flujo--lento" d={RAMAL} stroke={COLOR.travesano} strokeOpacity=".7" strokeWidth="1.5" strokeDasharray="3 15" />
        </g>

        {NODOS.map(([x, y], i) => (
          <g key={i}>
            <circle className="menu-lineas__pulso" style={{ animationDelay: `${i * 0.6}s` }} cx={x} cy={y} r="9" fill={COLOR.poste} />
            <circle cx={x} cy={y} r="3.5" fill={COLOR.poste} />
          </g>
        ))}

        <g stroke="#c99455" strokeWidth="1.5">
          <Cubo x={85} y={356} s={30} />
          <Cubo x={139} y={356} s={30} />
          <g className="menu-lineas__baja"><Cubo x={112} y={310} s={30} /></g>
        </g>

        {VIAJERAS.map((v) => (
          <g key={v} className={`menu-lineas__caja menu-lineas__caja--${v}`}>
            <rect x="-8" y="-8" width="16" height="16" rx="2" fill={v === "b" ? COLOR.travesano : "#e3b47c"} />
            <path d="M-2.5-8h5v6h-5Z" fill="#fff" fillOpacity=".75" />
          </g>
        ))}
      </svg>
    </div>
  );
}
