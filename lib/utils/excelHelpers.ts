import type ExcelJS from "exceljs";

const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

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

export function addSheetFromJson(
  workbook: ExcelJS.Workbook,
  sheetName: string,
  rows: Record<string, unknown>[],
): void {
  const worksheet = workbook.addWorksheet(sheetName);
  if (!rows || rows.length === 0) {
    return;
  }

  const keys = Object.keys(rows[0]);
  const headerRow = worksheet.addRow(keys.map((key) => sanitizeExcelCell(key)));
  headerRow.font = { bold: true };

  const colWidths = keys.map((key) => key.length);

  for (const row of rows) {
    const values = keys.map((key, index) => {
      const sanitized = sanitizeExcelCell(row[key]);
      const len = sanitized !== null ? String(sanitized).length : 0;
      if (len > colWidths[index]) {
        colWidths[index] = len;
      }
      return sanitized;
    });
    worksheet.addRow(values);
  }

  worksheet.columns = colWidths.map((width) => ({
    width: Math.min(width + 2, 50),
  }));
}
