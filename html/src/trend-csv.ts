interface TrendCsvRow {
  time: number;
  trend: string;
  windowName?: string;
  value: number | null;
  quality?: string;
}

interface FunctionTrendCsvRow {
  trend: string;
  windowName?: string;
  xTag?: string;
  yTag?: string;
  x: number | null;
  y: number | null;
  quality?: string;
}

export function trendCsvFileName(name: string): string {
  const leaf = name.split(/[\\/]/u).at(-1) ?? "";
  const stem = leaf.replace(/\.csv$/iu, "").replace(/[<>:"|?*\u0000-\u001f]/gu, "_").trim()
    .slice(0, 120).replace(/[. ]+$/u, "");
  return `${stem || "trend"}.csv`;
}

export function formatTrendCsv(rows: readonly TrendCsvRow[]): string {
  const lines = ["Timestamp,Trend,Window,Value,Quality"];
  for (const row of rows) {
    const time = new Date(row.time);
    if (!Number.isFinite(time.getTime())) continue;
    lines.push([time.toISOString(), quoteCsvText(row.trend), quoteCsvText(row.windowName ?? ""), row.value ?? "",
      quoteCsvText(row.quality ?? "")].join(","));
  }
  return lines.length > 1 ? lines.join("\r\n") + "\r\n" : "";
}

export function formatFunctionTrendCsv(rows: readonly FunctionTrendCsvRow[]): string {
  if (!rows.length) return "";
  const lines = ["Trend,Window,X Tag,X Value,Y Tag,Y Value,Quality"];
  for (const row of rows)
    lines.push([quoteCsvText(row.trend), quoteCsvText(row.windowName ?? ""), quoteCsvText(row.xTag ?? ""), row.x ?? "",
      quoteCsvText(row.yTag ?? ""), row.y ?? "", quoteCsvText(row.quality ?? "")].join(","));
  return lines.join("\r\n") + "\r\n";
}

export function formatTableCsv(headings: readonly string[], rows: readonly (readonly string[])[]): string {
  if (!headings.length || !rows.length) return "";
  const lines = [headings.map(quoteCsvText).join(",")];
  for (const row of rows) lines.push(row.map(value =>
    value === value.trim() && /^-?\d+(?:\.\d+)?(?:e[+-]?\d+)?$/iu.test(value) ? value : quoteCsvText(value)).join(","));
  return lines.join("\r\n") + "\r\n";
}

function quoteCsvText(value: string): string {
  // Spreadsheet readers can evaluate formulas even in quoted CSV cells.
  const literal = /^\s*[=+\-@]|^[\t\r\n]/u.test(value) ? "'" + value : value;
  return '"' + literal.replaceAll('"', '""') + '"';
}

export function downloadTrendCsv(control: HTMLElement, eventName: string, name: string, csv: string): void {
  const filename = trendCsvFileName(name);
  if (!control.dispatchEvent(new CustomEvent(eventName, {
    bubbles: true, composed: true, cancelable: true, detail: { filename, csv },
  }))) return;
  const link = control.ownerDocument.createElement("a");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
