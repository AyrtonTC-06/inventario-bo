import { Navigate } from "react-router";
import { ArrowUp, ShieldCheck, Umbrella, Wine } from "lucide-react";
import { useAuth } from "../AuthContext";
import { PasoCredenciales } from "../components/PasoCredenciales";
import { EscenaAlmacen } from "../../../shared/ilustraciones/EscenaAlmacen";
import { Cargando } from "../../../shared/ui/Cargando";
import { CodigoBarras } from "../../../shared/ui/CodigoBarras";
import { Logo } from "../../../shared/ui/Logo";
import { NOMBRE_TIENDA } from "../../../app/config";

/** Login con correo y contraseña contra auth-service (vía API Gateway). */
export function LoginPage() {
  const { cargando, usuario } = useAuth();

  if (cargando) return <Cargando pantallaCompleta />;
  if (usuario) return <Navigate to="/" replace />;

  return (
    <main className="login">
      <EscenaAlmacen className="login__fondo" />

      {/* El acceso es una caja abierta: datos impresos en el cartón, cinta y etiqueta blanca con el formulario */}
      <div className="caja-login">
        <svg className="caja-login__solapas" viewBox="0 0 1000 50" preserveAspectRatio="none" aria-hidden="true">
          <polygon points="0,50 1000,50 975,26 25,26" fill="#8f5f2a" />
          <polygon points="0,50 -34,0 478,0 496,50" fill="#f3cf9f" />
          <polygon points="1000,50 1034,0 522,0 504,50" fill="#e6b87f" />
        </svg>
        <div className="caja-login__cuerpo">
          <aside className="caja-login__carton">
            <Logo tamano={44} subtitulo="Inventario" />
            <div className="caja-login__lema">
              <h2>Cada producto en su lugar</h2>
              <p>Stock, entradas, salidas y alertas en un solo sitio.</p>
            </div>
            <ul className="caja-login__marcas" aria-hidden="true">
              <li><ArrowUp size={17} /><ArrowUp size={17} /></li>
              <li><Wine size={20} /></li>
              <li><Umbrella size={20} /></li>
            </ul>
            <CodigoBarras codigo={`INV-${new Date().getFullYear()}`} />
            <small className="caja-login__pie">© {new Date().getFullYear()} {NOMBRE_TIENDA}</small>
          </aside>
          <span className="caja-login__cinta" aria-hidden="true" />
          <section className="caja-login__etiqueta">
            <div>
              <h1>Inicia sesión</h1>
              <p className="texto-2">Usa la cuenta que te asignó el administrador.</p>
            </div>
            <PasoCredenciales />
            <p className="login__seguridad"><ShieldCheck size={16} aria-hidden="true" /> Sesión protegida con JWT firmado (RS256)</p>
          </section>
        </div>
      </div>
    </main>
  );
}
