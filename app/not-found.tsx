import Link from "next/link";
import { ArrowLeft, ChartColumn, FileQuestion } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-4">
      <Card className="max-w-md w-full border-border/60">
        <CardHeader className="text-center space-y-3">
          <div className="mx-auto w-14 h-14 rounded-full bg-secondary flex items-center justify-center">
            <FileQuestion className="w-7 h-7 text-accent" />
          </div>
          <p className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">
            Error 404
          </p>
          <CardTitle className="text-2xl font-semibold tracking-tight">
            Página no encontrada
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-5">
          <p className="text-sm text-muted-foreground">
            La ruta que estás buscando no existe o fue movida dentro del panel
            de Analytics de Perfume Libre.
          </p>
          <Link
            href="/general"
            className={cn(buttonVariants({ variant: "default" }), "gap-2")}
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al resumen general
          </Link>
          <div className="pt-2 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ChartColumn className="w-3.5 h-3.5 text-accent" />
            <span>Analytics — Perfume Libre</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
