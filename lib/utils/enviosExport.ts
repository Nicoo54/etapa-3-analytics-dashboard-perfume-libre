import type ExcelJS from "exceljs";
import {
  getDistribucionEstados,
  getEnviosKPIs,
  getEnviosPorOperador,
  getVolumenEnviosDia,
} from "../api/enviosData";
import { addSheetFromJson } from "./excelHelpers";

export async function exportEnvios(wb: ExcelJS.Workbook, rango: string) {
  const [kpis, estados, operadores, volumen] = await Promise.all([
    getEnviosKPIs(rango),
    getDistribucionEstados(rango),
    getEnviosPorOperador(rango),
    getVolumenEnviosDia(rango),
  ]);

  const kpisParaExcel = [
    { Metrica: "Paquetes en Tránsito", Valor: kpis.enTransito },
    { Metrica: "Paquetes Entregados", Valor: kpis.entregados },
    { Metrica: "Tiempo Promedio de Entrega", Valor: kpis.tiempoPromedio },
  ];

  addSheetFromJson(wb, "Resumen KPI", kpisParaExcel);
  addSheetFromJson(wb, "Distribución por Estado", estados);
  addSheetFromJson(wb, "Envíos por Operador", operadores);
  addSheetFromJson(wb, "Volumen Diario", volumen);
}
