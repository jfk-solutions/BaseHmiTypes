import { formatTimeLabel, HmiTrendControl, type TrendCompanionAppearance, type TrendCompanionFormat } from "./hmi-trend-control.js";
import { downloadTrendCsv, formatTableCsv, trendCsvFileName } from "./trend-csv.js";

interface CompanionColumn {
  mode?: number; infoBlock?: number; name?: string; header?: string; visible?: boolean; width?: number;
  alignment?: string;
  sortDirection?: number; sortIndex?: number;
  useSourceFormat?: boolean; decimalPlaces?: number; automaticDecimalPlaces?: boolean; exponentialFormat?: boolean;
  timeFormat?: string; dateFormat?: string; showDate?: boolean; durationFormat?: string;
}
interface CompanionRow {
  values?: Record<string, unknown>;
  sourceFormat?: TrendCompanionFormat;
  sourceAppearance?: TrendCompanionAppearance;
}
interface CompanionSort { column: number; direction: 1 | 2 }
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
      "column-header-sort-trigger", "show-sort-icon", "show-sort-index",
      "auto-complete-rows", "auto-complete-columns",
      "use-source-foreground-colors", "use-source-background-colors",
      "auto-show", "auto-position", "share-space-with-source-control",
      "shorten-cell-contents", ...tableLengthAttributes, ...tableColorAttributes];
  }
  private readonly root = this.attachShadow({mode: 'open'});
  private modeDialog?: HTMLDialogElement;
  private exportDialog?: HTMLDialogElement;
  private layoutObserver?: ResizeObserver;
  private positionObserver?: ResizeObserver;
  private sourceStyleObserver?: MutationObserver;
  private positionSource?: HmiTrendControl;
  private reservedSource?: HmiTrendControl;
  private readonly sortByMode = new Map<number, CompanionSort[]>();
  private readonly refreshLinked = (event: Event): void => {
    if ((!this.hasAttribute("values") || this.getAttribute("use-source-background-colors") === "true" ||
         this.getAttribute("auto-show") === "true" || this.getAttribute("auto-position") === "true") &&
        event.target === this.sourceTrend()) this.render();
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
    const sortHeading = (event: Event) => {
      if (!(event instanceof MouseEvent) || !(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLButtonElement>("[data-companion-sort]");
      if (!button) return;
      const trigger = this.getAttribute("column-header-sort-trigger");
      if (event.type === "dblclick" ? trigger === "2" : trigger === "1" || trigger === "2" && event.detail === 0)
        this.activateSort(Number(button.dataset.companionSort));
    };
    this.root.addEventListener?.("click", sortHeading);
    this.root.addEventListener?.("dblclick", sortHeading);
  }
  connectedCallback(): void {
    this.ownerDocument.addEventListener("hmi-trend-evaluation-change", this.refreshLinked);
    this.observeTableLayout();
    this.render();
    queueMicrotask(() => { if (this.isConnected && !this.hasAttribute("values")) this.render(); });
  }
  disconnectedCallback(): void {
    this.ownerDocument.removeEventListener("hmi-trend-evaluation-change", this.refreshLinked);
    this.modeDialog?.remove();
    this.modeDialog = undefined;
    this.exportDialog?.remove();
    this.exportDialog = undefined;
    this.layoutObserver?.disconnect();
    this.layoutObserver = undefined;
    this.observePosition(undefined);
    this.resetPosition();
  }
  attributeChangedCallback(name: string): void {
    if (name === "columns" || name === "source-control-name" || name === "source-control-id") this.sortByMode.clear();
    if (name === "auto-complete-rows" || name === "auto-complete-columns") this.observeTableLayout();
    this.render();
  }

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

  private observePosition(source: HmiTrendControl | undefined): void {
    if (source === this.positionSource) return;
    this.positionObserver?.disconnect();
    this.sourceStyleObserver?.disconnect();
    this.positionSource = source;
    if (!source) return;
    const update = () => this.updateAutomaticLayout(this.sourceTrend());
    this.positionObserver ??= new ResizeObserver(update);
    this.positionObserver.observe(this);
    this.positionObserver.observe(source);
    this.sourceStyleObserver ??= new MutationObserver(update);
    this.sourceStyleObserver.observe(source, { attributes: true, attributeFilter: ["style", "class", "hidden"] });
  }

  private resetPosition(): void {
    this.reservedSource?.releaseCompanionSpace(this);
    this.reservedSource = undefined;
    this.removeAttribute("data-companion-positioned");
    this.style.removeProperty("--hmi-companion-left");
    this.style.removeProperty("--hmi-companion-top");
  }

  private updateAutomaticLayout(source: HmiTrendControl | undefined): void {
    if (!this.isConnected) return;
    const engineering = this.hasAttribute("data-companion-engineering-preview");
    const automatic = !engineering && this.getAttribute("auto-show") === "true";
    const hidden = automatic && !source?.isCompanionEvaluationActive();
    this.toggleAttribute("data-companion-auto-hidden", hidden);
    const position = !engineering && this.getAttribute("auto-position") === "true";
    this.observePosition(position ? source : undefined);

    const parent = this.offsetParent;
    const sourceParent = source?.offsetParent;
    const sharedOrigin = parent && sourceParent && (parent === sourceParent ||
      parent.matches("[data-hmi-layer]") && sourceParent.matches("[data-hmi-layer]") &&
      parent.parentElement === sourceParent.parentElement);
    if (!position || hidden || !source || !sharedOrigin) {
      this.resetPosition();
      return;
    }

    const coordinates = getComputedStyle(source);
    if (coordinates.transform !== "none" || !source.offsetHeight) {
      this.resetPosition();
      return;
    }
    if (this.reservedSource !== source || this.getAttribute("share-space-with-source-control") !== "true") {
      this.reservedSource?.releaseCompanionSpace(this);
      this.reservedSource = undefined;
    }
    if (this.getAttribute("share-space-with-source-control") === "true") {
      if (!source.reserveCompanionSpace(this, this.offsetHeight)) {
        this.resetPosition();
        return;
      }
      this.reservedSource = source;
    }
    this.setAttribute("data-companion-positioned", "");
    this.style.setProperty("--hmi-companion-left", coordinates.left);
    this.style.setProperty("--hmi-companion-top", `calc(${coordinates.top} + ${source.offsetHeight}px)`);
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
    const headings = [...this.root.querySelectorAll("th.heading .heading-text")].map(cell => cell.textContent ?? "");
    const selection = this.getAttribute("export-selection") === "1";
    const rows = [...this.root.querySelectorAll("tbody > tr[data-evaluation-row]")]
      .filter(row => !selection || row.querySelector("[data-companion-row]:checked"))
      .map(row => [...row.querySelectorAll("td:not(.selection):not([data-empty-column])")].map(cell => cell.textContent ?? ""));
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

  private viewColumns(mode: number): CompanionColumn[] {
    return array<CompanionColumn>(this.getAttribute("columns")).filter(column => (column.mode ?? 0) === mode);
  }

  private currentSort(mode: number, columns: CompanionColumn[]): CompanionSort[] {
    return this.sortByMode.get(mode) ?? savedSort(columns);
  }

  private observeTableLayout(): void {
    if (!this.isConnected || typeof ResizeObserver === "undefined") return;
    if (this.getAttribute("auto-complete-rows") === "true" || this.getAttribute("auto-complete-columns") === "true") {
      this.layoutObserver ??= new ResizeObserver(() => this.completeTable());
      this.layoutObserver.observe(this);
    } else {
      this.layoutObserver?.disconnect();
      this.layoutObserver = undefined;
    }
  }

  private completeTable(): void {
    const columnCompletion = this.getAttribute("auto-complete-columns");
    const rowCompletion = this.getAttribute("auto-complete-rows") === "true";
    if (columnCompletion === null && !rowCompletion) return;
    const table = this.root.querySelector?.("table");
    const body = table?.tBodies[0];
    const heading = table?.tHead?.rows[0];
    if (!table || !body || !heading || !this.clientWidth || !this.clientHeight) return;
    for (const placeholder of table.querySelectorAll("[data-empty-row],[data-empty-column]")) placeholder.remove();
    const status = body.querySelector<HTMLTableCellElement>("td.empty");
    const columnCount = Math.max(1, heading.cells.length);
    if (status) status.colSpan = columnCount;
    if (columnCompletion !== null) {
      // When shortening is enabled, unspecified widths are allocated by the table layout.
      const autoSized = Array.from(heading.querySelectorAll<HTMLTableCellElement>(".heading")).some(cell => !cell.style.width);
      const shortening = this.getAttribute("shorten-cell-contents") === "true" || this.getAttribute("shorten-column-titles") === "true";
      table.style.width = autoSized && shortening ? "100%" : "max-content";
      const spare = this.clientWidth - table.offsetWidth;
      if (columnCompletion === "true" && heading.cells.length > 0 && spare > 1) {
        const filler = this.ownerDocument.createElement("th");
        filler.dataset.emptyColumn = "";
        filler.setAttribute("aria-hidden", "true");
        filler.style.width = spare + "px";
        heading.append(filler);
        for (const row of body.querySelectorAll<HTMLTableRowElement>("[data-evaluation-row]")) {
          const cell = row.insertCell();
          cell.dataset.emptyColumn = "";
          cell.setAttribute("aria-hidden", "true");
        }
        if (status) status.colSpan = columnCount + 1;
        table.style.width = "100%";
      }
    }
    if (!rowCompletion) return;
    const toolbarHeight = this.root.querySelector<HTMLElement>(".toolbar")?.offsetHeight ?? 0;
    const available = this.clientHeight - toolbarHeight - table.offsetHeight;
    if (available <= 0) return;
    const row = body.insertRow();
    row.dataset.emptyRow = "";
    row.setAttribute("aria-hidden", "true");
    for (let index = 0; index < Math.max(1, heading.cells.length); index++) row.insertCell().textContent = "\u00a0";
    const height = row.offsetHeight;
    const count = height > 0 ? Math.min(1000, Math.floor(available / height)) : 0;
    if (count === 0) row.remove();
    else for (let index = 1; index < count; index++) body.append(row.cloneNode(true));
  }

  private activateSort(column: number): void {
    const mode = Number(this.getAttribute("mode") ?? 0);
    const columns = this.viewColumns(mode);
    const criteria = this.currentSort(mode, columns);
    const previous = criteria.find(sort => sort.column === column)?.direction;
    const remaining = criteria.filter(sort => sort.column !== column);
    if (previous !== 2 || this.getAttribute("column-sort-sequence") === "1")
      remaining.unshift({ column, direction: previous === 1 ? 2 : 1 });
    this.sortByMode.set(mode, remaining);
    this.render();
    this.root.querySelector<HTMLButtonElement>(`[data-companion-sort="${column}"]`)?.focus({ preventScroll: true });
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
    const supplied = this.hasAttribute("values");
    const useSourceBackground = this.getAttribute("use-source-background-colors") === "true";
    const usesLinkedLayout = this.getAttribute("auto-show") === "true" || this.getAttribute("auto-position") === "true";
    const source = !supplied || useSourceBackground || usesLinkedLayout ? this.sourceTrend() : undefined;
    this.updateAutomaticLayout(source);
    if (this.modeDialog || this.exportDialog) return;
    const mode = Number(this.getAttribute('mode') ?? 0);
    const viewColumns = this.viewColumns(mode);
    const columns = viewColumns.map((column, index) => ({ column, index })).filter(({ column }) => column.visible !== false);
    const useSourceForeground = this.getAttribute("use-source-foreground-colors") === "true";
    const rows = supplied ? array<CompanionRow>(this.getAttribute('values'))
      : source?.readCompanionRows(mode) ?? [];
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
    const criteria = this.currentSort(mode, viewColumns);
    const trigger = this.getAttribute("column-header-sort-trigger");
    const interactiveSort = this.getAttribute("show-column-headers") !== "false" && (trigger === "1" || trigger === "2");
    const showSortIcon = this.getAttribute("show-sort-icon") !== "false";
    const showSortIndex = this.getAttribute("show-sort-index") !== "false";
    const headings = columns.map(({ column, index }) => {
      const width = cssPixels(column.width);
      const style = (width ? `width:${width};--column-text-width:${width};` : "") +
        alignmentStyle(alignHeadersWithContent ? column.alignment : headerAlignment);
      const priority = criteria.findIndex(sort => sort.column === index);
      const direction = criteria[priority]?.direction;
      const primarySort = priority === 0 ? ` aria-sort="${direction === 1 ? "ascending" : "descending"}"` : "";
      const label = `<span class="heading-text">${escape(column.header?.trim() || column.name || String(column.infoBlock ?? ""))}</span>`;
      const icon = showSortIcon && direction ? `<span class="sort-mark" aria-hidden="true">${direction === 1 ? "▲" : "▼"}</span>` : "";
      const order = showSortIndex && priority >= 0 ? `<span class="sort-mark" aria-hidden="true">${priority + 1}</span>` : "";
      const content = interactiveSort ? `<button type="button" class="sort-heading heading-layout" data-companion-sort="${index}">${label}${icon}${order}</button>`
        : icon || order ? `<span class="heading-layout">${label}${icon}${order}</span>` : label;
      return `<th class="heading" scope="col"${primarySort}${style ? ` style="${style}"` : ""}>${content}</th>`;
    }).join("");
    const body = sortCompanionRows(rows, viewColumns, criteria).map(({ row, sourceIndex }, index) => {
      let select = "";
      if (selectionExport) {
        const key = JSON.stringify([mode, this.getAttribute("source-control-id"), this.getAttribute("source-control-name"),
          sourceIndex, supplied ? row.values : row.values?.[2]]);
        const selected = checked.has(key);
        hasSelection ||= selected;
        select = `<td class="selection"><input type="checkbox" data-companion-row value="${escape(key)}" aria-label="Select row ${index + 1}"${selected ? " checked" : ""}></td>`;
      }
      const cells = columns.map(({ column }) => {
        const value = row.values?.[String(column.infoBlock)];
        const width = hasCellCutSetting ? cssPixels(column.width) : "";
        const style = alignmentStyle(column.alignment) + (width ? `--column-text-width:${width};` : "");
        const text = escape(supplied ? scalar(value) : formatCell(value, column, row.sourceFormat, locale));
        return `<td${style ? ` style="${style}"` : ""}>${hasCellCutSetting ? `<span class="cell-text">${text}</span>` : text}</td>`;
      }).join('');
      const rowLabel = showRowLabels
        ? `<th scope="row"${rowAlignment ? ` style="${rowAlignment}"` : ""}>${index + 1}</th>` : "";
      const appearance = supplied ? undefined : row.sourceAppearance;
      const style = (useSourceForeground ? colorStyle("--source-row-foreground", appearance?.foreground) : "") +
        (useSourceBackground ? colorStyle("--source-row-background", appearance?.background) : "");
      return `<tr data-evaluation-row${style ? ` style="${escape(style)}"` : ""}>${rowLabel}${select}${cells}</tr>`;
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
      tbody td{background:var(--source-row-background,var(--row-background-color,transparent));
        color:var(--source-row-foreground,var(--row-foreground-color,inherit))}
      :host([use-alternating-row-colors="true"]) tbody tr:is([data-evaluation-row],[data-empty-row]):nth-child(even) td{
        background:var(--source-row-background,var(--alternating-row-background-color,var(--row-background-color,transparent)));
        color:var(--source-row-foreground,var(--alternating-row-foreground-color,var(--row-foreground-color,inherit)))}
      :host([show-horizontal-grid-lines="false"]) :is(th,td){border-block-width:0}
      :host([show-vertical-grid-lines="false"]) :is(th,td){border-inline-width:0}
      :host([shorten-column-titles]) .heading-text,.cell-text{display:block;overflow:hidden;max-inline-size:var(--column-text-width,none)}
      :host([shorten-column-titles="true"]) .heading-text,:host([shorten-cell-contents="true"]) .cell-text{
        inline-size:0;min-inline-size:100%;text-overflow:ellipsis}
      .sort-heading{appearance:none;padding:0;border:0;background:transparent;color:inherit;font:inherit;cursor:pointer;text-align:inherit}
      .heading-layout{width:100%;display:flex;align-items:center;gap:.3em}
      .heading-layout .heading-text{flex:1}
      :host([shorten-column-titles="true"]) .heading-layout .heading-text{min-inline-size:0}
      .sort-mark{font-size:.75em}
      th[data-empty-column]{box-sizing:border-box}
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
    const sourceBackground = useSourceBackground ? source?.readCompanionBackground() : undefined;
    if (sourceBackground) table.style.setProperty("--source-row-background", sourceBackground);
    for (const name of tableLengthAttributes) {
      const value = this.getAttribute(name);
      if (value !== null && value.trim() !== "") {
        const length = cssPixels(Number(value));
        if (length) table.style.setProperty("--" + name, length);
      }
    }
    this.completeTable();
  }
}
const timestampBlocks = new Set([8, 10, 12, 14, 16, 29]);
const numericBlocks = new Set([7, 9, 11, 13, 15, 17, 18, 19, 20, 28]);
const textSort = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

function savedSort(columns: readonly CompanionColumn[]): CompanionSort[] {
  const criteria: (CompanionSort & { priority: number })[] = [];
  for (const [column, setting] of columns.entries()) {
    const direction = setting.sortDirection;
    if (direction === 1 || direction === 2)
      criteria.push({ column, direction, priority: (setting.sortIndex ?? 0) > 0 ? setting.sortIndex! : Infinity });
  }
  return criteria.sort((a, b) => a.priority - b.priority);
}

function sortCompanionRows(rows: CompanionRow[], columns: CompanionColumn[], criteria: CompanionSort[]) {
  const indexed = rows.map((row, sourceIndex) => ({ row, sourceIndex }));
  if (!criteria.length) return indexed;
  return indexed.sort((left, right) => {
    for (const sort of criteria) {
      const block = columns[sort.column]?.infoBlock;
      if (block === undefined) continue;
      const a = sortValue(left.row.values?.[String(block)], block);
      const b = sortValue(right.row.values?.[String(block)], block);
      if (a === "" || b === "") {
        if (a !== b) return a === "" ? 1 : -1;
        continue;
      }
      const order = typeof a === "number" && typeof b === "number" ? a - b : textSort.compare(String(a), String(b));
      if (order) return sort.direction === 1 ? order : -order;
    }
    return left.sourceIndex - right.sourceIndex;
  });
}

function sortValue(value: unknown, block: number): number | string {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && timestampBlocks.has(block)) {
    const time = Date.parse(value);
    if (Number.isFinite(time)) return time;
  }
  return scalar(value);
}

function alignmentStyle(value: string | null | undefined): string {
  const alignment = value?.toLowerCase();
  return alignment === "left" || alignment === "center" || alignment === "right" ? `text-align:${alignment};` : "";
}

function cssPixels(value: number | undefined): string {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? `${value}px` : "";
}

function colorStyle(name: string, value: string | undefined): string {
  return value && CSS.supports("color", value) ? `${name}:${value};` : "";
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
