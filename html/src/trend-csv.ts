interface TrendCsvRow {
  time: number;
  trend: string;
  windowName?: string;
  value: number | null;
  quality?: string;
}

export function trendCsvFileName(name: string): string {
  const leaf = name.split(/[\\/]/u).at(-1) ?? "";
  const stem = leaf.replace(/\.csv$/iu, "").replace(/[<>:"|?*\u0000-\u001f]/gu, "_").trim()
    .slice(0, 120).replace(/[. ]+$/u, "");
  return `${stem || "trend"}.csv`;
}

export function formatTrendCsv(rows: readonly TrendCsvRow[]): string {
  const text = (value: string) => {
    // Spreadsheet readers can evaluate formulas even in quoted CSV cells.
    const literal = /^\s*[=+\-@]|^[\t\r\n]/u.test(value) ? "'" + value : value;
    return '"' + literal.replaceAll('"', '""') + '"';
  };
  const lines = ["Timestamp,Trend,Window,Value,Quality"];
  for (const row of rows) {
    const time = new Date(row.time);
    if (!Number.isFinite(time.getTime())) continue;
    lines.push([time.toISOString(), text(row.trend), text(row.windowName ?? ""), row.value ?? "",
      text(row.quality ?? "")].join(","));
  }
  return lines.length > 1 ? lines.join("\r\n") + "\r\n" : "";
}
