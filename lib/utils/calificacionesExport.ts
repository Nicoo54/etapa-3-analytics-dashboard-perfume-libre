import type ExcelJS from "exceljs";
import {
  getCalificacionesKPIs,
  getDistribucionCalificaciones,
  getEvolucionPromedio,
  getVendedoresEnRiesgo,
} from "../api/calificacionesData";
import { addSheetFromJson } from "./excelHelpers";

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
    { Metrica: "Promedio de Reseñas", Valor: kpis.promedioResenas },
    { Metrica: "Total de Reseñas", Valor: kpis.totalResenas },
    { Metrica: "Reportes Pendientes", Valor: kpis.reportesPendientes },
  ];

  addSheetFromJson(wb, "Resumen KPI", kpisParaExcel);
  addSheetFromJson(wb, "Distribución por Calificación", dist);
  addSheetFromJson(wb, "Evolución de la Calificación", evo);
  addSheetFromJson(wb, "Vendedores en Riesgo", riesgo);
}
