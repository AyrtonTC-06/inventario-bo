// Anchos alternados barra/espacio: solo decorativo, no codifica el texto.
const ANCHOS = [3, 1, 1, 2, 2, 1, 4, 2, 1, 1, 3, 2, 1, 3, 2, 1, 1, 2, 4, 1, 2, 2, 1, 1, 3, 1, 2, 3, 1, 2, 1, 1, 4, 2, 2, 1, 1, 2, 3, 1, 1, 2, 2, 1, 3];
const TOTAL = ANCHOS.reduce((a, b) => a + b, 0);

/** Código de barras decorativo con su texto debajo. */
export function CodigoBarras({ codigo }: { codigo: string }) {
  let x = 0;
  const trazos = ANCHOS.map((ancho, i) => {
    const trazo = i % 2 === 0 ? `M${x} 0h${ancho}v30h${-ancho}Z` : "";
    x += ancho;
    return trazo;
  }).join("");
  return (
    <span className="codigo-barras" aria-hidden="true">
      <svg viewBox={`0 0 ${TOTAL} 30`} preserveAspectRatio="none"><path d={trazos} fill="currentColor" /></svg>
      <small>{codigo}</small>
    </span>
  );
}
