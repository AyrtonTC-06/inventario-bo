import { Caja, COLOR, type CajaProps } from "./Caja";
import { Cinta } from "./Cinta";

/**
 * Escena principal: un almacén en marcha. La carretilla guarda una caja en la estantería y,
 * de regreso (animation-direction: alternate), la retira: una entrada y una salida.
 * Movimiento: clases almacen__* y cinta__* en ilustraciones.css.
 */
const SUELO = 432;
const NIVELES = [136, 252, 368];
const POSTES = [34, 226, 418];

/** Hueco del nivel central donde trabaja la carretilla. */
const HUECO: CajaProps = { x: 336, base: NIVELES[1]!, ancho: 66, alto: 56, tono: "blanco" };

const CAJAS: CajaProps[] = [
  { x: 56, base: NIVELES[0]!, ancho: 70, alto: 58, tono: "claro" },
  { x: 134, base: NIVELES[0]!, ancho: 70, alto: 42, tono: "medio" },
  { x: 248, base: NIVELES[0]!, ancho: 56, alto: 66, tono: "blanco" },
  { x: 312, base: NIVELES[0]!, ancho: 88, alto: 50, tono: "claro" },
  { x: 60, base: NIVELES[1]!, ancho: 84, alto: 64, tono: "medio" },
  { x: 152, base: NIVELES[1]!, ancho: 58, alto: 44, tono: "blanco" },
  { x: 246, base: NIVELES[1]!, ancho: 74, alto: 60, tono: "claro" },
  { x: 54, base: NIVELES[2]!, ancho: 76, alto: 50, tono: "claro" },
  { x: 62, base: NIVELES[2]! - 50, ancho: 56, alto: 30, tono: "medio" },
  { x: 138, base: NIVELES[2]!, ancho: 72, alto: 70, tono: "claro" },
  { x: 246, base: NIVELES[2]!, ancho: 92, alto: 68, tono: "medio" },
];

function Estanteria() {
  return (
    <g>
      {POSTES.map((x) => (
        <g key={x}>
          <rect x={x} y="40" width="13" height={SUELO - 40} fill={COLOR.poste} />
          <rect x={x + 9} y="40" width="4" height={SUELO - 40} fill={COLOR.posteSombra} />
          <path d={`M${x + 4.5} 52V${SUELO - 14}`} stroke={COLOR.suelo} strokeWidth="3" strokeDasharray="3 11" />
          <rect x={x - 5} y={SUELO - 7} width="23" height="7" rx="1" fill={COLOR.posteSombra} />
        </g>
      ))}
      {NIVELES.map((y, n) => (
        <g key={y}>
          <rect x="34" y={y} width="397" height="13" fill={COLOR.travesano} />
          <rect x="34" y={y + 9} width="397" height="4" fill={COLOR.travesanoSombra} />
          {["A", "B"].map((pasillo, i) => (
            <g key={pasillo} transform={`translate(${118 + i * 192} ${y - 1})`}>
              <rect width="34" height="16" rx="2" fill="#fff" />
              <text className="almacen__codigo" x="17" y="12.5" textAnchor="middle">{pasillo}{3 - n}</text>
            </g>
          ))}
        </g>
      ))}
    </g>
  );
}

/** Portón de carga con el día afuera. */
function Porton() {
  return (
    <g>
      <rect x="484" y="150" width="204" height={SUELO - 150} fill={COLOR.noche} />
      <rect x="496" y="162" width="180" height={SUELO - 162} fill="url(#almacen-cielo)" />
      <circle cx="634" cy="286" r="24" fill="#fff3d6" />
      <path d={`M496 ${SUELO - 58}c34-26 62-20 92-6s60-18 88-8V${SUELO}H496Z`} fill="#e08a52" />
      <path d={`M496 ${SUELO - 26}h180V${SUELO}H496Z`} fill="#8a5a5c" />
      <rect x="496" y="162" width="180" height="62" fill={COLOR.acero} />
      <path d="M496 177.500h180M496 193h180M496 208.500h180" stroke="#aaa498" strokeWidth="2" />
      <rect x="496" y="219" width="180" height="6" fill={COLOR.travesano} />
    </g>
  );
}

/** Carretilla elevadora mirando a la izquierda. Las horquillas se mueven aparte (almacen__horquilla). */
function Carretilla() {
  const y = SUELO + 12;
  return (
    <g className="almacen__carretilla">
      <ellipse cx="545" cy={y + 1} rx="96" ry="6" fill={COLOR.noche} opacity=".55" />
      {/* Mástil */}
      <rect x="434" y={y - 256} width="8" height="246" fill="#f4f1ea" />
      <rect x="448" y={y - 256} width="8" height="246" fill={COLOR.acero} />
      <path d={`M434 ${y - 253}h22M434 ${y - 132}h22`} stroke={COLOR.acero} strokeWidth="6" />
      <g className="almacen__horquilla">
        <g className="almacen__caja-horquilla"><Caja {...HUECO} base={y - 16} /></g>
        <path d={`M332 ${y - 13.5}h98v-50`} fill="none" stroke="#2a211b" strokeWidth="5" strokeLinejoin="round" />
        <rect x="427" y={y - 66} width="32" height="7" rx="2" fill="#2a211b" />
      </g>
      {/* Cabina */}
      <path d={`M478 ${y - 62}V${y - 146}h72l20 84`} fill="none" stroke="#2a211b" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
      {/* Conductor */}
      <path d={`M512 ${y - 60}v-24q0-16 16-16t16 16v24Z`} fill="#fff" />
      <path d={`M512 ${y - 78}h32`} stroke={COLOR.travesano} strokeWidth="6" />
      <path d={`M520 ${y - 88}l-26 12`} stroke="#fff" strokeWidth="8" strokeLinecap="round" />
      <circle cx="526" cy={y - 112} r="11" fill="#b87850" />
      <path d={`M512 ${y - 114}a14 13 0 0 1 28 0Z`} fill="#ffd23f" />
      <path d={`M508 ${y - 114}h32`} stroke="#ffd23f" strokeWidth="4" strokeLinecap="round" />
      <path d={`M496 ${y - 60}l-8-22`} stroke="#2a211b" strokeWidth="5" strokeLinecap="round" />
      {/* Chasis */}
      <path d={`M460 ${y - 14}v-40q0-10 10-10h34l12 16h36l8-22h36q18 0 18 20v36Z`} fill={COLOR.travesano} />
      <path d={`M460 ${y - 14}v-13h154v13Z`} fill={COLOR.travesanoSombra} />
      <path d={`M578 ${y - 56}h22M578 ${y - 48}h22`} stroke={COLOR.travesanoSombra} strokeWidth="3" strokeLinecap="round" />
      <circle className="almacen__baliza" cx="542" cy={y - 154} r="6" fill="#ffd23f" />
      {[486, 586].map((x) => (
        <g key={x} transform={`translate(${x} ${y - 17})`}>
          <g className="almacen__rueda">
            <circle r="18" fill="#2a211b" />
            <circle r="8" fill={COLOR.acero} />
            <path d="M-6 0H6M0-6V6" stroke="#2a211b" strokeWidth="2" />
          </g>
        </g>
      ))}
    </g>
  );
}

const ANCHO = 1440;
const ALTO = 860;
/** Línea donde la pared toca el suelo. */
const PISO = 640;
const LAMPARAS = [190, 560, 930, 1300];

/** Nave al fondo: vigas del techo, estanterías lejanas y lámparas. */
function Nave() {
  return (
    <g>
      <rect width={ANCHO} height={PISO} fill="url(#almacen-pared)" />
      <g fill="none" stroke="#2f7d74" strokeWidth="5">
        <path d={`M0 28H${ANCHO}M0 92H${ANCHO}`} />
        <path d={`M0 92${Array.from({ length: 24 }, (_, i) => `L${(i + 1) * 60} ${i % 2 ? 92 : 28}`).join("")}`} strokeWidth="3" />
      </g>
      {/* Estanterías lejanas */}
      <g fill="#23716a">
        {Array.from({ length: 11 }, (_, i) => <rect key={i} x={i * 142 + 6} y="250" width="7" height={PISO - 250} />)}
        {[330, 430, 530].map((y) => <rect key={y} y={y} width={ANCHO} height="7" />)}
      </g>
      <g fill="#1e6962">
        {Array.from({ length: 30 }, (_, i) => {
          const alto = 34 + ((i * 17) % 32);
          return [330, 430, 530].map((y, n) => ((i + n) % 4 === 3 ? null
            : <rect key={`${i}-${y}`} x={i * 47.3 + 20} y={y - alto + n * 4} width="36" height={alto - n * 4} />));
        })}
      </g>
      {LAMPARAS.map((x) => (
        <g key={x}>
          <polygon points={`${x - 34},168 ${x + 34},168 ${x + 190},${PISO} ${x - 190},${PISO}`} fill="url(#almacen-luz)" />
          <path d={`M${x} 92v46`} stroke={COLOR.noche} strokeWidth="4" />
          <path d={`M${x - 40} 168q4-32 40-32t40 32Z`} fill={COLOR.noche} />
          <rect x={x - 30} y="166" width="60" height="6" rx="3" fill="#ffe9b8" />
        </g>
      ))}
    </g>
  );
}

/** Fondo completo del login. Se recorta por arriba (YMax) para no perder la cinta ni la carretilla. */
export function EscenaAlmacen({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${ANCHO} ${ALTO}`} preserveAspectRatio="xMidYMax slice" role="img"
      aria-label="Almacén en funcionamiento: una carretilla guarda y retira cajas de la estantería mientras otras avanzan por la cinta transportadora">
      <defs>
        <linearGradient id="almacen-cielo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fc3f5" />
          <stop offset="1" stopColor="#ffd9a8" />
        </linearGradient>
        <linearGradient id="almacen-pared" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d4642" />
          <stop offset="1" stopColor="#1b6f67" />
        </linearGradient>
        <linearGradient id="almacen-luz" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9b8" stopOpacity=".26" />
          <stop offset="1" stopColor="#ffe9b8" stopOpacity="0" />
        </linearGradient>
      </defs>

      <Nave />
      <rect y={PISO} width={ANCHO} height={ALTO - PISO} fill={COLOR.suelo} />
      <path d={`M0 688H${ANCHO}`} stroke="#ffd23f" strokeWidth="6" />

      {/* Primer plano: SUELO (432) de estas piezas coincide con PISO */}
      <g transform={`translate(20 ${PISO - SUELO * 1.1}) scale(1.1)`}>
        <Porton />
        <polygon points={`496,${SUELO} 676,${SUELO} 640,480 420,480`} fill="#ffd9a8" opacity=".16" />
        {CAJAS.map((c, i) => <Caja key={i} {...c} />)}
        <g className="almacen__caja-estante"><Caja {...HUECO} /></g>
        <Estanteria />
        <Carretilla />
      </g>

      <Cinta y={808} lector={250} ancho={ANCHO} />
      <rect y="834" width={ANCHO} height="26" fill={COLOR.noche} />
    </svg>
  );
}
