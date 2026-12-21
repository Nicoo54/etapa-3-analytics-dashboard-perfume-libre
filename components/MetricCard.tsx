import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface MetricCardProps {
  title: string;
  value: string | number;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  icon?: React.ReactNode;
  description?: React.ReactNode;
}

export function MetricCard({
  title,
  value,
  prefix = "",
  suffix = "",
  icon,
  description,
}: MetricCardProps) {
  return (
    <Card className="transition-colors hover:border-accent/60">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 py-2.5">
        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </CardTitle>
        {icon && <div className="text-muted-foreground">{icon}</div>}
      </CardHeader>
      <CardContent className="pt-3 pb-3.5">
        <div className="flex items-center gap-1.5 text-2xl font-semibold tracking-tight text-foreground tabular-nums">
          {prefix}
          <span>{value}</span>
          {suffix}
        </div>
        {description && (
          <p className="mt-1 text-xs text-muted-foreground tabular-nums">
            {description}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
