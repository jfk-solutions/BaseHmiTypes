import { downloadTrendCsv, formatTableCsv } from "./trend-csv.js";
import { alarmHeading, editAlarmSort, sortColumns } from "./alarm-sort-editor.js";
import { editAlarmColumns } from "./alarm-column-editor.js";
import { editAlarmFilter } from "./alarm-filter-editor.js";
import type { HmiAlarmDisplayData } from "../../typescript/base-hmi-types/dist/screens/controls/HmiAlarmDisplayData.js";

const alarmSources = new Map([
  ["ShowActiveAlarms", "ActiveAlarms"],
  ["ShowRecentAlarms", "LoggedAlarmsUpdated"],
  ["ShowArchivedAlarms", "LoggedAlarms"],
  ["ShowAlarmStatistics", "AlarmStatistics"]
]);

const pageCommands = new Set(["FirstPage", "PreviousPage", "NextPage", "LastPage"]);

/** Presentation only: the host owns filtering, acquisition, alarm state and acknowledgement. */
export class HmiAlarmControlElement extends HTMLElement {
  private filterDialog?: HTMLDialogElement;
  private updateOutput?: () => void;
  private snapshot?: HmiAlarmDisplayData;
  private followedAlarmKey?: string;
  private unloadedRow?: HTMLTableRowElement;
  private layoutResizeObserver?: ResizeObserver;
  constructor() {
    super();
    this.addEventListener("pointerdown", event => {
      if (event.button !== 0 || !event.isPrimary) return;
      const handle = getColumnResizeHandle(event);
      const column = handle && getColumnResize(handle);
      if (!handle || !column) return;
      event.preventDefault();
      handle.focus();
      handle.setPointerCapture(event.pointerId);
      const move = (moveEvent: PointerEvent) => {
        if (moveEvent.pointerId === event.pointerId)
          column.resize(column.width + (moveEvent.clientX - event.clientX) * column.scale);
      };
      handle.addEventListener("pointermove", move);
      handle.addEventListener("lostpointercapture", () => handle.removeEventListener("pointermove", move), { once: true });
    });
    this.addEventListener("keydown", event => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const handle = getColumnResizeHandle(event);
      const column = handle && getColumnResize(handle);
      if (!column) return;
      event.preventDefault();
      column.resize(column.width + (event.key === "ArrowRight" ? 8 : -8) * Math.sign(column.scale));
    });
    this.addEventListener("click", event => {
      if (!(event.target instanceof Element)) return;
      const command = event.target.closest<HTMLButtonElement>("button[data-button-type]:enabled")?.dataset.buttonType;
      if (command && this.snapshot && this.runListCommand(command)) return;
      const action = event.target.closest<HTMLButtonElement>("[data-alarm-action]");
      if (action && !action.disabled) {
        if (action.dataset.alarmAction === "configure-sort") {
          const table = this.querySelector<HTMLTableElement>("table.hmi-alarm-table");
          const template = this.querySelector<HTMLTemplateElement>("template[data-hmi-alarm-row]");
          if (table && template && !this.filterDialog?.open)
            this.filterDialog = editAlarmSort(this, sortColumns(table, template), this.snapshot?.operatorSort, Number(action.dataset.language));
          return;
        }
        if (action.dataset.alarmAction === "edit-filter") {
          if (!this.filterDialog?.open)
            this.filterDialog = editAlarmFilter(this, this.snapshot?.operatorFilter, Number(action.dataset.language));
          return;
        }
        if (action.dataset.alarmAction === "auto-scroll") {
          this.toggleAutoScroll();
          return;
        }
        this.dispatchEvent(new CustomEvent("hmi-alarm-action", {bubbles:true,composed:true,detail:{action:action.dataset.alarmAction,keys:[...(this.snapshot?.selectedKeys ?? [])]}}));
        return;
      }
      if (this.dataset.autoScroll === "true") return;
      const row = event.target.closest<HTMLElement>("[data-alarm-key]");
      if (row?.dataset.alarmKey && this.snapshot) {
        this.snapshot.selectedKeys = [row.dataset.alarmKey]; this.refresh();
        this.dispatchEvent(new CustomEvent("hmi-alarm-select", {bubbles:true,composed:true,detail:{keys:[row.dataset.alarmKey]}}));
      }
    });
  }
  get alarmData(): HmiAlarmDisplayData | undefined { return this.snapshot && structuredClone(this.snapshot); }
  set alarmData(data: HmiAlarmDisplayData | undefined) {
    const previous = this.snapshot;
    this.snapshot = data && structuredClone(data);
    const follow = this.dataset.autoScroll === "true" && previous && this.snapshot
      ? findNewActiveAlarm(previous, this.snapshot)
      : undefined;
    if (this.dataset.autoScroll === "true" && this.snapshot) {
      this.followedAlarmKey = follow ?? this.followedAlarmKey;
      const key = this.followedAlarmKey;
      if (key !== undefined && this.snapshot.rows.some(row => row.key === key)) this.snapshot.selectedKeys = [key];
      else this.followedAlarmKey = undefined;
    } else {
      this.followedAlarmKey = undefined;
    }
    this.refresh();
    if (follow !== undefined) this.revealAlarm(follow);
    this.updateOutput?.();
    const request = this.snapshot?.toolbarRequest;
    if (!request || request.activation === previous?.toolbarRequest?.activation || !this.isConnected || this.filterDialog?.open) return;
    const { command, language } = request;
    if (command === "ConfigureColumns") this.runListCommand(command);
    if (command === "EditFilter") this.filterDialog = editAlarmFilter(this, this.snapshot?.operatorFilter, language);
    if (command === "ConfigureSort") {
      const table = this.querySelector<HTMLTableElement>("table.hmi-alarm-table");
      const template = this.querySelector<HTMLTemplateElement>("template[data-hmi-alarm-row]");
      if (table && template) this.filterDialog = editAlarmSort(this, sortColumns(table, template), this.snapshot?.operatorSort, language);
    }
    if (command === "ExportCsv" || command === "Print") this.confirmOutput(command, language);
  }

  // Script requests can arrive after the originating gesture or during a cyclic update.
  // Keep the actual download/print behind a fresh operator gesture.
  private confirmOutput(command: "ExportCsv" | "Print", language: number): void {
    const labels = (language & 1023) === 7 ? ["Meldungen", "CSV exportieren", "Drucken", "Abbrechen", "Keine Meldungen"]
      : (language & 1023) === 4 ? ["报警", "导出 CSV", "打印", "取消", "没有报警"]
      : ["Alarms", "Export CSV", "Print", "Cancel", "No alarms"];
    const dialog = document.createElement("dialog");
    this.filterDialog = dialog;
    dialog.className = "hmi-filter-editor";
    const title = document.createElement("strong");
    title.textContent = labels[0];
    const footer = document.createElement("footer");
    const cancel = document.createElement("button");
    cancel.textContent = labels[3];
    cancel.onclick = () => dialog.close();
    const confirm = document.createElement("button");
    confirm.textContent = command === "Print" ? labels[2] : labels[1];
    dialog.setAttribute("aria-label", confirm.textContent);
    confirm.onclick = () => {
      dialog.close();
      if (this.isConnected && this.snapshot) this.runListCommand(command);
    };
    footer.append(cancel, confirm);
    dialog.append(title, footer);
    const update = () => {
      const count = this.snapshot?.rows.length ?? 0;
      title.textContent = count ? labels[0] + " (" + count + ")" : labels[4];
      confirm.disabled = !count;
    };
    this.updateOutput = update;
    update();
    dialog.addEventListener("close", () => {
      if (this.updateOutput === update) this.updateOutput = undefined;
      dialog.remove();
    }, { once: true });
    document.body.append(dialog);
    dialog.showModal();
  }

  private toggleAutoScroll(): void {
    const enabled = this.dataset.autoScroll !== "true";
    this.dataset.autoScroll = String(enabled);
    this.followedAlarmKey = undefined;
    for (const button of this.querySelectorAll('button[data-alarm-action="auto-scroll"]'))
      button.setAttribute("aria-pressed", String(enabled));
    for (const indicator of this.querySelectorAll<HTMLElement>("[data-alarm-sort-label]")) {
      const priority = indicator.querySelector<HTMLElement>("[data-alarm-sort-priority]");
      if (!priority) continue;
      priority.hidden = enabled;
      indicator.hidden = enabled && indicator.dataset.alarmSortHasIcon !== "true";
      const label = indicator.dataset.alarmSortLabel;
      if (label !== undefined)
        indicator.setAttribute("aria-label", enabled ? label : `${label}, priority ${priority.textContent}`);
    }
  }

  private runListCommand(command: string): boolean {
    const data = this.snapshot!;
    if (command === "ConfigureColumns" && data.columnOptions) {
      if (!this.filterDialog?.open) this.filterDialog = editAlarmColumns(this, data.columnOptions);
      return true;
    }
    if (pageCommands.has(command)) {
      this.dispatchEvent(new CustomEvent("hmi-alarm-action", {
        bubbles: true, composed: true, detail: { action: "change-page", command }
      }));
      return true;
    }
    const source = alarmSources.get(command);
    if (source) {
      this.dispatchEvent(new CustomEvent("hmi-alarm-action", {
        bubbles: true, composed: true, detail: { action: "change-source", source }
      }));
      return true;
    }
    if (command === "Print" || command === "ExportCsv") {
      const table = this.querySelector<HTMLTableElement>("table.hmi-alarm-table");
      if (!table || !data.rows.length) return true;
      const records = [...table.querySelectorAll<HTMLTableRowElement>("tbody tr[data-alarm-key]")];
      if (!records.length) return true;
      const rows = records.map(row => [...row.cells].map(cell => cell.textContent ?? ""));
      const headings = [...records[0].cells].map((cell, index) => {
        const heading = table.tHead?.rows[0]?.cells[index];
        return heading ? alarmHeading(heading) : cell.dataset.columnSourceType || cell.dataset.columnType || "";
      });
      if (command === "ExportCsv")
        downloadTrendCsv(this, "hmi-alarm-export", "alarms", formatTableCsv(headings, rows));
      else
        this.dispatchEvent(new CustomEvent("hmi-alarm-print", {
          bubbles: true, composed: true, detail: { headings, rows }
        }));
      return true;
    }
    if (command === "AcknowledgeVisible") {
      const keys = data.rows.filter(row => row.canAcknowledge).map(row => row.key);
      if (keys.length && this.dataset.readOnlyMode !== "true")
        this.dispatchEvent(new CustomEvent("hmi-alarm-action", {
          bubbles: true, composed: true, detail: { action: "acknowledge-visible", keys }
        }));
      return true;
    }
    const last = data.rows.length - 1;
    const index = data.rows.findIndex(row => data.selectedKeys?.includes(row.key));
    let next: number;
    switch (command) {
      case "FirstAlarm": next = 0; break;
      case "PreviousAlarm": next = index < 0 ? last : Math.max(0, index - 1); break;
      case "NextAlarm": next = Math.min(last, index + 1); break;
      case "LastAlarm": next = last; break;
      default: return false;
    }
    const row = data.rows[next];
    if (!row) return true;
    if (this.dataset.autoScroll === "true") this.toggleAutoScroll();
    data.selectedKeys = [row.key];
    this.refresh();
    this.revealAlarm(row.key);
    this.dispatchEvent(new CustomEvent("hmi-alarm-select", {
      bubbles: true, composed: true, detail: { keys: [row.key] }
    }));
    return true;
  }

  private revealAlarm(key: string): void {
    const row = Array.from(this.querySelectorAll<HTMLTableRowElement>("tbody tr[data-alarm-key]"))
      .find(row => row.dataset.alarmKey === key);
    const view = this.getBoundingClientRect();
    if (!row || view.height <= 0) return;
    const scale = this.offsetHeight / view.height;
    const rowBounds = row.getBoundingClientRect();
    const toolbar = this.querySelector<HTMLElement>("[data-alarm-auto-scroll-toolbar]");
    const toolbarHeight = toolbar?.offsetHeight ?? 0;
    const top = (rowBounds.top - view.top) * scale - this.clientTop -
      (toolbar?.dataset.alarmAutoScrollToolbar === "top" ? toolbarHeight : 0);
    const bottom = (rowBounds.bottom - view.top) * scale - this.clientTop +
      (toolbar?.dataset.alarmAutoScrollToolbar === "bottom" ? toolbarHeight : 0);
    if (top < 0) this.scrollTop += top;
    else if (bottom > this.clientHeight) this.scrollTop += bottom - this.clientHeight;
  }
  setAlarmData(data: HmiAlarmDisplayData): void { this.alarmData = data; }
  connectedCallback(): void {
    queueMicrotask(() => {
      if (!this.isConnected) return;
      this.refresh();
      if (this.dataset.autoCompleteRows === "true" || this.dataset.autoCompleteColumns === "true") {
        this.layoutResizeObserver ??= new ResizeObserver(() => this.refresh());
        this.layoutResizeObserver.observe(this);
      }
      for (const handle of this.querySelectorAll<HTMLElement>("[data-alarm-column-resize]"))
        handle.setAttribute("aria-valuenow", String(handle.closest("th")?.offsetWidth ?? 0));
    });
  }
  disconnectedCallback(): void { this.layoutResizeObserver?.disconnect(); this.filterDialog?.close(); }
  /** Reapply the process image after a host updates static layout or binding properties. */
  refresh(): void {
    const table = this.querySelector<HTMLTableElement>("table.hmi-alarm-table");
    const template = this.querySelector<HTMLTemplateElement>("template[data-hmi-alarm-row]");
    const body = table?.tBodies[0]; if (!table || !body || !template) return;
    const height = Number(table.dataset.viewRowHeight);
    const completeRows = this.dataset.autoCompleteRows;
    if (completeRows !== undefined) this.unloadedRow ??= body.rows[0];
    if (!this.snapshot && !(height > 0) && completeRows === undefined) {
      updateAlarmColumnFill(table);
      return;
    }
    const nodes: Node[] = (this.snapshot?.rows ?? []).map((alarm, index) => {
      const fragment = template.content.cloneNode(true) as DocumentFragment;
      const row = fragment.querySelector<HTMLTableRowElement>("tr")!;
      row.dataset.alarmKey = alarm.key; row.dataset.alarmActive = String(alarm.active); row.dataset.alarmAcknowledged = String(alarm.acknowledged);
      const selected = this.snapshot!.selectedKeys?.includes(alarm.key) ?? false;
      row.setAttribute("aria-selected", String(selected));
      if (Number.isFinite(height) && height > 0) row.style.height = `${height}px`;
      if (selected) {
        row.style.backgroundColor = table!.dataset.viewSelectionBackgroundColor ?? this.dataset.selectionBackgroundColor ?? "Highlight";
        row.style.color = table!.dataset.viewSelectionForegroundColor ?? this.dataset.selectionForegroundColor ?? "HighlightText";
      }
      for (const cell of row.cells) {
        if (selected) { cell.style.backgroundColor=row.style.backgroundColor;cell.style.color=row.style.color; }
        cell.textContent = cell.hasAttribute("data-alarm-row-label") ? String(index + 1)
          : alarm.cells[cell.dataset.columnType ?? ""] ?? alarm.cells[cell.dataset.columnSourceType ?? ""] ?? (cell.dataset.columnType === "Message" ? alarm.text : "");
      }
      return fragment;
    });
    if (!this.snapshot && completeRows !== undefined && this.unloadedRow) nodes.push(this.unloadedRow);
    // Blank presentation rows preserve the configured grid without inventing alarm records.
    if (completeRows === undefined && Number.isFinite(height) && height > 0) {
      const count = Math.min(1000, Math.ceil(this.availableRowHeight(table) / height));
      for (let index = nodes.length; index < count; index++) nodes.push(emptyAlarmRow(template, height));
    }
    body.replaceChildren(...nodes);
    if (completeRows === "true")
      this.completeEmptyRows(table, body, template, height);
    updateAlarmColumnFill(table);
    for (const button of this.querySelectorAll<HTMLButtonElement>(".hmi-alarm-toolbar button[data-button-type]")) {
      const available = button.dataset.enabled !== "false" && button.dataset.active !== "false";
      const source = alarmSources.get(button.dataset.buttonType ?? "");
      if (button.dataset.controlHelp === "true" || button.dataset.alarmBackup !== undefined || button.dataset.alarmCustomId !== undefined) {
        button.disabled = !available || !this.snapshot;
      } else if (pageCommands.has(button.dataset.buttonType!)) {
        const page = this.snapshot?.page;
        const forward = button.dataset.buttonType === "NextPage" || button.dataset.buttonType === "LastPage";
        button.disabled = !available || !page || (forward ? page.index + 1 >= page.count : page.index <= 0);
      } else if (source) {
        button.disabled = !available || !this.snapshot;
        button.setAttribute("aria-pressed", String(source === (this.dataset.alarmSourceType ?? "ActiveAlarms")));
      } else if (button.dataset.buttonType === "ConfigureColumns") {
        button.disabled = !available || !this.snapshot?.columnOptions?.headings.length;
        button.setAttribute("aria-haspopup", "dialog");
        button.setAttribute("aria-pressed", String(!!this.snapshot?.columnOptions?.selected));
      } else if (button.dataset.buttonType === "ConfigureSort") {
        button.disabled = !available || !this.snapshot || !sortColumns(table, template).size;
        button.setAttribute("aria-pressed", String(!!this.snapshot?.operatorSort?.length));
      } else if (button.dataset.buttonType === "EditFilter") {
        button.disabled = !available || !this.snapshot;
        button.setAttribute("aria-pressed", String(!!this.snapshot?.operatorFilter));
      } else if (button.dataset.buttonType === "LoopInAlarm") {
        const key = this.snapshot?.selectedKeys?.at(-1);
        button.disabled = !available || !this.snapshot?.rows.some(row => row.key === key && row.canLoopIn);
      } else if (button.dataset.buttonType === "AcknowledgeVisible")
        button.disabled = !available || this.dataset.readOnlyMode === "true" || !this.snapshot?.rows.some(row => row.canAcknowledge);
      else if (["Print", "ExportCsv", "FirstAlarm", "PreviousAlarm", "NextAlarm", "LastAlarm"].includes(button.dataset.buttonType!))
        button.disabled = !available || !this.snapshot?.rows.length;
    }
    for (const button of this.querySelectorAll<HTMLButtonElement>('button[data-alarm-action="acknowledge"]'))
      button.disabled = button.dataset.enabled === "false" || button.dataset.active === "false" || this.dataset.readOnlyMode === "true" || !(this.snapshot?.rows ?? []).some(row => this.snapshot!.selectedKeys?.includes(row.key) && row.canAcknowledge);
  }

  private availableRowHeight(table: HTMLTableElement): number {
    let remaining = this.clientHeight - (table.tHead?.offsetHeight ?? 0);
    for (const child of this.children)
      if (child instanceof HTMLElement && !child.contains(table)) remaining -= child.offsetHeight;
    return Math.max(0, remaining);
  }

  private completeEmptyRows(table: HTMLTableElement, body: HTMLTableSectionElement, template: HTMLTemplateElement, height: number): void {
    const remaining = this.availableRowHeight(table) - body.offsetHeight;
    if (remaining <= 0) return;
    const blank = emptyAlarmRow(template, height);
    if (blank.cells.length === 0) return;
    for (const cell of blank.cells) cell.textContent = "\u00a0";
    body.append(blank);
    const rowHeight = blank.offsetHeight;
    if (rowHeight <= 0) { blank.remove(); return; }
    const count = Math.min(1000, Math.ceil(remaining / rowHeight));
    const otherRows = document.createDocumentFragment();
    for (let index = 1; index < count; index++) otherRows.append(blank.cloneNode(true));
    body.append(otherRows);
  }
}

function findNewActiveAlarm(previous: HmiAlarmDisplayData, current: HmiAlarmDisplayData): string | undefined {
  const active = new Set(previous.rows.filter(row => row.active).map(row => row.key));
  for (let index = current.rows.length - 1; index >= 0; index--) {
    const row = current.rows[index];
    if (row.active && !active.has(row.key)) return row.key;
  }
  return undefined;
}

function emptyAlarmRow(template: HTMLTemplateElement, height: number): HTMLTableRowElement {
  const row = template.content.querySelector<HTMLTableRowElement>("tr")!.cloneNode(true) as HTMLTableRowElement;
  row.setAttribute("aria-hidden", "true");
  row.dataset.alarmPlaceholder = "true";
  if (Number.isFinite(height) && height > 0) row.style.height = `${height}px`;
  return row;
}

function getColumnResizeHandle(event: Event): HTMLElement | null {
  return event.target instanceof Element ? event.target.closest<HTMLElement>("[data-alarm-column-resize]") : null;
}

function updateAlarmColumnFill(table: HTMLTableElement): void {
  const control = table.closest<HTMLElement>("hmi-alarm-control");
  if (control?.dataset.autoCompleteColumns !== "true") return;
  const group = table.querySelector(":scope > colgroup");
  if (!group) return;
  const columns = [...group.querySelectorAll<HTMLTableColElement>("col:not([data-alarm-empty-column])")];
  const widths = columns.map(column => {
    const width = column.style.width;
    if (width.endsWith("px")) return parseFloat(width);
    if (column.hasAttribute("data-alarm-row-label") && width.endsWith("em"))
      return parseFloat(width) * parseFloat(getComputedStyle(table).fontSize);
    return NaN;
  });
  const available = table.closest<HTMLElement>(".hmi-alarm-content")?.clientWidth ?? control.clientWidth;
  const configured = widths.reduce((total, width) => total + width, 0);
  const fill = widths.length > 0 && widths.every(width => width > 0) && configured < available;
  table.style.width = "100%";
  const existing = group.querySelector("col[data-alarm-empty-column]");
  if (fill && !existing) {
    const column = document.createElement("col");
    column.dataset.alarmEmptyColumn = "";
    group.append(column);
  } else if (!fill) {
    existing?.remove();
  }
  for (const row of table.rows) {
    const last = row.cells[row.cells.length - 1];
    if (last?.hasAttribute("data-alarm-empty-column")) {
      if (!fill) last.remove();
    } else if (fill && last) {
      const cell = document.createElement(last.localName === "th" ? "th" : "td");
      cell.dataset.alarmEmptyColumn = "";
      cell.setAttribute("aria-hidden", "true");
      cell.style.borderBottom = last.style.borderBottom;
      cell.style.borderRight = last.style.borderRight;
      row.append(cell);
    }
  }
}

function getColumnResize(handle: HTMLElement) {
  const header = handle.closest("th");
  const table = header?.closest("table");
  const headers = table?.tHead?.rows[0]?.querySelectorAll<HTMLTableCellElement>(":scope > th:not([data-alarm-empty-column])");
  const columns = table?.querySelectorAll<HTMLTableColElement>(":scope > colgroup > col:not([data-alarm-empty-column])");
  if (!header || !table || !headers || !columns || columns.length !== headers.length) return undefined;
  const index = header.cellIndex;
  const widths = Array.from(headers, cell => cell.offsetWidth);
  const width = widths[index];
  if (width === undefined || width === 0) return undefined;
  const visualWidth = header.getBoundingClientRect().width;
  if (visualWidth <= 0) return undefined;
  const scale = width / visualWidth * (getComputedStyle(header).direction === "rtl" ? -1 : 1);
  const tableWidth = table.offsetWidth;
  const minimum = Number(header.dataset.minimumWidth);
  const maximum = Number(header.dataset.maximumWidth);
  const minWidth = Number.isFinite(minimum) && minimum > 0 ? minimum : 16;
  const maxWidth = Number.isFinite(maximum) && maximum >= minWidth ? maximum : Infinity;
  return {
    width, scale,
    resize(requested: number) {
      const nextWidth = Math.round(Math.max(minWidth, Math.min(maxWidth, requested)));
      for (const [columnIndex, column] of columns.entries())
        column.style.width = `${columnIndex === index ? nextWidth : widths[columnIndex]}px`;
      table.style.width = `${tableWidth + nextWidth - width}px`;
      updateAlarmColumnFill(table);
      handle.setAttribute("aria-valuenow", String(nextWidth));
    },
  };
}

/** Configured alarm banner, defaulting to one visible message. */
export class HmiAlarmLineControlElement extends HTMLElement {
  private snapshot?: HmiAlarmDisplayData;
  get alarmData(): HmiAlarmDisplayData | undefined { return this.snapshot && structuredClone(this.snapshot); }
  set alarmData(data: HmiAlarmDisplayData | undefined) { this.snapshot = data && structuredClone(data); this.refresh(); }
  setAlarmData(data: HmiAlarmDisplayData): void { this.alarmData = data; }
  connectedCallback(): void { this.refresh(); }
  refresh(): void {
    if (!this.snapshot) return;
    const count = Number(this.dataset.numberOfRows) || 1;
    const columns: string[] = JSON.parse(this.dataset.alarmLineColumns ?? "[]");
    const rows = this.snapshot.rows.slice(0, Math.max(1,count)).map(alarm => {
      const line = document.createElement("div"); line.dataset.alarmKey = alarm.key;
      line.textContent = columns.length ? columns.map(column => alarm.cells[column] ?? "").join(" ") : [
        this.dataset.showAlarmTime === "true" ? alarm.cells.AlarmTime : undefined,
        this.dataset.showAlarmState === "true" ? alarm.cells.AlarmState : undefined,
        this.dataset.showTriggerLabel === "true" ? alarm.cells.TriggerLabel : undefined,
        this.dataset.showTriggerValue === "true" ? alarm.cells.TriggerValue : undefined,
        alarm.text].filter(part => part !== undefined && part !== "").join(" ");
      return line;
    });
    this.style.flexDirection = "column"; this.style.alignItems = "stretch";
    this.replaceChildren(...rows);
  }
}
if (!customElements.get("hmi-alarm-control")) customElements.define("hmi-alarm-control", HmiAlarmControlElement);
if (!customElements.get("hmi-alarm-line-control")) customElements.define("hmi-alarm-line-control", HmiAlarmLineControlElement);
