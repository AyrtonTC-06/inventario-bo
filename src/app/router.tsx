import { createBrowserRouter } from "react-router";
import { MODULOS, PerfilPage } from "./modulos";
import { AppLayout } from "../shared/layout/AppLayout";
import { LoginPage } from "../features/auth/pages/LoginPage";
import { ProtectedRoute } from "../features/auth/components/ProtectedRoute";
import { RequireModule } from "../features/auth/components/RequireModule";
import { Mensaje } from "../shared/ui/Mensaje";
import { ErrorPagina } from "../shared/ui/ErrorPagina";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage />, errorElement: <ErrorPagina /> },
  {
    element: <ProtectedRoute />,
    errorElement: <ErrorPagina />,
    children: [
      {
        element: <AppLayout />,
        children: [
          ...MODULOS.map((m) => ({
            path: m.ruta,
            element: <RequireModule modulo={m}><m.Pagina /></RequireModule>,
          })),
          { path: "/perfil", element: <PerfilPage /> },
          { path: "*", element: <Mensaje titulo="Página no encontrada" /> },
        ],
      },
    ],
  },
]);
