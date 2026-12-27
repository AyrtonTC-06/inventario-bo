import { useState, type FormEvent } from "react";
import { LogIn } from "lucide-react";
import { Boton } from "../../../shared/ui/Boton";
import { Campo } from "../../../shared/ui/Campo";
import { useAuth } from "../AuthContext";

export function PasoCredenciales() {
  const { iniciarSesion } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setEnviando(true);
    try {
      await iniciarSesion(email.trim(), password);
      // Con sesión, LoginPage redirige a "/": no hace falta apagar "enviando".
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo iniciar sesión.");
      setEnviando(false);
    }
  }

  return (
    <form className="pila" onSubmit={enviar}>
      <Campo etiqueta="Correo" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
      <Campo etiqueta="Contraseña" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
      {error && <p className="alerta alerta--error">{error}</p>}
      <Boton type="submit" icono={LogIn} cargando={enviando}>Ingresar</Boton>
    </form>
  );
}
