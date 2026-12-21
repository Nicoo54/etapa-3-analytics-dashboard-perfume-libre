"use client";

import { Pie, PieChart, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

import { ESTADO_ORDEN_LABELS } from "@/lib/estados";

const chartConfig = {
  ENTREGADO: {
    label: ESTADO_ORDEN_LABELS.ENTREGADO,
    color: "var(--color-chart-delivered)",
  },
  EN_TRANSITO: {
    label: ESTADO_ORDEN_LABELS.EN_TRANSITO,
    color: "var(--color-chart-transit)",
  },
  PREPARANDO: {
    label: ESTADO_ORDEN_LABELS.PREPARANDO,
    color: "var(--color-chart-preparing)",
  },
  PAGADO: { label: ESTADO_ORDEN_LABELS.PAGADO, color: "var(--primary)" },
  PENDIENTE: {
    label: ESTADO_ORDEN_LABELS.PENDIENTE,
    color: "var(--muted-foreground)",
  },
  CANCELADO: {
    label: ESTADO_ORDEN_LABELS.CANCELADO,
    color: "var(--destructive)",
  },
};

interface OrderStatusChartProps {
  data: { estado: string; cantidad: number; fill: string }[];
  title: string;
}

export function OrderStatusChart({ data, title }: OrderStatusChartProps) {
  return (
    <Card className="col-span-1">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <ChartTooltip
                cursor={false}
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
                data={data}
                dataKey="cantidad"
                nameKey="estado"
                cx="55%"
                cy="50%"
                innerRadius={55}
                outerRadius={75}
                paddingAngle={5}
              />
              <ChartLegend
                layout="vertical"
                align="left"
                verticalAlign="middle"
                content={<ChartLegendContent nameKey="estado" />}
                className="flex-col items-start gap-2 text-sm pr-2"
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
