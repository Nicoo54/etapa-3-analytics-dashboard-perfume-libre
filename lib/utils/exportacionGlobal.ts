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
import { addSheetFromJson } from "./excelHelpers";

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
      Categoría: "FINANZAS",
      Métrica: "Ingresos Totales",
      Valor: metricsOverview.revenueTotal.valor,
    },
    {
      Categoría: "FINANZAS",
      Métrica: "Ticket Promedio",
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
      Métrica: "Valor de Vida del Cliente (LTV)",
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
      ID: o.id,
      Fecha: o.fecha,
      Cliente: o.cliente,
      Monto: o.monto,
      Estado: o.estado,
    }));
    addSheetFromJson(wb, "Transacciones", ordenesFormateadas);
  }

  if (topCompradores && topCompradores.length > 0) {
    addSheetFromJson(wb, "Top Compradores", topCompradores);
  }

  if (topProductos && topProductos.length > 0) {
    addSheetFromJson(wb, "Top Productos", topProductos);
  }

  if (vendedoresRiesgo && vendedoresRiesgo.length > 0) {
    addSheetFromJson(wb, "Vendedores en Riesgo", vendedoresRiesgo);
  }
}
