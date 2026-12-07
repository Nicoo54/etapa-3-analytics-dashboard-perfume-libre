import {
  getEnviosKPIs,
  getDistribucionEstados,
  getEnviosPorOperador,
  getVolumenEnviosDia,
} from "@/lib/api/enviosData";
import { ShippingStatusDonut } from "@/components/envios/ShippingStatusDonut";
import { CarrierBarChart } from "@/components/envios/CarrierBarChart";
import { ShippingVolumeChart } from "@/components/envios/ShippingVolumeChart";
import { MetricCard } from "@/components/MetricCard";
import { Clock, PackageCheck, Truck } from "lucide-react";
import { getDateRangeLabel, sanitizeRange } from "@/lib/utils";

export default async function EnviosPage({
  searchParams,
}: {
  searchParams: Promise<{ rango?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const rango = sanitizeRange(resolvedSearchParams?.rango);

  const [kpis, estadosData, operadorData, volumenData] = await Promise.all([
    getEnviosKPIs(rango),
    getDistribucionEstados(rango),
    getEnviosPorOperador(rango),
    getVolumenEnviosDia(rango),
  ]);

  let volTitle = "Volumen de Envíos";

  const dateRangeLabel = getDateRangeLabel(rango);

  const entregadosLabel = "Entregados " + dateRangeLabel;
  const distTitle = "Estados " + dateRangeLabel;
  const opTitle = "Operadores " + dateRangeLabel;

  if (rango === "7d") {
    volTitle = "Volumen Semanal";
  } else if (rango === "mes_actual") {
    volTitle = "Volumen Mensual";
  } else if (rango === "all") {
    volTitle = "Volumen Histórico";
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-1">
          Logística y Envíos
        </h1>
        <p className="text-muted-foreground text-sm">
          Monitoreo de despachos, tiempos de entrega y distribución de carga.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard
          title="Paquetes en Tránsito"
          value={kpis.enTransito}
          icon={<Truck className="w-4 h-4" />}
        />
        <MetricCard
          title={entregadosLabel}
          value={kpis.entregados}
          icon={<PackageCheck className="w-4 h-4" />}
        />
        <MetricCard
          title="Tiempo Promedio de Entrega"
          value={kpis.tiempoPromedio}
          suffix={
            <span className="text-base font-normal text-muted-foreground">
              días
            </span>
          }
          icon={<Clock className="w-4 h-4" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-8">
        <ShippingStatusDonut data={estadosData} title={distTitle} />
        <CarrierBarChart data={operadorData} title={opTitle} />
      </div>

      <div className="mt-8">
        <ShippingVolumeChart data={volumenData} title={volTitle} />
      </div>
    </div>
  );
}
