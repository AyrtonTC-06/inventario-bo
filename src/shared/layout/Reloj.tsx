import { useEffect, useState } from "react";

const ZONA = "America/Lima";
const hora = new Intl.DateTimeFormat("es-PE", { timeZone: ZONA, hour: "2-digit", minute: "2-digit", hour12: false });
const fecha = new Intl.DateTimeFormat("es-PE", { timeZone: ZONA, weekday: "short", day: "2-digit", month: "short" });

/** Fecha y hora de Lima. Tiene su propio estado para que solo él se redibuje. */
export function Reloj() {
  const [ahora, setAhora] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setAhora(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);

  return (
    <time className="reloj" dateTime={ahora.toISOString()} aria-label="Fecha y hora de Lima">
      <span className="reloj__fecha">{fecha.format(ahora)}</span>
      <span className="reloj__hora">{hora.format(ahora)}</span>
    </time>
  );
}
