import ExcelJS from "exceljs";
import { exportTransacciones } from "./transaccionesExport";
import { exportGeneral } from "./generalExport";
import { exportUsuarios } from "./usuariosExport";
import { exportProductos } from "./productosExport";
import { exportEnvios } from "./enviosExport";
import { exportCalificaciones } from "./calificacionesExport";
import { exportAll } from "./exportacionGlobal";
import { sanitizeRange } from "@/lib/utils";

export type ExportType =
  | "general"
  | "transacciones"
  | "usuarios"
  | "productos"
  | "calificaciones"
  | "envios"
  | "all";

const EXPORT_FILE_NAMES: Record<ExportType, string> = {
  general: "Reporte_General",
  transacciones: "Reporte_Transacciones",
  usuarios: "Reporte_Usuarios",
  productos: "Reporte_Productos",
  calificaciones: "Reporte_Calificaciones",
  envios: "Reporte_Envios",
  all: "Reporte_Ecosistema_Completo",
};

export function isValidExportType(tipo: string | null): tipo is ExportType {
  return Boolean(tipo && tipo in EXPORT_FILE_NAMES);
}

export async function generateExportBuffer(
  tipo: ExportType,
  rawRango: string,
): Promise<{ buffer: Uint8Array; fileName: string }> {
  const rango = sanitizeRange(rawRango);
  const wb = new ExcelJS.Workbook();
  wb.created = new Date();

  switch (tipo) {
    case "general":
      await exportGeneral(wb, rango);
      break;
    case "transacciones":
      await exportTransacciones(wb, rango);
      break;
    case "usuarios":
      await exportUsuarios(wb, rango);
      break;
    case "productos":
      await exportProductos(wb, rango);
      break;
    case "calificaciones":
      await exportCalificaciones(wb, rango);
      break;
    case "envios":
      await exportEnvios(wb, rango);
      break;
    case "all":
      await exportAll(wb, rango);
      break;
  }

  const arrayBuffer = await wb.xlsx.writeBuffer();
  const dateSuffix = new Date().toISOString().slice(0, 10);
  const fileName = `${EXPORT_FILE_NAMES[tipo]}_${rango}_${dateSuffix}.xlsx`;

  return {
    buffer: new Uint8Array(arrayBuffer),
    fileName,
  };
}
