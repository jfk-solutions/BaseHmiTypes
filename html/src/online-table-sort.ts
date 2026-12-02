import { updateOnlineTableStatus } from "./online-table-status.js";

type SortEntry = [column: number, direction: 1 | 2];

function sortOnlineTable(event: MouseEvent): void {
  const heading = event.target instanceof Element
    ? event.target.closest<HTMLTableCellElement>("th[data-online-table-sort]") : null;
  const container = heading?.closest<HTMLElement>("[data-online-table-sort-trigger]");
  const table = heading?.closest("table");
  const body = table?.tBodies[0];
  if (!heading || !container || !table || !body) return;
  const trigger = container.dataset.onlineTableSortTrigger;
  if (event.type === "dblclick" ? trigger !== "2" : trigger !== "1" && !(trigger === "2" && event.detail === 0)) return;

  const column = Number(heading.dataset.onlineTableSort);
  const current = JSON.parse(container.dataset.onlineTableSortOrder ?? "[]") as SortEntry[];
  const previous = current.find(([key]) => key === column)?.[1];
  const order = current.filter(([key]) => key !== column);
  if (previous !== 2 || container.dataset.onlineTableSortSequence === "1")
    order.unshift([column, previous === 1 ? 2 : 1]);
  container.dataset.onlineTableSortOrder = JSON.stringify(order);

  const rows = [...body.rows].map(row => ({
    row,
    index: Number(row.dataset.onlineTableRowOrder),
    ranks: row.dataset.onlineTableRanks!.split(",").map(Number),
  }));
  rows.sort((left, right) => {
    for (const [key, direction] of order) {
      const a = left.ranks[key]!, b = right.ranks[key]!;
      if (a === b) continue;
      if (!a || !b) return b - a;
      return direction === 1 ? a - b : b - a;
    }
    return left.index - right.index;
  });
  for (const [index, { row }] of rows.entries()) {
    const label = row.querySelector("th[scope=row]");
    if (label) label.textContent = String(index + 1);
    row.querySelector("[data-online-table-selection] input")?.setAttribute("aria-label", `Select row ${index + 1}`);
    body.append(row);
  }
  const statusRoot = table.closest<HTMLElement>("[data-online-table-status-root]");
  if (statusRoot) updateOnlineTableStatus(statusRoot);

  for (const cell of table.querySelectorAll<HTMLTableCellElement>("th[data-online-table-sort]")) {
    const key = Number(cell.dataset.onlineTableSort);
    const priority = order.findIndex(entry => entry[0] === key);
    const direction = order[priority]?.[1];
    cell.removeAttribute("aria-sort");
    if (priority === 0) cell.setAttribute("aria-sort", direction === 1 ? "ascending" : "descending");
    cell.querySelectorAll("[data-online-table-sort-icon], [data-online-table-sort-index]").forEach(mark => mark.remove());
    const button = cell.querySelector("button");
    if (!button || direction === undefined) continue;
    if (container.dataset.onlineTableSortIconVisible === "true") {
      const icon = document.createElement("span");
      icon.setAttribute("data-online-table-sort-icon", "");
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = direction === 1 ? "↑" : "↓";
      button.append(icon);
    }
    if (container.dataset.onlineTableSortIndexVisible === "true") {
      const index = document.createElement("span");
      index.setAttribute("data-online-table-sort-index", "");
      index.textContent = String(priority + 1);
      button.append(index);
    }
  }
}

document.addEventListener("click", sortOnlineTable);
document.addEventListener("dblclick", sortOnlineTable);
