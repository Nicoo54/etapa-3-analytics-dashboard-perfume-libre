import type ExcelJS from "exceljs";
import {
  getCompradoresVsVendedoresData,
  getCrecimientoUsuariosData,
  getTopCompradores,
  getUsuariosKPIs,
} from "../api/usuariosData";
import { addSheetFromJson } from "./excelHelpers";

export async function exportUsuarios(wb: ExcelJS.Workbook, rango: string) {
  const [kpis, crecimiento, roles, topCompradores] = await Promise.all([
    getUsuariosKPIs(rango),
    getCrecimientoUsuariosData(rango),
    getCompradoresVsVendedoresData(rango),
    getTopCompradores(),
  ]);

  const esHistorico = rango === "all";

  const kpiFlat = [
    {
      Metrica: "Total Registrados",
      Valor: kpis.totalUsuarios,
    },
    esHistorico
      ? {
          Metrica: "Valor de Vida del Cliente (LTV)",
          Valor: kpis.ltv,
        }
      : {
          Metrica: "Nuevos usuarios",
          Valor: kpis.nuevosUsuarios,
        },
    {
      Metrica: "Compradores Recurrentes",
      Valor: kpis.compradoresRecurrentes,
    },
  ];

  addSheetFromJson(wb, "Resumen KPI", kpiFlat);
  addSheetFromJson(wb, "Crecimiento de usuarios", crecimiento);
  addSheetFromJson(wb, "Compradores vs Vendedores", roles);
  addSheetFromJson(wb, "Top Compradores", topCompradores);
}
