import { lazy, type ComponentType, type LazyExoticComponent } from "react";
import { Bell, Boxes, LayoutDashboard, Package, Users, type LucideIcon } from "lucide-react";
import type { Permiso } from "../features/auth/tipos";

const MARCA_RECARGA = "recargado-por-version";

/**
 * Carga diferida de una página. Si falla porque se publicó una versión nueva
 * (los archivos cambian de nombre en cada despliegue), recarga UNA vez para traerla.
 */
const pagina = (importar: () => Promise<{ default: ComponentType }>): LazyExoticComponent<ComponentType> =>
  lazy(() => importar()
    .then((m) => { sessionStorage.removeItem(MARCA_RECARGA); return m; })
    .catch((error: unknown) => {
      if (sessionStorage.getItem(MARCA_RECARGA)) throw error;
      sessionStorage.setItem(MARCA_RECARGA, "1");
      window.location.reload();
      return new Promise<never>(() => {}); // espera la recarga
    }));

export interface Modulo {
  clave: string;
  Icono: LucideIcon;
  ruta: string;
  etiqueta: string;
  /** Permiso que habilita el módulo. Sin permiso = visible para cualquier usuario con sesión. */
  permiso?: Permiso;
  Pagina: LazyExoticComponent<ComponentType>;
}

// Registro de módulos del BO: el menú y las rutas aparecen solo si el usuario tiene el permiso.
// Ocultar un módulo es comodidad visual: la seguridad real la aplican el gateway y cada microservicio.
export const MODULOS: Modulo[] = [
  { clave: "dashboard", Icono: LayoutDashboard, ruta: "/", etiqueta: "Dashboard", Pagina: pagina(() => import("../features/dashboard/DashboardPage")) },
  { clave: "productos", Icono: Package, ruta: "/productos", etiqueta: "Productos", permiso: "producto:leer", Pagina: pagina(() => import("../features/productos/ProductosPage")) },
  { clave: "inventario", Icono: Boxes, ruta: "/inventario", etiqueta: "Inventario", permiso: "inventario:leer", Pagina: pagina(() => import("../features/inventario/InventarioPage")) },
  { clave: "notificaciones", Icono: Bell, ruta: "/notificaciones", etiqueta: "Alertas de stock", permiso: "notificacion:leer", Pagina: pagina(() => import("../features/notificaciones/NotificacionesPage")) },
  { clave: "usuarios", Icono: Users, ruta: "/usuarios", etiqueta: "Usuarios y roles", permiso: "usuario:gestionar", Pagina: pagina(() => import("../features/usuarios/UsuariosPage")) },
];

/** Páginas disponibles para todo usuario con sesión (no dependen de permisos). */
export const PerfilPage = pagina(() => import("../features/perfil/PerfilPage"));
