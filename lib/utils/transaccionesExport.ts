import type ExcelJS from "exceljs";
import {
  getTransaccionesKPIs,
  getRevenueAcumuladoData,
  getOrdenesPorDiaData,
  getUltimasOrdenes,
} from "@/lib/api/transaccionesData";
import { obtenerLabelEstado } from "@/lib/estados";
import {
  addSheetFromJson,
  getExportRangeLabel,
  getExportTimestamp,
} from "./excelHelpers";

const MAX_EXPORT_ORDERS = 100;

export async function exportTransacciones(wb: ExcelJS.Workbook, rango: string) {
  const [kpis, revenue, ordenesDia, ordenesDetalle] = await Promise.all([
    getTransaccionesKPIs(rango),
    getRevenueAcumuladoData(rango),
    getOrdenesPorDiaData(rango),
    getUltimasOrdenes(rango, MAX_EXPORT_ORDERS),
  ]);

  const kpisParaExcel = [
    { Métrica: "Período", Valor: getExportRangeLabel(rango) },
    { Métrica: "Fecha de Exportación", Valor: getExportTimestamp() },
    { Métrica: "Ticket Promedio ($)", Valor: kpis.ticketPromedio },
    { Métrica: "Tasa de Conversión (%)", Valor: kpis.tasaConversion },
    { Métrica: "Órdenes Canceladas", Valor: kpis.ordenesCanceladas },
  ];

  const revenueFormateado = revenue.map((r) => ({
    Fecha: r.fecha,
    "Ingresos Acumulados ($)": r.acumulado,
  }));

  const ordenesDiaFormateado = ordenesDia.map((d) => ({
    Fecha: d.fecha,
    Órdenes: d.ordenes,
  }));

  const ordenesFormateadas = ordenesDetalle.map((orden) => ({
    "ID Orden": orden.id,
    Cliente: orden.cliente,
    Fecha: orden.fecha,
    "Monto ($)": orden.monto,
    Estado: obtenerLabelEstado(orden.estado),
  }));

  addSheetFromJson(wb, "Resumen KPI", kpisParaExcel);
  addSheetFromJson(wb, "Revenue Acumulado", revenueFormateado);
  addSheetFromJson(wb, "Volumen de Órdenes", ordenesDiaFormateado);
  addSheetFromJson(wb, "Detalle de Órdenes", ordenesFormateadas);
}
