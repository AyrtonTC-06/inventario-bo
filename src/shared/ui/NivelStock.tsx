/** Barra de stock con una marca en el mínimo. La escala llega al doble del mínimo; por encima se muestra llena. */
export function NivelStock({ cantidad, minimo }: { cantidad: number; minimo: number }) {
  const tope = Math.max(minimo * 2, 1);
  const lleno = Math.min(100, (cantidad / tope) * 100);
  const tono = cantidad === 0 ? "error" : cantidad <= minimo ? "alerta" : "exito";
  return (
    <span className={`nivel nivel--${tono}`} aria-hidden="true">
      <i style={{ width: `${lleno}%` }} />
      {minimo > 0 && <b />}
    </span>
  );
}
