import { useState } from "react";
import { productosApi, type Producto } from "../productos/productosApi";
import { useCarga } from "../../shared/hooks/useCarga";
import { useDebounce } from "../../shared/hooks/useDebounce";
import { Campo } from "../../shared/ui/Campo";

interface BuscadorProductoProps {
  seleccionado: Producto | null;
  onElegir: (producto: Producto | null) => void;
}

/** Busca un producto por nombre (producto-service) y lo devuelve con onElegir. */
export function BuscadorProducto({ seleccionado, onElegir }: BuscadorProductoProps) {
  const [texto, setTexto] = useState("");
  const termino = useDebounce(texto.trim());
  const { datos } = useCarga(
    async () => (termino ? (await productosApi.listar({ buscar: termino, tamano: 8 })).items : []),
    [termino],
  );

  if (seleccionado) {
    return (
      <div className="campo">
        <label>Producto</label>
        <div className="producto-elegido">
          <span><strong>{seleccionado.nombre}</strong> <small className="texto-2">{seleccionado.sku}</small></span>
          <button type="button" className="enlace" onClick={() => { onElegir(null); setTexto(""); }}>Cambiar</button>
        </div>
      </div>
    );
  }
  return (
    <div className="buscador">
      <Campo etiqueta="Producto" placeholder="Escribe el nombre…" value={texto} onChange={(e) => setTexto(e.target.value)} autoComplete="off" />
      {datos && datos.length > 0 && (
        <ul className="buscador__resultados">
          {datos.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => onElegir(p)}>
                <strong>{p.nombre}</strong> <small className="texto-2">{p.sku} · {p.categoriaNombre}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
