const soles = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" });
const fecha = new Intl.DateTimeFormat("es-PE", { dateStyle: "medium", timeZone: "America/Lima" });
const fechaHora = new Intl.DateTimeFormat("es-PE", { dateStyle: "short", timeStyle: "short", timeZone: "America/Lima" });

type Fecha = string | number | Date | null | undefined;

export const moneda = (n: number | string | null | undefined): string => soles.format(Number(n ?? 0));
export const formatoFecha = (f: Fecha): string => (f ? fecha.format(new Date(f)) : "—");
export const formatoFechaHora = (f: Fecha): string => (f ? fechaHora.format(new Date(f)) : "—");

/** Iniciales para el avatar: "Juan Pérez" → "JP". */
export const iniciales = (nombre: string | null | undefined): string =>
  (nombre ?? "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
