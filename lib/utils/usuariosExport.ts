import type ExcelJS from "exceljs";
import {
  getCompradoresVsVendedoresData,
  getCrecimientoUsuariosData,
  getTopCompradores,
  getUsuariosKPIs,
} from "../api/usuariosData";
import {
  addSheetFromJson,
  getExportRangeLabel,
  getExportTimestamp,
} from "./excelHelpers";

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
      Métrica: "Período",
      Valor: getExportRangeLabel(rango),
    },
    {
      Métrica: "Fecha de Exportación",
      Valor: getExportTimestamp(),
    },
    {
      Métrica: "Total Registrados",
      Valor: kpis.totalUsuarios,
    },
    esHistorico
      ? {
          Métrica: "Valor de Vida del Cliente (LTV) ($)",
          Valor: kpis.ltv,
        }
      : {
          Métrica: "Nuevos Usuarios",
          Valor: kpis.nuevosUsuarios,
        },
    {
      Métrica: "Compradores Recurrentes",
      Valor: kpis.compradoresRecurrentes,
    },
  ];

  const crecimientoFormateado = crecimiento.map((c) => ({
    Fecha: c.fecha,
    Usuarios: c.usuarios,
  }));

  const rolesFormateados = roles.map((r) => ({
    Fecha: r.fecha,
    Compradores: r.compradores,
    Vendedores: r.vendedores,
  }));

  const compradoresFormateados = topCompradores.map((c) => ({
    ID: c.id,
    Nombre: c.nombre,
    Email: c.email,
    Órdenes: c.ordenes,
    "Total Gastado ($)": c.gastado,
  }));

  addSheetFromJson(wb, "Resumen KPI", kpiFlat);
  addSheetFromJson(wb, "Crecimiento de Usuarios", crecimientoFormateado);
  addSheetFromJson(wb, "Compradores vs Vendedores", rolesFormateados);
  addSheetFromJson(wb, "Top Compradores", compradoresFormateados);
}
