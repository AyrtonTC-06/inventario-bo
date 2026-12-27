import { Caja, COLOR } from "./Caja";

/** Indicador de carga: cae un producto en la caja, se cierran las solapas y se pega la cinta. */
export function CajaCarga() {
  return (
    <svg className="caja-carga" viewBox="0 0 240 230" aria-hidden="true">
      <ellipse cx="120" cy="222" rx="104" ry="7" fill={COLOR.noche} opacity=".35" />
      <path d="M10 82h220v14H10Z" fill="#8f5f2a" />
      <g className="caja-carga__producto"><Caja x={88} base={140} ancho={64} alto={50} tono="blanco" /></g>
      <path className="caja-carga__solapa" d="M10 84 -2 46h112l10 38Z" fill="#f3cf9f" />
      <path className="caja-carga__solapa" d="M230 84l12-38H130l-10 38Z" fill="#e6b87f" />
      <path d="M10 82h220v128q0 10-10 10H20q-10 0-10-10Z" fill="#e3b47c" />
      <path d="M10 82h220v5H10Z" fill="#f3cf9f" />
      <path className="caja-carga__cinta" d="M105 82h30v36l-5-4-5 4-5-4-5 4-5-4-5 4Z" fill={COLOR.travesano} />
      <g fill="none" stroke={COLOR.noche} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M30 116v-16M25 105l5-5 5 5M46 116v-16M41 105l5-5 5 5M24 121h28" />
        <path d="M194 100h14c0 8-2 11-7 11s-7-3-7-11ZM201 111v8M196 120h10" />
      </g>
    </svg>
  );
}

/** Estado vacío: caja abierta esperando contenido. */
export function CajaVacia() {
  return (
    <svg className="caja-vacia" width="120" height="96" viewBox="0 0 120 96" aria-hidden="true">
      <ellipse cx="60" cy="88" rx="42" ry="5" fill={COLOR.noche} opacity=".1" />
      <path d="M28 40h64v12H28Z" fill="#8f5f2a" />
      <g className="caja-vacia__etiqueta">
        <rect x="46" y="10" width="28" height="36" rx="3" fill="#fff" stroke={COLOR.acero} strokeWidth="1.5" />
        <path d="M52 19h16M52 26h16M52 33h9" stroke={COLOR.poste} strokeWidth="2.5" strokeLinecap="round" />
      </g>
      <path d="M28 44h64v42H28Z" fill="#e3b47c" />
      <path d="M80 44h12v42H80Z" fill="#c99455" />
      <path d="M28 44 12 56h16ZM92 44l16 12H92Z" fill="#f3cf9f" />
      <path d="M36 72h18v8H36Z" fill="#fff" />
    </svg>
  );
}

/** Acompaña al formulario de movimientos: la caja entra al estante o sale de él. */
export function CajaMovimiento({ tipo }: { tipo: "ENTRADA" | "SALIDA" }) {
  const entrada = tipo === "ENTRADA";
  return (
    <svg className="caja-movimiento" viewBox="0 0 320 96" aria-hidden="true">
      <rect width="320" height="96" fill="#0f6b62" />
      <rect y="82" width="320" height="14" fill={COLOR.suelo} />
      <Caja x={196} base={72} ancho={38} alto={44} tono="medio" />
      <g key={tipo} className={entrada ? "caja-movimiento__entra" : "caja-movimiento__sale"}>
        <Caja x={246} base={72} ancho={44} alto={38} tono="blanco" />
      </g>
      <rect x="178" y="10" width="8" height="74" fill={COLOR.poste} />
      <rect x="300" y="10" width="8" height="74" fill={COLOR.poste} />
      <rect x="178" y="72" width="130" height="8" fill={COLOR.travesano} />
      <g className={entrada ? "caja-movimiento__flechas" : "caja-movimiento__flechas caja-movimiento__flechas--salida"} fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        {[0, 1, 2].map((i) => <path key={i} d={entrada ? `M${30 + i * 22} 32l12 14-12 14` : `M${42 + i * 22} 32l-12 14 12 14`} />)}
      </g>
    </svg>
  );
}
