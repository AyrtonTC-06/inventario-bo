import { FileSpreadsheet, FileText } from "lucide-react";
import { cargaGlobal } from "../api/httpClient";
import type { Columna } from "../utils/exportar";
import { useToast } from "./Toasts";

interface ExportarProps<T> {
  titulo: string;
  archivo: string;
  columnas: Columna<T>[];
  /** Todas las filas (no solo la página visible). */
  obtenerFilas: () => Promise<T[]>;
  filtros?: string;
}

/** Botones "PDF" y "Excel" para descargar los datos de una tabla con sus filtros actuales. */
export function Exportar<T>({ titulo, archivo, columnas, obtenerFilas, filtros }: ExportarProps<T>) {
  const toast = useToast();

  async function exportar(formato: "pdf" | "excel") {
    const carga = cargaGlobal.iniciar(formato === "pdf" ? "Generando PDF" : "Generando Excel");
    try {
      const filas = await obtenerFilas();
      if (!filas.length) return toast("No hay datos para exportar con estos filtros", "error");
      // Las librerías de PDF/Excel pesan: se cargan solo cuando se exporta.
      const { exportarExcel, exportarPdf } = await import("../utils/exportar");
      await (formato === "pdf" ? exportarPdf : exportarExcel)({ titulo, archivo, columnas, filas, filtros });
      toast(formato === "pdf" ? "PDF descargado" : "Excel descargado");
    } catch (e) {
      toast(e instanceof Error ? e.message : "No se pudo exportar", "error");
    } finally {
      cargaGlobal.terminar(carga);
    }
  }

  return (
    <div className="exportar" role="group" aria-label="Exportar">
      <button type="button" className="exportar__boton exportar__boton--pdf" onClick={() => exportar("pdf")} title="Descargar en PDF">
        <FileText size={17} aria-hidden="true" /> PDF
      </button>
      <button type="button" className="exportar__boton exportar__boton--excel" onClick={() => exportar("excel")} title="Descargar en Excel">
        <FileSpreadsheet size={17} aria-hidden="true" /> Excel
      </button>
    </div>
  );
}
