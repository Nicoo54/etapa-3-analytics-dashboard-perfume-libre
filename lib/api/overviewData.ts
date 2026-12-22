import { sanitizeRange } from "@/lib/utils";
import { normalizarEstadoOrden } from "@/lib/estados";
import { fetchAdminApi, unwrapSingle } from "./client";
import {
  calificacionPromedioSchema,
  ordenesMetricasSchema,
  ordenesPorEstadoSchema,
  revenueSerieTemporalSchema,
  usuariosActivosSchema,
} from "./schemas";

export interface MetricWithTrend {
  valor: number;
  tendencia: number | null;
}

export type OverviewMetrics = {
  totalOrdenes: MetricWithTrend;
  revenueTotal: MetricWithTrend;
  usuariosActivos: MetricWithTrend;
  calificacionPromedio: number;
};

export async function getOverviewMetricas(
  rango: string = "30d",
): Promise<OverviewMetrics> {
  const safeRange = sanitizeRange(rango);
  const useRealApi = process.env.USE_REAL_API === "true";

  if (!useRealApi) {
    await new Promise((resolve) => setTimeout(resolve, 800));

    switch (safeRange) {
      case "7d":
        return {
          totalOrdenes: { valor: 320, tendencia: 5.2 },
          revenueTotal: { valor: 12500, tendencia: -2.1 },
          usuariosActivos: { valor: 85, tendencia: 12.0 },
          calificacionPromedio: 4.6,
        };
      case "mes_actual":
        return {
          totalOrdenes: { valor: 850, tendencia: 15.4 },
          revenueTotal: { valor: 31000, tendencia: 8.9 },
          usuariosActivos: { valor: 210, tendencia: 5.5 },
          calificacionPromedio: 4.6,
        };
      case "all":
        return {
          totalOrdenes: { valor: 5420, tendencia: null },
          revenueTotal: { valor: 254000, tendencia: null },
          usuariosActivos: { valor: 1240, tendencia: null },
          calificacionPromedio: 4.6,
        };
      case "30d":
      default:
        return {
          totalOrdenes: { valor: 1248, tendencia: 12.5 },
          revenueTotal: { valor: 45200.5, tendencia: 20.1 },
          usuariosActivos: { valor: 342, tendencia: -3.4 },
          calificacionPromedio: 4.6,
        };
    }
  }

  const [ordenesRaw, usuariosRaw, feedbackRaw] = await Promise.all([
    fetchAdminApi(
      "buyer",
      "/api/admin/ordenes/metricas",
      { rango: safeRange },
      { schema: ordenesMetricasSchema },
    ),
    fetchAdminApi(
      "buyer",
      "/api/admin/usuarios/activos",
      { rango: safeRange },
      { schema: usuariosActivosSchema },
    ),
    fetchAdminApi(
      "feedback",
      "/api/admin/calificaciones/promedio",
      { rango: safeRange },
      { schema: calificacionPromedioSchema },
    ),
  ]);

  const ordenes = unwrapSingle(ordenesRaw);
  const usuarios = unwrapSingle(usuariosRaw);
  const feedback = unwrapSingle(feedbackRaw);

  return {
    totalOrdenes: { valor: ordenes.total, tendencia: ordenes.tendencia },
    revenueTotal: {
      valor: ordenes.revenue,
      tendencia: ordenes.tendenciaRevenue,
    },
    usuariosActivos: {
      valor: usuarios.usuariosActivos ?? usuarios.total ?? 0,
      tendencia: usuarios.tendencia,
    },
    calificacionPromedio: feedback.promedio,
  };
}

export async function getRevenueData(
  rango: string = "30d",
): Promise<{ fecha: string; revenue: number }[]> {
  const safeRange = sanitizeRange(rango);
  const useRealApi = process.env.USE_REAL_API === "true";

  if (!useRealApi) {
    await new Promise((resolve) => setTimeout(resolve, 600));

    switch (safeRange) {
      case "7d":
        return [
          { fecha: "Lun", revenue: 4500 },
          { fecha: "Mar", revenue: 5200 },
          { fecha: "Mié", revenue: 3800 },
          { fecha: "Jue", revenue: 6100 },
          { fecha: "Vie", revenue: 7500 },
          { fecha: "Sáb", revenue: 8200 },
          { fecha: "Dom", revenue: 6900 },
        ];

      case "mes_actual":
        return [
          { fecha: "Semana 1", revenue: 12000 },
          { fecha: "Semana 2", revenue: 15500 },
          { fecha: "Semana 3", revenue: 14200 },
          { fecha: "Semana 4", revenue: 18000 },
        ];

      case "all":
        return [
          { fecha: "Ene", revenue: 45000 },
          { fecha: "Feb", revenue: 52000 },
          { fecha: "Mar", revenue: 48000 },
          { fecha: "Abr", revenue: 61000 },
          { fecha: "May", revenue: 59000 },
          { fecha: "Jun", revenue: 75000 },
        ];

      case "30d":
      default:
        return [
          { fecha: "01-07", revenue: 18000 },
          { fecha: "08-14", revenue: 21500 },
          { fecha: "15-21", revenue: 19800 },
          { fecha: "22-28", revenue: 24200 },
          { fecha: "29-30", revenue: 8100 },
        ];
    }
  }

  return fetchAdminApi(
    "buyer",
    "/api/admin/ordenes/serie-temporal",
    { rango: safeRange },
    { schema: revenueSerieTemporalSchema },
  );
}

export async function getOrderStatusData(
  rango: string = "30d",
): Promise<{ estado: string; cantidad: number; fill: string }[]> {
  const safeRange = sanitizeRange(rango);
  const useRealApi = process.env.USE_REAL_API === "true";

  if (!useRealApi) {
    await new Promise((resolve) => setTimeout(resolve, 600));

    switch (safeRange) {
      case "7d":
        return [
          { estado: "ENTREGADO", cantidad: 85, fill: "var(--color-ENTREGADO)" },
          {
            estado: "EN_TRANSITO",
            cantidad: 25,
            fill: "var(--color-EN_TRANSITO)",
          },
          {
            estado: "PREPARANDO",
            cantidad: 12,
            fill: "var(--color-PREPARANDO)",
          },
          { estado: "PAGADO", cantidad: 8, fill: "var(--color-PAGADO)" },
          { estado: "PENDIENTE", cantidad: 5, fill: "var(--color-PENDIENTE)" },
          { estado: "CANCELADO", cantidad: 5, fill: "var(--color-CANCELADO)" },
        ];
      case "mes_actual":
        return [
          {
            estado: "ENTREGADO",
            cantidad: 210,
            fill: "var(--color-ENTREGADO)",
          },
          {
            estado: "EN_TRANSITO",
            cantidad: 48,
            fill: "var(--color-EN_TRANSITO)",
          },
          {
            estado: "PREPARANDO",
            cantidad: 24,
            fill: "var(--color-PREPARANDO)",
          },
          { estado: "PAGADO", cantidad: 18, fill: "var(--color-PAGADO)" },
          {
            estado: "PENDIENTE",
            cantidad: 10,
            fill: "var(--color-PENDIENTE)",
          },
          {
            estado: "CANCELADO",
            cantidad: 12,
            fill: "var(--color-CANCELADO)",
          },
        ];
      case "all":
        return [
          {
            estado: "ENTREGADO",
            cantidad: 4500,
            fill: "var(--color-ENTREGADO)",
          },
          {
            estado: "EN_TRANSITO",
            cantidad: 140,
            fill: "var(--color-EN_TRANSITO)",
          },
          {
            estado: "PREPARANDO",
            cantidad: 95,
            fill: "var(--color-PREPARANDO)",
          },
          { estado: "PAGADO", cantidad: 85, fill: "var(--color-PAGADO)" },
          {
            estado: "PENDIENTE",
            cantidad: 45,
            fill: "var(--color-PENDIENTE)",
          },
          {
            estado: "CANCELADO",
            cantidad: 150,
            fill: "var(--color-CANCELADO)",
          },
        ];
      case "30d":
      default:
        return [
          {
            estado: "ENTREGADO",
            cantidad: 350,
            fill: "var(--color-ENTREGADO)",
          },
          {
            estado: "EN_TRANSITO",
            cantidad: 65,
            fill: "var(--color-EN_TRANSITO)",
          },
          {
            estado: "PREPARANDO",
            cantidad: 32,
            fill: "var(--color-PREPARANDO)",
          },
          { estado: "PAGADO", cantidad: 23, fill: "var(--color-PAGADO)" },
          {
            estado: "PENDIENTE",
            cantidad: 14,
            fill: "var(--color-PENDIENTE)",
          },
          {
            estado: "CANCELADO",
            cantidad: 30,
            fill: "var(--color-CANCELADO)",
          },
        ];
    }
  }

  const data = await fetchAdminApi(
    "buyer",
    "/api/admin/metricas/ordenes/por-estado",
    { rango: safeRange },
    { schema: ordenesPorEstadoSchema },
  );

  if (Array.isArray(data)) {
    return data.map((item) => {
      const estado = normalizarEstadoOrden(item.estado);
      return {
        estado,
        cantidad: Number(item.cantidad),
        fill: `var(--color-${estado})`,
      };
    });
  }

  return Object.entries(data).map(([key, value]) => {
    const estado = normalizarEstadoOrden(key);
    return {
      estado,
      cantidad: Number(value),
      fill: `var(--color-${estado})`,
    };
  });
}
