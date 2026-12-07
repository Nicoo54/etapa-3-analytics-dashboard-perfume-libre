"use client";

import { useState, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Download, FileSpreadsheet, Loader2 } from "lucide-react";
import { sanitizeRange } from "@/lib/utils";

const PATH_TO_EXPORT_TYPE: Record<string, string> = {
  "/general": "general",
  "/transacciones": "transacciones",
  "/usuarios": "usuarios",
  "/productos": "productos",
  "/calificaciones": "calificaciones",
  "/envios": "envios",
};

function resolveExportType(pathname: string): string | null {
  for (const [prefix, tipo] of Object.entries(PATH_TO_EXPORT_TYPE)) {
    if (pathname.startsWith(prefix)) {
      return tipo;
    }
  }
  return null;
}

async function downloadExportFromApi(tipo: string, rango: string) {
  const params = new URLSearchParams({ tipo, rango });
  const response = await fetch(`/api/export?${params.toString()}`);

  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status} al exportar`);
  }

  const disposition = response.headers.get("Content-Disposition") || "";
  const match = disposition.match(/filename="([^"]+)"/);
  const fileName = match ? match[1] : `Reporte_${tipo}_${rango}.xlsx`;

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function ExportButtonInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const rango = sanitizeRange(searchParams.get("rango"));

  const handleExportCurrentPage = async () => {
    setLoading(true);
    setOpen(false);
    try {
      const tipo = resolveExportType(pathname);
      if (!tipo) {
        throw new Error("Página no soportada para exportación");
      }
      await downloadExportFromApi(tipo, rango);
    } catch (error) {
      console.error("Error al exportar página actual:", error);
      alert(
        "Hubo un error al exportar los datos. Por favor, intenta de nuevo.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleExportAllPages = async () => {
    setLoading(true);
    setOpen(false);
    try {
      await downloadExportFromApi("all", rango);
    } catch (error) {
      console.error("Error al exportar reporte completo:", error);
      alert("Hubo un error al generar el reporte completo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative inline-block text-left">
      <button
        onClick={() => setOpen(!open)}
        disabled={loading}
        className="bg-primary text-primary-foreground px-4 py-1.5 rounded-md text-sm font-medium hover:opacity-90 transition-opacity flex items-center space-x-2 disabled:opacity-50"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin mr-1" />
        ) : (
          <Download className="w-4 h-4 mr-1" />
        )}
        <span>Exportar</span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-background border border-border ring-1 ring-black/5 z-50 py-1">
            <button
              onClick={handleExportCurrentPage}
              className="w-full text-left px-4 py-2 text-sm text-foreground hover:bg-muted flex items-center space-x-2 transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
              <span>Exportar página actual</span>
            </button>
            <button
              onClick={handleExportAllPages}
              className="w-full text-left px-4 py-2 text-sm text-foreground hover:bg-muted flex items-center space-x-2 transition-colors"
            >
              <Download className="w-4 h-4 text-primary" />
              <span>Exportar reporte completo</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function ExportButton() {
  return (
    <Suspense
      fallback={<div className="h-9 w-24 bg-muted animate-pulse rounded-md" />}
    >
      <ExportButtonInner />
    </Suspense>
  );
}
