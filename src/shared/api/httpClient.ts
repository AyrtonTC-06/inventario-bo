import { tokenStore, type Tokens } from "./tokenStore";

/** Error de la API. `detalles`: errores de validación por campo ({ campo: "mensaje" }). `cuerpo`: respuesta completa. */
export class ApiError extends Error {
  readonly status: number;
  readonly detalles?: Record<string, string>;
  readonly cuerpo?: unknown;

  constructor(mensaje: string, status: number, detalles?: Record<string, string>, cuerpo?: unknown) {
    super(mensaje);
    this.status = status;
    this.detalles = detalles;
    this.cuerpo = cuerpo;
  }

  /** Mensaje de validación de un campo (o null). */
  campo(nombre: string): string | null {
    return this.detalles?.[nombre] ?? null;
  }
}

/** Respuesta de error de Spring (RFC 9457, ProblemDetail). */
interface ProblemDetail {
  title?: string;
  detail?: string;
  status?: number;
  errores?: Record<string, string>;
}

/** Emite "no-autorizado" (con el motivo en `detail`) cuando la sesión ya no se puede recuperar. */
export const httpEventos = new EventTarget();

/**
 * Peticiones en curso, para el indicador de carga global (IndicadorCarga).
 * Opciones por petición: `silenciosa` (no muestra el indicador) y `textoCarga` (ej. "Ingresando").
 */
export const cargaGlobal = (() => {
  const pendientes = new Map<number, { texto: string; inmediata: boolean }>();
  /** Tiene prioridad la carga inmediata (cambio de sección); si no hay, la más antigua. */
  const actual = () => { const lista = [...pendientes.values()]; return lista.find((p) => p.inmediata) ?? lista[0]; };
  let siguiente = 0;
  const eventos = new EventTarget();
  const avisar = () => eventos.dispatchEvent(new Event("cambio"));
  return {
    eventos,
    /** `inmediata`: se muestra sin esperar (cambio de sección). */
    iniciar(texto: string, inmediata = false): number { const id = ++siguiente; pendientes.set(id, { texto, inmediata }); avisar(); return id; },
    terminar(id: number): void { pendientes.delete(id); avisar(); },
    /** Texto de la petición más antigua en curso (ej. "Generando PDF" mientras trae sus datos), o null. */
    estado: (): string | null => actual()?.texto ?? null,
    esInmediata: (): boolean => actual()?.inmediata ?? false,
  };
})();

// Rutas donde un 401 significa "credenciales incorrectas", no "token expirado": no se intenta refrescar.
const RUTAS_SIN_REFRESCO = ["/auth/login", "/auth/refresh", "/auth/logout"];

// Mensajes por defecto cuando la respuesta no trae cuerpo (p. ej. el 403 del gateway).
const MENSAJES_POR_ESTADO: Record<number, string> = {
  403: "No tienes permiso para realizar esta acción.",
  413: "El archivo supera el tamaño permitido (2 MB).",
  503: "El servicio no está disponible en este momento. Intenta en unos segundos.",
};

let refrescoEnCurso: Promise<boolean> | null = null;

/**
 * Pide un par de tokens nuevo con el refresh token. Devuelve true si lo logró.
 * - Dentro de la pestaña: si 5 peticiones reciben 401 a la vez, comparten UNA sola llamada a /refresh.
 * - Entre pestañas: navigator.locks hace que se turnen. Como el refresh token rota en cada uso,
 *   dos pestañas usando el mismo a la vez dispararían la detección de reutilización y se cerrarían TODAS las sesiones.
 */
export function refrescarTokens(): Promise<boolean> {
  refrescoEnCurso ??= navigator.locks
    .request("inventario-refresh", async () => {
      // Se lee DENTRO del lock: si otra pestaña acaba de rotarlo, aquí ya está el nuevo.
      const refreshToken = tokenStore.getRefresh();
      if (!refreshToken) return false;
      try {
        const res = await fetch("/api/auth/refresh", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
        });
        if (!res.ok) {
          tokenStore.limpiar();
          return false;
        }
        tokenStore.guardar((await res.json()) as Tokens);
        return true;
      } catch {
        return false; // Sin conexión: no se borra la sesión, quizá vuelva la red.
      }
    })
    .finally(() => { refrescoEnCurso = null; });
  return refrescoEnCurso;
}

type Metodo = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface OpcionesPeticion {
  headers?: Record<string, string>;
  /** No muestra el indicador de carga global. */
  silenciosa?: boolean;
  /** Texto del indicador de carga (ej. "Guardando"). */
  textoCarga?: string;
}

interface Peticion {
  method: Metodo;
  body?: unknown;
  headers?: Record<string, string>;
}

async function request<T>(ruta: string, method: Metodo, body: unknown, opciones: OpcionesPeticion = {}): Promise<T> {
  const { headers, silenciosa = false, textoCarga = method === "GET" ? "Cargando" : "Procesando" } = opciones;
  const carga = silenciosa ? null : cargaGlobal.iniciar(textoCarga);
  try {
    return await enviar<T>(ruta, { method, body, headers });
  } finally {
    if (carga) cargaGlobal.terminar(carga);
  }
}

async function enviar<T>(ruta: string, peticion: Peticion, puedeReintentar = true): Promise<T> {
  let res: Response;
  try {
    res = await ejecutar(ruta, peticion);
  } catch {
    throw new ApiError("No se pudo conectar con el servidor.", 0);
  }

  const admiteRefresco = !RUTAS_SIN_REFRESCO.some((r) => ruta.startsWith(r));
  if (res.status === 401 && admiteRefresco && puedeReintentar && (await refrescarTokens())) {
    return enviar<T>(ruta, peticion, false); // Un solo reintento, con el token nuevo.
  }

  const datos: unknown = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    const problema = (datos ?? {}) as ProblemDetail;
    const mensaje = problema.detail ?? MENSAJES_POR_ESTADO[res.status] ?? problema.title ?? "Error inesperado.";
    if (res.status === 401 && admiteRefresco) {
      tokenStore.limpiar();
      httpEventos.dispatchEvent(new CustomEvent("no-autorizado", { detail: "Tu sesión expiró. Vuelve a iniciar sesión." }));
    }
    throw new ApiError(mensaje, res.status, problema.errores, datos);
  }
  return datos as T;
}

function ejecutar(ruta: string, { method, body, headers }: Peticion): Promise<Response> {
  const esFormData = body instanceof FormData;
  const token = tokenStore.getAccess();
  return fetch(`/api${ruta}`, {
    method,
    headers: {
      ...(body !== undefined && !esFormData && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...headers,
    },
    body: body === undefined ? undefined : esFormData ? body : JSON.stringify(body),
  });
}

type ValorQuery = string | number | boolean | null | undefined;

/** Convierte { a: 1, b: undefined } en "?a=1" (omite vacíos). */
export function query(params: Record<string, ValorQuery> = {}): string {
  const pares = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => [k, String(v)]);
  const q = new URLSearchParams(pares);
  return q.size ? `?${q}` : "";
}

export const http = {
  get: <T>(ruta: string, opciones?: OpcionesPeticion) => request<T>(ruta, "GET", undefined, opciones),
  post: <T>(ruta: string, body?: unknown, opciones?: OpcionesPeticion) => request<T>(ruta, "POST", body, opciones),
  put: <T>(ruta: string, body?: unknown, opciones?: OpcionesPeticion) => request<T>(ruta, "PUT", body, opciones),
  patch: <T>(ruta: string, body?: unknown, opciones?: OpcionesPeticion) => request<T>(ruta, "PATCH", body, opciones),
  delete: <T = void>(ruta: string, opciones?: OpcionesPeticion) => request<T>(ruta, "DELETE", undefined, opciones),
};
