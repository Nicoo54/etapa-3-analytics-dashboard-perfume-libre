import type ExcelJS from "exceljs";
import { getOverviewMetricas } from "../api/overviewData";
import {
  getTransaccionesKPIs,
  getUltimasOrdenes,
} from "../api/transaccionesData";
import { getProductosKPIs, getTopProductos } from "../api/productosData";
import { getVendedoresEnRiesgo } from "../api/calificacionesData";
import { getEnviosKPIs } from "../api/enviosData";
import { getTopCompradores, getUsuariosKPIs } from "../api/usuariosData";
import { obtenerLabelEstado } from "../estados";
import {
  addSheetFromJson,
  getExportRangeLabel,
  getExportTimestamp,
} from "./excelHelpers";

const MAX_EXPORT_ORDERS = 100;

export async function exportAll(wb: ExcelJS.Workbook, rango: string) {
  const [
    metricsOverview,
    transaccionesKpis,
    ultimasOrdenes,
    usuariosKpis,
    topCompradores,
    productosKpis,
    topProductos,
    vendedoresRiesgo,
    enviosKpis,
  ] = await Promise.all([
    getOverviewMetricas(rango),
    getTransaccionesKPIs(rango),
    getUltimasOrdenes(rango, MAX_EXPORT_ORDERS),
    getUsuariosKPIs(rango),
    getTopCompradores(),
    getProductosKPIs(),
    getTopProductos(rango),
    getVendedoresEnRiesgo(),
    getEnviosKPIs(rango),
  ]);

  const resumenEjecutivo = [
    {
      Categoría: "REPORTE",
      Métrica: "Período",
      Valor: getExportRangeLabel(rango),
    },
    {
      Categoría: "REPORTE",
      Métrica: "Fecha de Exportación",
      Valor: getExportTimestamp(),
    },
    {
      Categoría: "FINANZAS",
      Métrica: "Ingresos Totales ($)",
      Valor: metricsOverview.revenueTotal.valor,
    },
    {
      Categoría: "FINANZAS",
      Métrica: "Ticket Promedio ($)",
      Valor: transaccionesKpis.ticketPromedio,
    },
    {
      Categoría: "USUARIOS",
      Métrica: "Usuarios Activos",
      Valor: metricsOverview.usuariosActivos.valor,
    },
    {
      Categoría: "USUARIOS",
      Métrica: "Compradores Recurrentes",
      Valor: usuariosKpis.compradoresRecurrentes,
    },
    {
      Categoría: "USUARIOS",
      Métrica: "Valor de Vida del Cliente (LTV) ($)",
      Valor: usuariosKpis.ltv ?? "N/A",
    },
    {
      Categoría: "CATÁLOGO",
      Métrica: "Publicaciones Activas",
      Valor: productosKpis.activos,
    },
    {
      Categoría: "CALIDAD",
      Métrica: "Calificación Promedio",
      Valor: metricsOverview.calificacionPromedio,
    },
    {
      Categoría: "ENVÍOS",
      Métrica: "Entregados en Período",
      Valor: enviosKpis.entregados,
    },
  ];

  addSheetFromJson(wb, "Resumen Ejecutivo", resumenEjecutivo);

  if (ultimasOrdenes && ultimasOrdenes.length > 0) {
    const ordenesFormateadas = ultimasOrdenes.map((o) => ({
      "ID Orden": o.id,
      Fecha: o.fecha,
      Cliente: o.cliente,
      "Monto ($)": o.monto,
      Estado: obtenerLabelEstado(o.estado),
    }));
    addSheetFromJson(wb, "Transacciones", ordenesFormateadas);
  }

  if (topCompradores && topCompradores.length > 0) {
    const compradoresFormateados = topCompradores.map((c) => ({
      ID: c.id,
      Nombre: c.nombre,
      Email: c.email,
      Órdenes: c.ordenes,
      "Total Gastado ($)": c.gastado,
    }));
    addSheetFromJson(wb, "Top Compradores", compradoresFormateados);
  }

  if (topProductos && topProductos.length > 0) {
    const productosFormateados = topProductos.map((p) => ({
      Producto: p.titulo,
      "Unidades Vendidas": p.vendidas,
    }));
    addSheetFromJson(wb, "Top Productos", productosFormateados);
  }

  if (vendedoresRiesgo && vendedoresRiesgo.length > 0) {
    const vendedoresFormateados = vendedoresRiesgo.map((v) => ({
      ID: v.id,
      Vendedor: v.nombre,
      "Calificación Promedio": v.promedio,
      "Total Reseñas": v.resenas,
    }));
    addSheetFromJson(wb, "Vendedores en Riesgo", vendedoresFormateados);
  }
}
