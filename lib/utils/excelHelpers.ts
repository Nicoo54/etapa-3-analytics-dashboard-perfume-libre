import type ExcelJS from "exceljs";

const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;
const CURRENCY_KEY_RE =
  /(\(\$\)|monto|precio|revenue|acumulado|gastado|ticket|ltv|ingresos)/i;
const PERCENT_KEY_RE = /(\(%\)|tasa|tendencia)/i;

const RANGE_LABELS: Record<string, string> = {
  "7d": "Últimos 7 días",
  "30d": "Últimos 30 días",
  mes_actual: "Mes Actual",
  all: "Histórico Completo",
};

export function getExportRangeLabel(rango: string): string {
  return RANGE_LABELS[rango] ?? "Últimos 30 días";
}

export function getExportTimestamp(): string {
  return new Date().toLocaleString("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

export function sanitizeExcelCell(
  value: unknown,
): string | number | boolean | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return value;
  }
  const str = String(value);
  if (FORMULA_PREFIX_RE.test(str)) {
    return `'${str}`;
  }
  return str;
}

function getColumnNumFmt(key: string): string | undefined {
  if (CURRENCY_KEY_RE.test(key)) {
    return "$#,##0.00";
  }
  if (PERCENT_KEY_RE.test(key)) {
    return '0.00"%"';
  }
  return undefined;
}

export function addSheetFromJson(
  workbook: ExcelJS.Workbook,
  sheetName: string,
  rows: Record<string, unknown>[],
): void {
  const worksheet = workbook.addWorksheet(sheetName, {
    views: [{ state: "frozen", ySplit: 1 }],
  });

  if (!rows || rows.length === 0) {
    worksheet.addRow(["Sin datos disponibles para el período seleccionado"]);
    worksheet.columns = [{ width: 48 }];
    return;
  }

  const keys = Object.keys(rows[0]);
  const headerRow = worksheet.addRow(keys.map((key) => sanitizeExcelCell(key)));
  headerRow.font = { bold: true };

  const colWidths = keys.map((key) => key.length);
  const colFormats = keys.map((key) => getColumnNumFmt(key));

  for (const row of rows) {
    const values = keys.map((key, index) => {
      const sanitized = sanitizeExcelCell(row[key]);
      const len = sanitized !== null ? String(sanitized).length : 0;
      if (len > colWidths[index]) {
        colWidths[index] = len;
      }
      return sanitized;
    });
    const addedRow = worksheet.addRow(values);

    keys.forEach((_, index) => {
      const fmt = colFormats[index];
      if (fmt && typeof values[index] === "number") {
        addedRow.getCell(index + 1).numFmt = fmt;
      }
    });
  }

  worksheet.columns = colWidths.map((width) => ({
    width: Math.min(width + 3, 50),
  }));
}
