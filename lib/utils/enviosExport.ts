import type ExcelJS from "exceljs";
import {
  getDistribucionEstados,
  getEnviosKPIs,
  getEnviosPorOperador,
  getVolumenEnviosDia,
} from "../api/enviosData";
import { obtenerLabelEstado } from "../estados";
import {
  addSheetFromJson,
  getExportRangeLabel,
  getExportTimestamp,
} from "./excelHelpers";

export async function exportEnvios(wb: ExcelJS.Workbook, rango: string) {
  const [kpis, estados, operadores, volumen] = await Promise.all([
    getEnviosKPIs(rango),
    getDistribucionEstados(rango),
    getEnviosPorOperador(rango),
    getVolumenEnviosDia(rango),
  ]);

  const kpisParaExcel = [
    { Métrica: "Período", Valor: getExportRangeLabel(rango) },
    { Métrica: "Fecha de Exportación", Valor: getExportTimestamp() },
    { Métrica: "Paquetes en Tránsito", Valor: kpis.enTransito },
    { Métrica: "Paquetes Entregados", Valor: kpis.entregados },
    {
      Métrica: "Tiempo Promedio de Entrega (días)",
      Valor: kpis.tiempoPromedio,
    },
  ];

  const estadosFormateados = estados.map((item) => ({
    Estado: obtenerLabelEstado(item.estado),
    Cantidad: item.cantidad,
  }));

  const operadoresFormateados = operadores.map((o) => ({
    Operador: o.operador,
    Envíos: o.envios,
  }));

  const volumenFormateado = volumen.map((v) => ({
    Fecha: v.fecha,
    "Envíos Despachados": v.despachados,
  }));

  addSheetFromJson(wb, "Resumen KPI", kpisParaExcel);
  addSheetFromJson(wb, "Distribución por Estado", estadosFormateados);
  addSheetFromJson(wb, "Envíos por Operador", operadoresFormateados);
  addSheetFromJson(wb, "Volumen Diario", volumenFormateado);
}
