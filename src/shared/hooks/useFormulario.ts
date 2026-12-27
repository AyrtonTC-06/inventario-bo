import { useState, type ChangeEvent } from "react";
import { ApiError } from "../api/httpClient";

type EventoCampo = ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>;

/** Estado de un formulario: valores, cambio por campo y error de la API. */
export function useFormulario<T extends object>(inicial: T) {
  const [valores, setValores] = useState<T>(inicial);
  const [error, setError] = useState<Error | null>(null);
  const [enviando, setEnviando] = useState(false);

  /** Handler para onChange: acepta el evento de un input/select/textarea o directamente el valor. */
  const cambiar = <K extends keyof T>(campo: K) => (e: EventoCampo | T[K]) => {
    const valor = esEvento(e)
      ? (e.target instanceof HTMLInputElement && e.target.type === "checkbox" ? e.target.checked : e.target.value)
      : e;
    setValores((x) => ({ ...x, [campo]: valor }));
  };

  /** Ejecuta fn mostrando "enviando" y guardando el error si falla. */
  async function enviar<R>(fn: (valores: T) => Promise<R>): Promise<R | undefined> {
    setError(null);
    setEnviando(true);
    try {
      return await fn(valores);
    } catch (e) {
      setError(e instanceof Error ? e : new Error("Error inesperado."));
      return undefined;
    } finally {
      setEnviando(false);
    }
  }

  const errorDe = (campo: keyof T & string): string | null => (error instanceof ApiError ? error.campo(campo) : null);
  const errorGeneral = error && !(error instanceof ApiError && error.detalles) ? error.message : null;

  return { valores, setValores, cambiar, enviar, enviando, error, errorDe, errorGeneral };
}

function esEvento(e: unknown): e is EventoCampo {
  return typeof e === "object" && e !== null && "target" in e;
}
