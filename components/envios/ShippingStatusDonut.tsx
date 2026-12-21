"use client";

import { Pie, PieChart, ResponsiveContainer } from "recharts";
import {
  type EstadoOrden,
  normalizarEstadoOrden,
  obtenerLabelEstado,
} from "@/lib/estados";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const STATE_COLORS: Record<EstadoOrden, string> = {
  PREPARANDO: "var(--chart-preparing)",
  EN_TRANSITO: "var(--chart-transit)",
  ENTREGADO: "var(--chart-delivered)",
  PAGADO: "var(--chart-paid)",
  PENDIENTE: "var(--chart-pending)",
  CANCELADO: "var(--chart-cancelled)",
};

export function ShippingStatusDonut({
  data,
  title,
}: {
  data: { estado: string; cantidad: number }[];
  title: string;
}) {
  const chartData = data.map((item) => {
    const estado = normalizarEstadoOrden(item.estado);
    return {
      ...item,
      estado,
      fill: STATE_COLORS[estado],
    };
  });

  const dynamicConfig = chartData.reduce(
    (config, item) => {
      config[item.estado] = {
        label: obtenerLabelEstado(item.estado),
        color: STATE_COLORS[item.estado],
      };
      return config;
    },
    {} as Record<string, { label: string; color: string }>,
  );

  return (
    <Card className="col-span-1">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={dynamicConfig} className="h-75 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    hideLabel
                    nameKey="estado"
                    indicator="dot"
                    className="w-40"
                  />
                }
              />
              <Pie
                data={chartData}
                dataKey="cantidad"
                nameKey="estado"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
              />
              <ChartLegend
                layout="vertical"
                align="center"
                verticalAlign="bottom"
                content={<ChartLegendContent nameKey="estado" />}
                className="flex-wrap justify-center gap-4 mt-6 text-sm"
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
