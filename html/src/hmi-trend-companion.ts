import { formatTimeLabel, HmiTrendControl, type TrendCompanionFormat } from "./hmi-trend-control.js";
import { downloadTrendCsv, formatTableCsv, trendCsvFileName } from "./trend-csv.js";

interface CompanionColumn {
  mode?: number; infoBlock?: number; name?: string; header?: string; visible?: boolean; width?: number;
  alignment?: string;
  useSourceFormat?: boolean; decimalPlaces?: number; automaticDecimalPlaces?: boolean; exponentialFormat?: boolean;
  timeFormat?: string; dateFormat?: string; showDate?: boolean; durationFormat?: string;
}
interface CompanionRow { values?: Record<string, unknown>; sourceFormat?: TrendCompanionFormat }
interface CompanionButton {
  controlId?: number; sourceType?: string; visible?: boolean; enabled?: boolean;
  active?: boolean; beginGroup?: boolean; order?: number; tooltip?: string;
}

const viewTitles = ["Ruler values", "Statistics area", "Statistics"];
const buttonLabels: Record<number, string> = {
  1: "Help", 2: "Configure view", 3: viewTitles[0]!, 4: viewTitles[1]!, 5: viewTitles[2]!, 6: "Print", 7: "Export data",
};
const tableColorAttributes = [
  "row-background-color", "row-foreground-color", "alternating-row-background-color", "alternating-row-foreground-color",
  "header-background-color", "header-foreground-color", "grid-line-color", "header-grid-line-color",
];
const tableLengthAttributes = ["grid-line-width", "cell-padding-top", "cell-padding-right", "cell-padding-bottom", "cell-padding-left"];

/** Displays evaluated data from an explicit runtime snapshot or a linked trend. */
export class HmiTrendCompanion extends HTMLElement {
  static get observedAttributes(): string[] {
    return ["columns", "mode", "values", "source-control-name", "source-control-id", "toolbar-buttons",
      "show-toolbar", "show-toolbar-tooltips", "toolbar-alignment", "export-format-name", "export-selection", "export-show-dialog",
      "show-row-labels", "row-label-alignment", "show-column-headers", "column-header-alignment",
      "shorten-cell-contents", ...tableLengthAttributes, ...tableColorAttributes];
  }
  private readonly root = this.attachShadow({mode: 'open'});
  private modeDialog?: HTMLDialogElement;
  private exportDialog?: HTMLDialogElement;
  private readonly refreshLinked = (event: Event): void => {
    if (!this.hasAttribute("values") && event.target === this.sourceTrend()) this.render();
  };
  constructor() {
    super();
    this.root.addEventListener?.("click", event => {
      const button = event.target instanceof Element
        ? event.target.closest<HTMLButtonElement>("[data-companion-command]") : null;
      if (!button || button.disabled) return;
      const command = Number(button.dataset.companionCommand);
      if (command === 2) this.openModeDialog();
      else if (command >= 3 && command <= 5) this.setMode(command - 3, command);
      else if (command === 7) this.exportTable();
    });
    this.root.addEventListener?.("change", event => {
      if (!(event.target instanceof HTMLInputElement) || !event.target.matches("[data-companion-row]")) return;
      const selected = this.root.querySelector("[data-companion-row]:checked");
      for (const button of this.root.querySelectorAll<HTMLButtonElement>("[data-selection-export]"))
        button.disabled = !selected;
    });
  }
  connectedCallback(): void {
    this.ownerDocument.addEventListener("hmi-trend-evaluation-change", this.refreshLinked);
    this.render();
    queueMicrotask(() => { if (this.isConnected && !this.hasAttribute("values")) this.render(); });
  }
  disconnectedCallback(): void {
    this.ownerDocument.removeEventListener("hmi-trend-evaluation-change", this.refreshLinked);
    this.modeDialog?.remove();
    this.modeDialog = undefined;
    this.exportDialog?.remove();
    this.exportDialog = undefined;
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

  private setMode(mode: number, command: number): void {
    if (Number(this.getAttribute("mode") ?? 0) !== mode) {
      this.setAttribute("mode", String(mode));
      this.dispatchEvent(new CustomEvent("hmi-trend-companion-mode-change", {
        bubbles: true, composed: true, detail: { mode },
      }));
    } else this.render();
    this.root.querySelector<HTMLButtonElement>(`[data-companion-command="${command}"]:not(:disabled)`)?.focus({ preventScroll: true });
  }

  private openModeDialog(): void {
    if (this.modeDialog) return;
    const dialog = this.ownerDocument.createElement("dialog");
    dialog.setAttribute("aria-label", "Configure RulerControl view");
    dialog.innerHTML = `<form><label>View<select autofocus>${viewTitles.map((label, mode) =>
      `<option value="${mode}">${label}</option>`).join("")}</select></label>
      <footer><button type="button">Cancel</button><button type="submit">Apply</button></footer></form>`;
    const select = dialog.querySelector("select")!;
    const mode = this.getAttribute("mode") ?? "0";
    select.value = /^[0-2]$/u.test(mode) ? mode : "0";
    let selected: number | undefined;
    dialog.querySelector('button[type="button"]')!.addEventListener("click", () => dialog.close());
    dialog.querySelector("form")!.addEventListener("submit", event => {
      event.preventDefault();
      selected = Number(select.value);
      dialog.close();
    });
    dialog.addEventListener("close", () => {
      if (this.modeDialog !== dialog) return;
      this.modeDialog = undefined;
      dialog.remove();
      if (selected !== undefined) this.setMode(selected, 2);
      else {
        this.render();
        this.root.querySelector<HTMLButtonElement>('[data-companion-command="2"]:not(:disabled)')?.focus({ preventScroll: true });
      }
    });
    this.modeDialog = dialog;
    this.root.append(dialog);
    dialog.showModal();
  }

  private exportTable(): void {
    if (this.exportDialog || this.modeDialog) return;
    const headings = [...this.root.querySelectorAll("th[scope=col].heading")].map(cell => cell.textContent ?? "");
    const selection = this.getAttribute("export-selection") === "1";
    const rows = [...this.root.querySelectorAll("tbody > tr[data-evaluation-row]")]
      .filter(row => !selection || row.querySelector("[data-companion-row]:checked"))
      .map(row => [...row.querySelectorAll("td:not(.selection)")].map(cell => cell.textContent ?? ""));
    const csv = formatTableCsv(headings, rows);
    if (!csv) return;
    const savedName = this.getAttribute("export-file-name") || "@OBJECTNAME";
    const now = new Date();
    const part = (value: number) => String(value).padStart(2, "0");
    const tokens: Record<string, string> = {
      "@OBJECTNAME": this.getAttribute("control-name") || this.id || "ruler",
      "@CURRENTDATE": [now.getFullYear(), part(now.getMonth() + 1), part(now.getDate())].join("-"),
      "@CURRENTTIME": [part(now.getHours()), part(now.getMinutes()), part(now.getSeconds())].join("-"),
    };
    const initialName = trendCsvFileName(savedName.replace(/@(?:OBJECTNAME|CURRENTDATE|CURRENTTIME)/giu, key => tokens[key.toUpperCase()]!));
    const download = (name: string) => downloadTrendCsv(this, "hmi-trend-companion-export", name, csv);
    if (this.getAttribute("export-show-dialog") === "false") {
      download(initialName);
      return;
    }

    const dialog = this.ownerDocument.createElement("dialog");
    dialog.setAttribute("aria-label", "Export RulerControl data");
    dialog.innerHTML = '<form><label>File name<input required></label><footer><button type="button">Cancel</button><button type="submit">Download CSV</button></footer></form>';
    const filename = dialog.querySelector("input")!;
    filename.value = initialName;
    filename.readOnly = this.getAttribute("export-file-name-changeable") === "false";
    dialog.querySelector('button[type="button"]')!.addEventListener("click", () => dialog.close());
    dialog.querySelector("form")!.addEventListener("submit", event => {
      event.preventDefault();
      download(filename.value);
      dialog.close();
    });
    dialog.addEventListener("close", () => {
      if (this.exportDialog !== dialog) return;
      this.exportDialog = undefined;
      dialog.remove();
      this.render();
      this.root.querySelector<HTMLButtonElement>('[data-companion-command="7"]:not(:disabled)')?.focus({ preventScroll: true });
    });
    this.exportDialog = dialog;
    this.root.append(dialog);
    dialog.showModal();
  }

  private renderToolbar(mode: number, buttons: CompanionButton[], exportAvailable: boolean, selectionExport: boolean): string {
    if (!buttons.length) return "";
    const showTooltips = this.getAttribute("show-toolbar-tooltips") !== "false";
    return `<div class="toolbar" role="group" aria-label="RulerControl toolbar">${buttons.sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map(button => {
      const command = button.controlId;
      const viewButton = command === 3 || command === 4 || command === 5;
      const supported = command === 2 || viewButton || command === 7;
      const label = (command === undefined ? undefined : buttonLabels[command]) ?? button.sourceType ?? "Configured command";
      const separator = button.beginGroup === true ? '<span aria-hidden="true" class="separator"></span>' : "";
      const tooltip = showTooltips && button.tooltip ? ` title="${escape(button.tooltip)}"` : "";
      const opensDialog = command === 2 || command === 7 && this.getAttribute("export-show-dialog") !== "false";
      const state = opensDialog ? ' aria-haspopup="dialog"' : viewButton ? ` aria-pressed="${mode === command - 3}"` : "";
      const identity = supported ? ` data-companion-command="${command}"` : "";
      const disabled = !supported || button.enabled === false || button.active === false || command === 7 && !exportAvailable;
      const selectsRows = command === 7 && selectionExport && button.enabled !== false && button.active !== false
        ? ' data-selection-export=""' : "";
      return `${separator}<button type="button"${identity}${state}${selectsRows}${tooltip}${disabled ? " disabled" : ""}>${escape(label)}</button>`;
    }).join("")}</div>`;
  }

  private render(): void {
    if (this.modeDialog || this.exportDialog) return;
    const mode = Number(this.getAttribute('mode') ?? 0);
    const columns = array<CompanionColumn>(this.getAttribute('columns'))
      .filter(column => (column.mode ?? 0) === mode && column.visible !== false);
    const supplied = this.hasAttribute("values");
    const rows = supplied ? array<CompanionRow>(this.getAttribute('values'))
      : this.sourceTrend()?.readCompanionRows(mode) ?? [];
    const locale = this.closest("[lang]")?.getAttribute("lang") || undefined;
    const title = viewTitles[mode] ?? "Trend evaluation";
    const buttons = this.getAttribute("show-toolbar") === "false" ? []
      : array<CompanionButton>(this.getAttribute("toolbar-buttons")).filter(button => button.visible !== false);
    const scope = this.getAttribute("export-selection") ?? "0";
    const format = this.getAttribute("export-format-name")?.trim().toUpperCase() || "CSV";
    const canExport = columns.length > 0 && rows.length > 0 && format === "CSV" && (scope === "0" || scope === "1");
    const selectionExport = canExport && scope === "1" &&
      buttons.some(button => button.controlId === 7 && button.enabled !== false && button.active !== false);
    const checked = new Set([...(this.root.querySelectorAll?.<HTMLInputElement>("[data-companion-row]:checked") ?? [])].map(input => input.value));
    let hasSelection = false;
    const showRowLabels = this.getAttribute("show-row-labels") === "true";
    const rowAlignment = alignmentStyle(this.getAttribute("row-label-alignment"));
    const headerAlignment = this.getAttribute("column-header-alignment");
    const alignHeadersWithContent = headerAlignment?.toLowerCase() === "content";
    const hasCellCutSetting = this.hasAttribute("shorten-cell-contents");
    const headings = columns.map(column => {
      const width = cssPixels(column.width);
      const style = (width ? `width:${width};--column-text-width:${width};` : "") +
        alignmentStyle(alignHeadersWithContent ? column.alignment : headerAlignment);
      return `<th class="heading" scope="col"${style ? ` style="${style}"` : ""}><span>${escape(column.header?.trim() || column.name || String(column.infoBlock ?? ""))}</span></th>`;
    }).join("");
    const body = rows.map((row, index) => {
      let select = "";
      if (selectionExport) {
        const key = JSON.stringify([mode, this.getAttribute("source-control-id"), this.getAttribute("source-control-name"),
          index, supplied ? row.values : row.values?.[2]]);
        const selected = checked.has(key);
        hasSelection ||= selected;
        select = `<td class="selection"><input type="checkbox" data-companion-row value="${escape(key)}" aria-label="Select row ${index + 1}"${selected ? " checked" : ""}></td>`;
      }
      const cells = columns.map(column => {
        const value = row.values?.[String(column.infoBlock)];
        const width = hasCellCutSetting ? cssPixels(column.width) : "";
        const style = alignmentStyle(column.alignment) + (width ? `--column-text-width:${width};` : "");
        const text = escape(supplied ? scalar(value) : formatCell(value, column, row.sourceFormat, locale));
        return `<td${style ? ` style="${style}"` : ""}>${hasCellCutSetting ? `<span class="cell-text">${text}</span>` : text}</td>`;
      }).join('');
      const rowLabel = showRowLabels
        ? `<th scope="row"${rowAlignment ? ` style="${rowAlignment}"` : ""}>${index + 1}</th>` : "";
      return `<tr data-evaluation-row>${rowLabel}${select}${cells}</tr>`;
    }).join('');
    const toolbar = this.renderToolbar(mode, buttons, canExport && (scope === "0" || hasSelection), selectionExport);
    const rowLabelHeading = showRowLabels ? '<th aria-hidden="true"></th>' : "";
    const selectHeading = selectionExport ? '<th scope="col"><span>Select</span></th>' : "";
    const columnCount = Math.max(1, columns.length + Number(showRowLabels) + Number(selectionExport));
    const bottom = this.getAttribute("toolbar-alignment")?.toLowerCase() === "bottom";
    this.root.innerHTML = `<style>
      :host{display:block;overflow:auto;box-sizing:border-box}
      table{width:100%;border-collapse:collapse;font:inherit;color:inherit}
      th,td{padding:var(--cell-padding-top,4px) var(--cell-padding-right,6px) var(--cell-padding-bottom,4px) var(--cell-padding-left,6px);
        border:var(--grid-line-width,1px) solid var(--grid-line-color,#888);text-align:left;white-space:nowrap}
      caption{text-align:left;padding:4px 6px}
      th{background:var(--header-background-color,#8882);color:var(--header-foreground-color,inherit);
        border-color:var(--header-grid-line-color,var(--grid-line-color,#888))}
      tbody td{background:var(--row-background-color,transparent);color:var(--row-foreground-color,inherit)}
      :host([use-alternating-row-colors="true"]) tbody tr[data-evaluation-row]:nth-child(even) td{
        background:var(--alternating-row-background-color,var(--row-background-color,transparent));
        color:var(--alternating-row-foreground-color,var(--row-foreground-color,inherit))}
      :host([show-horizontal-grid-lines="false"]) :is(th,td){border-block-width:0}
      :host([show-vertical-grid-lines="false"]) :is(th,td){border-inline-width:0}
      :host([shorten-column-titles]) th.heading>span,.cell-text{display:block;overflow:hidden;max-inline-size:var(--column-text-width,none)}
      :host([shorten-column-titles="true"]) th.heading>span,:host([shorten-cell-contents="true"]) .cell-text{
        inline-size:0;min-inline-size:100%;text-overflow:ellipsis}
      :host([show-column-headers="false"]) thead th{padding-block:0;border-block-width:0}
      :host([show-column-headers="false"]) thead th>span{
        position:absolute;inline-size:1px;min-inline-size:0;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
      .empty{text-align:center;opacity:.7}
      .toolbar{display:flex;align-items:center;gap:.35rem;overflow:auto;padding:.3rem}
      .toolbar button{font:inherit;white-space:nowrap}.toolbar [aria-pressed=true]{background:Highlight;color:HighlightText}
      .separator{border-inline-start:1px solid currentColor;height:1.2em;margin-inline:.2em}
      dialog{color:CanvasText;background:Canvas;font:14px/1.4 system-ui,sans-serif}
      dialog label{display:grid;gap:.4rem}dialog footer{display:flex;justify-content:flex-end;gap:.5rem;margin-top:.8rem}
      </style>${bottom ? "" : toolbar}<table aria-label="${title}"><caption>${title}${this.getAttribute('source-control-name') ? ` · ${escape(this.getAttribute('source-control-name'))}` : ''}</caption><thead class="head"><tr>${rowLabelHeading}${selectHeading}${headings}</tr></thead><tbody>${body || `<tr><td class="empty" colspan="${columnCount}">No trend evaluation data</td></tr>`}</tbody></table>${bottom ? toolbar : ""}`;
    const table = this.root.querySelector?.("table");
    if (!table) return;
    for (const name of tableColorAttributes) {
      const color = this.getAttribute(name);
      if (color && CSS.supports("color", color)) table.style.setProperty("--" + name, color);
    }
    for (const name of tableLengthAttributes) {
      const value = this.getAttribute(name);
      if (value !== null && value.trim() !== "") {
        const length = cssPixels(Number(value));
        if (length) table.style.setProperty("--" + name, length);
      }
    }
  }
}
const timestampBlocks = new Set([8, 10, 12, 14, 16, 29]);
const numericBlocks = new Set([7, 9, 11, 13, 15, 17, 18, 19, 20, 28]);

function alignmentStyle(value: string | null | undefined): string {
  const alignment = value?.toLowerCase();
  return alignment === "left" || alignment === "center" || alignment === "right" ? `text-align:${alignment};` : "";
}

function cssPixels(value: number | undefined): string {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? `${value}px` : "";
}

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
