import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";

type TipoToast = "exito" | "error";
type MostrarToast = (mensaje: string, tipo?: TipoToast) => void;

interface Toast {
  id: string;
  mensaje: string;
  tipo: TipoToast;
}

const ToastContext = createContext<MostrarToast | null>(null);

/** Notificaciones breves: const toast = useToast(); toast("Guardado") / toast(msg, "error"). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [lista, setLista] = useState<Toast[]>([]);

  const mostrar = useCallback<MostrarToast>((mensaje, tipo = "exito") => {
    const id = crypto.randomUUID();
    setLista((l) => [...l, { id, mensaje, tipo }]);
    setTimeout(() => setLista((l) => l.filter((t) => t.id !== id)), 3500);
  }, []);

  return (
    <ToastContext value={mostrar}>
      {children}
      <div className="toasts" aria-live="polite">
        {lista.map((t) => {
          const Icono = t.tipo === "error" ? CircleAlert : CircleCheck;
          return <div key={t.id} className={`toast toast--${t.tipo}`}><Icono size={18} aria-hidden="true" /><span>{t.mensaje}</span></div>;
        })}
      </div>
    </ToastContext>
  );
}

export function useToast(): MostrarToast {
  const contexto = useContext(ToastContext);
  if (!contexto) throw new Error("useToast debe usarse dentro de <ToastProvider>");
  return contexto;
}
