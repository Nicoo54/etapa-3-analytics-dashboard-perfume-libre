import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { normalizarEstadoOrden, obtenerLabelEstado } from "@/lib/estados";

export function RecentOrdersTable({
  data,
}: {
  data: {
    id: string;
    cliente: string;
    fecha: string;
    monto: number;
    estado: string;
  }[];
}) {
  // Función helper para pintar los badges según el estado unificado
  const getBadgeVariant = (estado: string) => {
    switch (normalizarEstadoOrden(estado)) {
      case "ENTREGADO":
      case "PAGADO":
        return "default";
      case "PREPARANDO":
      case "EN_TRANSITO":
        return "secondary";
      case "CANCELADO":
        return "destructive";
      case "PENDIENTE":
      default:
        return "outline";
    }
  };

  return (
    <Card className="col-span-3 mt-6">
      <CardHeader>
        <CardTitle>Últimas Órdenes Procesadas</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID Orden</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Fecha</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Monto</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((orden) => (
              <TableRow key={orden.id}>
                <TableCell className="font-medium">{orden.id}</TableCell>
                <TableCell>{orden.cliente}</TableCell>
                <TableCell>{orden.fecha}</TableCell>
                <TableCell>
                  <Badge variant={getBadgeVariant(orden.estado)}>
                    {obtenerLabelEstado(orden.estado)}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-semibold">
                  ${orden.monto.toLocaleString("es-AR")}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
