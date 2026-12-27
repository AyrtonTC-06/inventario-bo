import type { FormEvent } from "react";
import { usuariosApi, type Usuario } from "./usuariosApi";
import { SelectorRoles } from "./SelectorRoles";
import { useFormulario } from "../../shared/hooks/useFormulario";
import { Modal } from "../../shared/ui/Modal";
import { Boton } from "../../shared/ui/Boton";

interface RolesModalProps {
  usuario: Usuario;
  onCerrar: () => void;
  onGuardado: () => void;
}

/** Reemplaza los roles de un usuario (PUT /api/usuarios/{id}/roles). Los cambios aplican en su próximo token. */
export function RolesModal({ usuario, onCerrar, onGuardado }: RolesModalProps) {
  const f = useFormulario({ roles: usuario.roles });

  function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void f.enviar(async () => {
      await usuariosApi.actualizarRoles(usuario.id, f.valores.roles);
      onGuardado();
    });
  }

  return (
    <Modal abierto titulo={`Roles de ${usuario.nombre}`} onCerrar={onCerrar} ancho={460}>
      <form className="pila" onSubmit={guardar}>
        <SelectorRoles seleccion={f.valores.roles} onCambio={f.cambiar("roles")} error={f.errorDe("roles")} />
        <p className="texto-2">El usuario verá los nuevos permisos cuando se renueve su sesión (máximo unos minutos).</p>
        {f.errorGeneral && <p className="alerta alerta--error">{f.errorGeneral}</p>}
        <div className="fila fila--fin">
          <Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton>
          <Boton type="submit" cargando={f.enviando} disabled={f.valores.roles.length === 0}>Guardar</Boton>
        </div>
      </form>
    </Modal>
  );
}
