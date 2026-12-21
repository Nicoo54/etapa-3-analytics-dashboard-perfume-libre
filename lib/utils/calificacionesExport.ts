import type ExcelJS from "exceljs";
import {
  getCalificacionesKPIs,
  getDistribucionCalificaciones,
  getEvolucionPromedio,
  getVendedoresEnRiesgo,
} from "../api/calificacionesData";
import {
  addSheetFromJson,
  getExportRangeLabel,
  getExportTimestamp,
} from "./excelHelpers";

export async function exportCalificaciones(
  wb: ExcelJS.Workbook,
  rango: string,
) {
  const [kpis, dist, evo, riesgo] = await Promise.all([
    getCalificacionesKPIs(rango),
    getDistribucionCalificaciones(rango),
    getEvolucionPromedio(rango),
    getVendedoresEnRiesgo(),
  ]);

  const kpisParaExcel = [
    { Métrica: "Período", Valor: getExportRangeLabel(rango) },
    { Métrica: "Fecha de Exportación", Valor: getExportTimestamp() },
    { Métrica: "Promedio de Reseñas", Valor: kpis.promedioResenas },
    { Métrica: "Total de Reseñas", Valor: kpis.totalResenas },
    { Métrica: "Reportes Pendientes", Valor: kpis.reportesPendientes },
  ];

  const distFormateada = dist.map((d) => ({
    Estrellas: d.estrellas,
    Cantidad: d.cantidad,
  }));

  const evoFormateada = evo.map((e) => ({
    Período: e.mes,
    "Calificación Promedio": e.promedio,
  }));

  const riesgoFormateado = riesgo.map((v) => ({
    ID: v.id,
    Vendedor: v.nombre,
    "Calificación Promedio": v.promedio,
    "Total Reseñas": v.resenas,
  }));

  addSheetFromJson(wb, "Resumen KPI", kpisParaExcel);
  addSheetFromJson(wb, "Distribución por Calificación", distFormateada);
  addSheetFromJson(wb, "Evolución de la Calificación", evoFormateada);
  addSheetFromJson(wb, "Vendedores en Riesgo", riesgoFormateado);
}
