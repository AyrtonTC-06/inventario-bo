import { useState } from "react";
import { ShieldCheck, Users } from "lucide-react";
import { UsuariosPanel } from "./UsuariosPanel";
import { RolesPanel } from "./RolesPanel";
import { Encabezado } from "../../shared/ui/Encabezado";
import { Pestanas } from "../../shared/ui/Pestanas";

type Pestana = "usuarios" | "roles";

export default function UsuariosPage() {
  const [pestana, setPestana] = useState<Pestana>("usuarios");
  return (
    <>
      <Encabezado icono={Users} titulo="Usuarios y roles" descripcion="Cuentas del backoffice y sus permisos (auth-service)." />
      <Pestanas<Pestana> valor={pestana} onCambio={setPestana} opciones={[
        { valor: "usuarios", etiqueta: "Usuarios", icono: Users },
        { valor: "roles", etiqueta: "Roles", icono: ShieldCheck },
      ]} />
      {pestana === "usuarios" ? <UsuariosPanel /> : <RolesPanel />}
    </>
  );
}
