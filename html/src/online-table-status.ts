const cellSelector = "td[data-online-table-cell]";
const tableSelector = "[data-online-table-status-root]";

export function updateOnlineTableStatus(table: HTMLElement): void {
  const active = table.querySelector<HTMLTableCellElement>("[data-online-table-active-cell]");
  const row = active?.parentElement as HTMLTableRowElement | undefined;
  const rowStatus = table.querySelector('[data-online-table-status="SelectedRow"]');
  const columnStatus = table.querySelector('[data-online-table-status="SelectedColumn"]');
  if (rowStatus) rowStatus.textContent = row ? `Row ${row.sectionRowIndex + 1}` : "Row —";
  if (columnStatus) columnStatus.textContent = active ? `Column ${active.dataset.onlineTableCell}` : "Column —";
}

document.addEventListener("click", event => {
  const cell = event.target instanceof Element ? event.target.closest<HTMLTableCellElement>(cellSelector) : null;
  cell?.focus({ preventScroll: true });
});

document.addEventListener("focusin", event => {
  const cell = event.target;
  if (!(cell instanceof HTMLTableCellElement) || !cell.matches(cellSelector)) return;
  const table = cell.closest<HTMLElement>(tableSelector);
  if (!table) return;
  const previous = table.querySelector<HTMLTableCellElement>(`${cellSelector}[tabindex="0"]`);
  if (previous && previous !== cell) {
    previous.removeAttribute("data-online-table-active-cell");
    previous.tabIndex = -1;
  }
  cell.tabIndex = 0;
  cell.setAttribute("data-online-table-active-cell", "");
  updateOnlineTableStatus(table);
});

document.addEventListener("keydown", event => {
  const cell = event.target;
  if (!(cell instanceof HTMLTableCellElement) || !cell.matches(cellSelector)) return;
  let next: Element | null | undefined;
  switch (event.key) {
    case "ArrowLeft": next = cell.previousElementSibling; break;
    case "ArrowRight": next = cell.nextElementSibling; break;
    case "ArrowUp":
      next = cell.parentElement?.previousElementSibling?.querySelector(`[data-online-table-cell="${cell.dataset.onlineTableCell}"]`);
      break;
    case "ArrowDown":
      next = cell.parentElement?.nextElementSibling?.querySelector(`[data-online-table-cell="${cell.dataset.onlineTableCell}"]`);
      break;
    default: return;
  }
  if (next instanceof HTMLTableCellElement && next.matches(cellSelector)) {
    event.preventDefault();
    next.focus();
  }
});

class HmiOnlineTableClock extends HTMLElement {
  private timer?: ReturnType<typeof setInterval>;

  connectedCallback(): void {
    const locale = this.ownerDocument.documentElement.lang || undefined;
    const options: Intl.DateTimeFormatOptions = this.getAttribute("part-type") === "date"
      ? { dateStyle: "short" } : { timeStyle: "medium" };
    const formatter = new Intl.DateTimeFormat(locale, options);
    const update = () => {
      const text = formatter.format(new Date());
      if (text !== this.textContent) this.textContent = text;
    };
    update();
    this.timer = setInterval(update, 1000);
  }

  disconnectedCallback(): void {
    clearInterval(this.timer);
  }
}

if (!customElements.get("hmi-online-table-clock"))
  customElements.define("hmi-online-table-clock", HmiOnlineTableClock);
