import { Suspense, useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router";
import { LogOut, PanelLeft, ShieldCheck, UserRound } from "lucide-react";
import { MODULOS } from "../../app/modulos";
import { NOMBRE_TIENDA } from "../../app/config";
import { useAuth, useUsuario } from "../../features/auth/AuthContext";
import { useRefrescarPerfilAlNavegar } from "../../features/auth/useRefrescarPerfilAlNavegar";
import { cargaGlobal } from "../api/httpClient";
import { LineasMenu } from "../ilustraciones/LineasMenu";
import { Avatar } from "../ui/Avatar";
import { Cargando } from "../ui/Cargando";
import { LogoMarca } from "../ui/Logo";
import { Reloj } from "./Reloj";

const CLAVE_CONTRAIDA = "menu-contraido";
/** Tiempo que se ve la caja de carga al cambiar de sección: lo justo para que se cierre y se encinte. */
const CARGA_SECCION_MS = 950;
const esMovil = () => window.matchMedia("(max-width: 900px)").matches;

/** Título de la sección actual para la barra superior. */
function tituloDe(pathname: string): string {
  if (pathname.startsWith("/perfil")) return "Mi perfil";
  const modulo = MODULOS.find((m) => (m.ruta === "/" ? pathname === "/" : pathname.startsWith(m.ruta)));
  return modulo?.etiqueta ?? "";
}

/**
 * Estructura de la app: menú lateral + barra superior + contenido.
 * Escritorio: el botón de menú contrae la barra lateral a solo iconos.
 * Móvil: el mismo botón abre el menú como panel deslizable.
 */
export function AppLayout() {
  const { tienePermiso, cerrarSesion } = useAuth();
  const usuario = useUsuario();
  const visibles = MODULOS.filter((m) => !m.permiso || tienePermiso(m.permiso));
  const { pathname } = useLocation();
  const [contraida, setContraida] = useState(() => localStorage.getItem(CLAVE_CONTRAIDA) === "1");
  const [abiertaMovil, setAbiertaMovil] = useState(false);

  useEffect(() => setAbiertaMovil(false), [pathname]);
  useRefrescarPerfilAlNavegar(pathname);

  // Al entrar a cada sección se muestra el indicador global; si sus datos tardan más, sigue hasta que lleguen.
  useEffect(() => {
    const id = cargaGlobal.iniciar(`Cargando ${tituloDe(pathname).toLowerCase()}`.trim(), true);
    const espera = setTimeout(() => cargaGlobal.terminar(id), CARGA_SECCION_MS);
    return () => { clearTimeout(espera); cargaGlobal.terminar(id); };
  }, [pathname]);

  function alternarMenu() {
    if (esMovil()) return setAbiertaMovil((a) => !a);
    setContraida((c) => {
      localStorage.setItem(CLAVE_CONTRAIDA, c ? "0" : "1");
      return !c;
    });
  }

  return (
    <div className={`app ${contraida ? "app--contraida" : ""} ${abiertaMovil ? "app--menu-abierto" : ""}`}>
      <aside className="lateral" aria-label="Menú principal">
        <div className="lateral__marca">
          <LogoMarca tamano={36} />
          <span>{NOMBRE_TIENDA}</span>
        </div>

        <p className="lateral__seccion">Operación</p>
        <nav className="lateral__nav">
          {visibles.map(({ clave, ruta, etiqueta, Icono }) => (
            <NavLink key={clave} to={ruta} end={ruta === "/"} title={etiqueta}>
              <Icono size={19} aria-hidden="true" /><span>{etiqueta}</span>
            </NavLink>
          ))}
        </nav>

        <p className="lateral__seccion">Cuenta</p>
        <nav className="lateral__nav">
          <NavLink to="/perfil" title="Mi perfil"><UserRound size={19} aria-hidden="true" /><span>Mi perfil</span></NavLink>
        </nav>

        <LineasMenu />

        <div className="lateral__pie">
          <ShieldCheck size={18} aria-hidden="true" />
          <span><strong>JWT + permisos</strong>El gateway valida cada petición.</span>
        </div>
      </aside>
      <button type="button" className="app__velo" aria-label="Cerrar menú" onClick={() => setAbiertaMovil(false)} tabIndex={-1} />

      <div className="app__principal">
        <header className="superior">
          <button type="button" className="superior__boton" onClick={alternarMenu} aria-label="Mostrar u ocultar el menú">
            <PanelLeft size={20} />
          </button>
          <p className="superior__ruta">
            <span>{NOMBRE_TIENDA}</span>
            <strong>{tituloDe(pathname)}</strong>
          </p>
          <div className="superior__derecha">
            <Reloj />
            <NavLink to="/perfil" className="superior__perfil" title="Mi perfil">
              <Avatar usuario={usuario} tamano={32} />
              <span className="superior__usuario">
                <strong>{usuario.nombre.split(" ")[0]}</strong>
                <small>{usuario.rol}</small>
              </span>
            </NavLink>
            <button type="button" className="superior__boton superior__salir" onClick={cerrarSesion} title="Cerrar sesión" aria-label="Cerrar sesión">
              <LogOut size={19} />
            </button>
          </div>
        </header>
        <main className="contenido">
          <Suspense fallback={<Cargando />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
