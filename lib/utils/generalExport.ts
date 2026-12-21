import type ExcelJS from "exceljs";
import {
  getOrderStatusData,
  getOverviewMetricas,
  getRevenueData,
} from "../api/overviewData";
import { obtenerLabelEstado } from "../estados";
import { addSheetFromJson } from "./excelHelpers";

export async function exportGeneral(wb: ExcelJS.Workbook, rango: string) {
  const [metrics, revenue, status] = await Promise.all([
    getOverviewMetricas(rango),
    getRevenueData(rango),
    getOrderStatusData(rango),
  ]);

  const sheetData = [
    {
      Metrica: "Total Órdenes",
      Valor: metrics.totalOrdenes.valor,
      Tendencia: metrics.totalOrdenes.tendencia ?? "N/A",
    },
    {
      Metrica: "Ingresos Totales ($)",
      Valor: metrics.revenueTotal.valor,
      Tendencia: metrics.revenueTotal.tendencia ?? "N/A",
    },
    {
      Metrica: "Usuarios Activos",
      Valor: metrics.usuariosActivos.valor,
      Tendencia: metrics.usuariosActivos.tendencia ?? "N/A",
    },
    {
      Metrica: "Calificación Promedio",
      Valor: metrics.calificacionPromedio,
      Tendencia: "N/A",
    },
  ];

  const statusData = status.map((item) => ({
    Estado: obtenerLabelEstado(item.estado),
    Cantidad: item.cantidad,
  }));

  addSheetFromJson(wb, "Resumen KPI", sheetData);
  addSheetFromJson(wb, "Ingresos por Fecha", revenue);
  addSheetFromJson(wb, "Órdenes por Estado", statusData);
}
