import type ExcelJS from "exceljs";
import {
  getTransaccionesKPIs,
  getRevenueAcumuladoData,
  getOrdenesPorDiaData,
  getUltimasOrdenes,
} from "@/lib/api/transaccionesData";
import { obtenerLabelEstado } from "@/lib/estados";
import { addSheetFromJson } from "./excelHelpers";

const MAX_EXPORT_ORDERS = 100;

export async function exportTransacciones(wb: ExcelJS.Workbook, rango: string) {
  const [kpis, revenue, ordenesDia, ordenesDetalle] = await Promise.all([
    getTransaccionesKPIs(rango),
    getRevenueAcumuladoData(rango),
    getOrdenesPorDiaData(rango),
    getUltimasOrdenes(rango, MAX_EXPORT_ORDERS),
  ]);

  const kpisParaExcel = [
    { Metrica: "Ticket Promedio", Valor: kpis.ticketPromedio },
    { Metrica: "Tasa de Conversión (%)", Valor: kpis.tasaConversion },
    { Metrica: "Órdenes Canceladas", Valor: kpis.ordenesCanceladas },
  ];

  const ordenesFormateadas = ordenesDetalle.map((orden) => ({
    "ID Órden": orden.id,
    Cliente: orden.cliente,
    Fecha: orden.fecha,
    "Monto ($)": orden.monto,
    Estado: obtenerLabelEstado(orden.estado),
  }));

  addSheetFromJson(wb, "Resumen KPI", kpisParaExcel);
  addSheetFromJson(wb, "Revenue Acumulado", revenue);
  addSheetFromJson(wb, "Volumen de Ordenes", ordenesDia);
  addSheetFromJson(wb, "Detalle de Órdenes", ordenesFormateadas);
}
