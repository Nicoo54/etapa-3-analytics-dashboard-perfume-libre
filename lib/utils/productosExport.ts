import type ExcelJS from "exceljs";
import {
  getDistribucionCategorias,
  getProductosKPIs,
  getTopProductos,
  getUltimosProductos,
} from "../api/productosData";
import { addSheetFromJson } from "./excelHelpers";

export async function exportProductos(wb: ExcelJS.Workbook, rango: string) {
  const [kpis, top, categorias, ultimos] = await Promise.all([
    getProductosKPIs(),
    getTopProductos(rango),
    getDistribucionCategorias(rango),
    getUltimosProductos(),
  ]);

  const kpisParaExcel = [
    { Metrica: "Total productos", Valor: kpis.total },
    { Metrica: "Productos Activos", Valor: kpis.activos },
    { Metrica: "Productos pausados", Valor: kpis.pausados },
  ];

  addSheetFromJson(wb, "Resumen KPI", kpisParaExcel);
  addSheetFromJson(wb, "Productos mas vendidos", top);
  addSheetFromJson(wb, "Distribución por Categoría", categorias);
  addSheetFromJson(wb, "Ultimos productos agregados", ultimos);
}
