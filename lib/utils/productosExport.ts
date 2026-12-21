import type ExcelJS from "exceljs";
import {
  getDistribucionCategorias,
  getProductosKPIs,
  getTopProductos,
  getUltimosProductos,
} from "../api/productosData";
import {
  addSheetFromJson,
  getExportRangeLabel,
  getExportTimestamp,
} from "./excelHelpers";

export async function exportProductos(wb: ExcelJS.Workbook, rango: string) {
  const [kpis, top, categorias, ultimos] = await Promise.all([
    getProductosKPIs(),
    getTopProductos(rango),
    getDistribucionCategorias(rango),
    getUltimosProductos(),
  ]);

  const kpisParaExcel = [
    { Métrica: "Período", Valor: getExportRangeLabel(rango) },
    { Métrica: "Fecha de Exportación", Valor: getExportTimestamp() },
    { Métrica: "Total de Productos", Valor: kpis.total },
    { Métrica: "Productos Activos", Valor: kpis.activos },
    { Métrica: "Productos Pausados", Valor: kpis.pausados },
  ];

  const topFormateado = top.map((p) => ({
    Producto: p.titulo,
    "Unidades Vendidas": p.vendidas,
  }));

  const categoriasFormateadas = categorias.map((c) => ({
    Categoría: c.categoria,
    Cantidad: c.cantidad,
  }));

  const ultimosFormateados = ultimos.map((p) => ({
    "ID Producto": p.producto_id,
    Título: p.titulo,
    "Precio ($)": p.precio,
    Stock: p.stock,
    Estado: p.estado,
  }));

  addSheetFromJson(wb, "Resumen KPI", kpisParaExcel);
  addSheetFromJson(wb, "Productos Más Vendidos", topFormateado);
  addSheetFromJson(wb, "Distribución por Categoría", categoriasFormateadas);
  addSheetFromJson(wb, "Últimos Productos", ultimosFormateados);
}
