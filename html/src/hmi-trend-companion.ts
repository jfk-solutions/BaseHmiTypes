import { formatTimeLabel, HmiTrendControl, type TrendCompanionFormat } from "./hmi-trend-control.js";

interface CompanionColumn {
  mode?: number; infoBlock?: number; name?: string; header?: string; visible?: boolean; width?: number;
  useSourceFormat?: boolean; decimalPlaces?: number; automaticDecimalPlaces?: boolean; exponentialFormat?: boolean;
  timeFormat?: string; dateFormat?: string; showDate?: boolean; durationFormat?: string;
}
interface CompanionRow { values?: Record<string, unknown>; sourceFormat?: TrendCompanionFormat }

/** Displays evaluated data from an explicit runtime snapshot or a linked trend. */
export class HmiTrendCompanion extends HTMLElement {
  static get observedAttributes(): string[] { return ['columns', 'mode', 'values', 'source-control-name', 'source-control-id']; }
  private readonly root = this.attachShadow({mode: 'open'});
  private readonly refreshLinked = (event: Event): void => {
    if (!this.hasAttribute("values") && event.target === this.sourceTrend()) this.render();
  };
  connectedCallback(): void {
    this.ownerDocument.addEventListener("hmi-trend-evaluation-change", this.refreshLinked);
    this.render();
    queueMicrotask(() => { if (this.isConnected && !this.hasAttribute("values")) this.render(); });
  }
  disconnectedCallback(): void {
    this.ownerDocument.removeEventListener("hmi-trend-evaluation-change", this.refreshLinked);
  }
  attributeChangedCallback(): void { this.render(); }

  private sourceTrend(): HmiTrendControl | undefined {
    const id = this.getAttribute("source-control-id");
    const name = this.getAttribute("source-control-name");
    if (!id && !name) return undefined;
    const screen = this.closest("[data-hmi-screen]");
    const candidates = [...(screen ?? this.ownerDocument).querySelectorAll("hmi-trend-control")].filter(
      (control): control is HmiTrendControl => control instanceof HmiTrendControl &&
        control.closest("[data-hmi-screen]") === screen);
    const matches = id ? candidates.filter(control => control.id === id)
      : candidates.filter(control => control.getAttribute("control-name") === name);
    return matches.length === 1 ? matches[0] : undefined;
  }

  private render(): void {
    const mode = Number(this.getAttribute('mode') ?? 0);
    const columns = array<CompanionColumn>(this.getAttribute('columns'))
      .filter(column => (column.mode ?? 0) === mode && column.visible !== false);
    const supplied = this.hasAttribute("values");
    const rows = supplied ? array<CompanionRow>(this.getAttribute('values'))
      : this.sourceTrend()?.readCompanionRows(mode) ?? [];
    const locale = this.closest("[lang]")?.getAttribute("lang") || undefined;
    const title = ['Ruler values', 'Statistics area', 'Statistics'][mode] ?? 'Trend evaluation';
    const headings = columns.map(column => `<th class="heading" scope="col"${typeof column.width === 'number' && Number.isFinite(column.width) && column.width >= 0 ? ` style="width:${column.width}px"` : ''}>${escape(column.header?.trim() || column.name || String(column.infoBlock ?? ''))}</th>`).join('');
    const body = rows.map(row => `<tr>${columns.map(column => {
      const value = row.values?.[String(column.infoBlock)];
      return `<td>${escape(supplied ? scalar(value) : formatCell(value, column, row.sourceFormat, locale))}</td>`;
    }).join('')}</tr>`).join('');
    this.root.innerHTML = `<style>:host{display:block;overflow:auto;box-sizing:border-box}table{width:100%;border-collapse:collapse;font:inherit;color:inherit}th,td{padding:4px 6px;border:1px solid #888;text-align:left;white-space:nowrap}caption{text-align:left;padding:4px 6px}th{background:#8882}.empty{text-align:center;opacity:.7}</style><table aria-label="${title}"><caption>${title}${this.getAttribute('source-control-name') ? ` · ${escape(this.getAttribute('source-control-name'))}` : ''}</caption><thead class="head"><tr>${headings}</tr></thead><tbody>${body || `<tr><td class="empty" colspan="${Math.max(1, columns.length)}">No trend evaluation data</td></tr>`}</tbody></table>`;
  }
}
const timestampBlocks = new Set([8, 10, 12, 14, 16, 29]);
const numericBlocks = new Set([7, 9, 11, 13, 15, 17, 18, 19, 20, 28]);

function formatCell(value: unknown, column: CompanionColumn, source: TrendCompanionFormat | undefined, locale?: string): string {
  const block = column.infoBlock ?? 0;
  const inherit = column.useSourceFormat === true && source !== undefined;
  if (typeof value === "number" && Number.isFinite(value)) {
    if (block === 21) return formatDuration(value, column.durationFormat);
    if (numericBlocks.has(block)) {
      const precision = inherit ? source.decimalPlaces : column.automaticDecimalPlaces === false ? column.decimalPlaces : undefined;
      const exponential = inherit ? source.exponential : column.exponentialFormat === true;
      const places = typeof precision === "number" && Number.isFinite(precision)
        ? Math.max(0, Math.min(12, Math.trunc(precision))) : undefined;
      if (exponential) return value.toExponential(places);
      if (places !== undefined) return value.toFixed(places);
    }
  }
  if (typeof value === "string" && timestampBlocks.has(block) && source?.timeZone !== null &&
      (inherit || column.timeFormat || column.dateFormat || column.showDate !== undefined)) {
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return value;
    const timeFormat = column.timeFormat?.trim();
    const twelveHour = inherit ? source.timeFormat === "twelve-hour" : timeFormat?.startsWith("hh:") === true;
    const showDate = inherit ? source.showDate : column.showDate ?? true;
    const dateFormat = inherit ? source.dateFormat : column.dateFormat || "Automatic";
    const milliseconds = inherit ? source.milliseconds : timeFormat?.includes(".ms") === true;
    const label = formatTimeLabel(date, showDate, twelveHour ? "twelve-hour" : "twenty-four-hour",
      milliseconds, dateFormat, locale, source?.timeZone, !inherit);
    return [label.primary, label.secondary].filter(Boolean).join(" ");
  }
  return scalar(value);
}

function formatDuration(seconds: number, format: string | undefined): string {
  const pattern = format?.trim();
  if (!pattern || !/^(?:d H:mm:ss|H:mm:ss|m:ss|s)(?:\.ms)?$/u.test(pattern)) return String(seconds);
  const millis = Math.round(seconds * 1000);
  const whole = Math.floor(millis / 1000);
  const minutes = Math.floor(whole / 60);
  const hours = Math.floor(minutes / 60);
  const minute = String(minutes % 60).padStart(2, "0");
  const second = String(whole % 60).padStart(2, "0");
  const fields = pattern.startsWith("d ") ? `${Math.floor(hours / 24)} ${hours % 24}:${minute}:${second}`
    : pattern.startsWith("H:") ? `${hours}:${minute}:${second}`
    : pattern.startsWith("m:") ? `${minutes}:${second}` : String(whole);
  return pattern.endsWith(".ms") ? `${fields}.${String(millis % 1000).padStart(3, "0")}` : fields;
}

function array<T>(value: string | null): T[] {
  try { const parsed: unknown = JSON.parse(value ?? '[]'); return Array.isArray(parsed) ? parsed.filter(item => item && typeof item === 'object' && !Array.isArray(item)) : []; }
  catch { return []; }
}
function scalar(value: unknown): string { return typeof value === 'string' || typeof value === 'boolean' || typeof value === 'number' && Number.isFinite(value) ? String(value) : ''; }
function escape(value: unknown): string { return String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]!)); }
customElements.define('hmi-trend-companion', HmiTrendCompanion);
