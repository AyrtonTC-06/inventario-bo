import { useCallback, useEffect, useState, type DependencyList } from "react";

interface EstadoCarga<T> {
  datos: T | null;
  cargando: boolean;
  error: string;
}

/**
 * Carga datos asíncronos y expone { datos, cargando, error, recargar }.
 * `deps` controla cuándo se vuelve a pedir (como en useEffect).
 */
export function useCarga<T>(funcion: () => Promise<T>, deps: DependencyList = []) {
  const [estado, setEstado] = useState<EstadoCarga<T>>({ datos: null, cargando: true, error: "" });

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cargar = useCallback(funcion, deps);

  const recargar = useCallback(async () => {
    setEstado((e) => ({ ...e, cargando: true, error: "" }));
    try {
      setEstado({ datos: await cargar(), cargando: false, error: "" });
    } catch (e) {
      setEstado({ datos: null, cargando: false, error: e instanceof Error ? e.message : "Error inesperado." });
    }
  }, [cargar]);

  useEffect(() => { void recargar(); }, [recargar]);

  return { ...estado, recargar };
}
