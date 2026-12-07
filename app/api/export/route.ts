import { NextRequest, NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/auth";
import { sanitizeRange } from "@/lib/utils";
import { generateExportBuffer, isValidExportType } from "@/lib/utils/index";

export async function GET(req: NextRequest) {
  const authResult = await verifyAdminApi();
  if (!authResult.authorized) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status },
    );
  }

  const tipo = req.nextUrl.searchParams.get("tipo");
  if (!isValidExportType(tipo)) {
    return NextResponse.json(
      { error: "Tipo de exportación inválido" },
      { status: 400 },
    );
  }

  const rango = sanitizeRange(req.nextUrl.searchParams.get("rango"));

  try {
    const { buffer, fileName } = await generateExportBuffer(tipo, rango);

    return new NextResponse(Buffer.from(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Error generando exportación Excel:", error);
    return NextResponse.json(
      { error: "Error generando el reporte Excel" },
      { status: 500 },
    );
  }
}
