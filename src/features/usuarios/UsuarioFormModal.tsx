import type { FormEvent } from "react";
import { usuariosApi } from "./usuariosApi";
import { SelectorRoles } from "./SelectorRoles";
import { useFormulario } from "../../shared/hooks/useFormulario";
import { Modal } from "../../shared/ui/Modal";
import { Boton } from "../../shared/ui/Boton";
import { Campo } from "../../shared/ui/Campo";

interface UsuarioFormModalProps {
  onCerrar: () => void;
  onGuardado: () => void;
}

/** Alta de usuario (POST /api/usuarios). El email repetido llega como 409 desde auth-service. */
export function UsuarioFormModal({ onCerrar, onGuardado }: UsuarioFormModalProps) {
  const f = useFormulario({ nombre: "", email: "", password: "", roles: [] as string[] });
  const v = f.valores;

  function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void f.enviar(async () => {
      await usuariosApi.crear({ nombre: v.nombre.trim(), email: v.email.trim(), password: v.password, roles: v.roles });
      onGuardado();
    });
  }

  return (
    <Modal abierto titulo="Nuevo usuario" onCerrar={onCerrar}>
      <form className="pila" onSubmit={guardar}>
        <Campo etiqueta="Nombre" value={v.nombre} onChange={f.cambiar("nombre")} error={f.errorDe("nombre")} maxLength={100} required autoFocus />
        <Campo etiqueta="Email" type="email" value={v.email} onChange={f.cambiar("email")} error={f.errorDe("email")} maxLength={150} required />
        <Campo etiqueta="Contraseña" type="password" value={v.password} onChange={f.cambiar("password")} error={f.errorDe("password")}
          minLength={8} maxLength={72} ayuda="Entre 8 y 72 caracteres." autoComplete="new-password" required />
        <SelectorRoles seleccion={v.roles} onCambio={f.cambiar("roles")} error={f.errorDe("roles")} />
        {f.errorGeneral && <p className="alerta alerta--error">{f.errorGeneral}</p>}
        <div className="fila fila--fin">
          <Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton>
          <Boton type="submit" cargando={f.enviando} disabled={v.roles.length === 0}>Crear usuario</Boton>
        </div>
      </form>
    </Modal>
  );
}
