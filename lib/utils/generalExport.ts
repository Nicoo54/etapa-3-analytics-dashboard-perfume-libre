import type ExcelJS from "exceljs";
import {
  getOrderStatusData,
  getOverviewMetricas,
  getRevenueData,
} from "../api/overviewData";
import { obtenerLabelEstado } from "../estados";
import {
  addSheetFromJson,
  getExportRangeLabel,
  getExportTimestamp,
} from "./excelHelpers";

export async function exportGeneral(wb: ExcelJS.Workbook, rango: string) {
  const [metrics, revenue, status] = await Promise.all([
    getOverviewMetricas(rango),
    getRevenueData(rango),
    getOrderStatusData(rango),
  ]);

  const sheetData = [
    {
      Métrica: "Período",
      Valor: getExportRangeLabel(rango),
      "Tendencia (%)": "N/A",
    },
    {
      Métrica: "Fecha de Exportación",
      Valor: getExportTimestamp(),
      "Tendencia (%)": "N/A",
    },
    {
      Métrica: "Total Órdenes",
      Valor: metrics.totalOrdenes.valor,
      "Tendencia (%)": metrics.totalOrdenes.tendencia ?? "N/A",
    },
    {
      Métrica: "Ingresos Totales ($)",
      Valor: metrics.revenueTotal.valor,
      "Tendencia (%)": metrics.revenueTotal.tendencia ?? "N/A",
    },
    {
      Métrica: "Usuarios Activos",
      Valor: metrics.usuariosActivos.valor,
      "Tendencia (%)": metrics.usuariosActivos.tendencia ?? "N/A",
    },
    {
      Métrica: "Calificación Promedio",
      Valor: metrics.calificacionPromedio,
      "Tendencia (%)": "N/A",
    },
  ];

  const revenueData = revenue.map((item) => ({
    Fecha: item.fecha,
    "Ingresos ($)": item.revenue,
  }));

  const statusData = status.map((item) => ({
    Estado: obtenerLabelEstado(item.estado),
    Cantidad: item.cantidad,
  }));

  addSheetFromJson(wb, "Resumen KPI", sheetData);
  addSheetFromJson(wb, "Ingresos por Fecha", revenueData);
  addSheetFromJson(wb, "Órdenes por Estado", statusData);
}
