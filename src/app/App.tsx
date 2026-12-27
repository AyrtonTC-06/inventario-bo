import { RouterProvider } from "react-router";
import { AuthProvider } from "../features/auth/AuthContext";
import { ToastProvider } from "../shared/ui/Toasts";
import { IndicadorCarga } from "../shared/ui/IndicadorCarga";
import { router } from "./router";

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
      <IndicadorCarga />
    </ToastProvider>
  );
}
