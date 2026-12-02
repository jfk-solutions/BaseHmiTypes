import { downloadTrendCsv, formatTableCsv, trendCsvFileName } from "./trend-csv.js";

const tableSelector = "[data-online-table-headings]";
const buttonSelector = "button[data-online-table-export]";
const selectionSelector = "[data-online-table-selection] > input";

document.addEventListener("change", event => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || !input.matches(selectionSelector)) return;
  const table = input.closest(tableSelector);
  if (!table) return;
  const hasSelection = table.querySelector(`${selectionSelector}:checked`) !== null;
  for (const button of table.querySelectorAll<HTMLButtonElement>(buttonSelector))
    button.disabled = !hasSelection;
});

document.addEventListener("click", event => {
  const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>(buttonSelector) : null;
  const table = button?.closest<HTMLElement>(tableSelector);
  if (!table || !button || button.disabled || table.querySelector("dialog[open]")) return;
  const headings = JSON.parse(table.dataset.onlineTableHeadings!) as (string | null)[];
  const rows = [...table.querySelectorAll("tbody > tr")].flatMap(row => {
    const selection = row.querySelector<HTMLInputElement>(selectionSelector);
    if (selection && !selection.checked) return [];
    return [[...row.querySelectorAll("td:not([data-online-table-selection])")].map(cell => cell.textContent ?? "")];
  });
  const csv = formatTableCsv(headings.map(heading => heading ?? ""), rows);
  if (!csv) return;

  const savedName = table.dataset.exportFileName || "@OBJECTNAME";
  const now = new Date();
  const digits = (value: number) => String(value).padStart(2, "0");
  const tokens: Record<string, string> = {
    OBJECTNAME: table.dataset.onlineTableName || "table",
    CURRENTDATE: [now.getFullYear(), digits(now.getMonth() + 1), digits(now.getDate())].join("-"),
    CURRENTTIME: [digits(now.getHours()), digits(now.getMinutes()), digits(now.getSeconds())].join("-"),
  };
  const initialName = trendCsvFileName(savedName.replace(/@(OBJECTNAME|CURRENTDATE|CURRENTTIME)/giu,
    (_token, name: string) => tokens[name.toUpperCase()]!));
  const download = (name: string) => downloadTrendCsv(table, "hmi-online-table-export", name, csv);
  if (table.dataset.exportShowDialog === "false") {
    download(initialName);
    return;
  }

  const dialog = table.ownerDocument.createElement("dialog");
  dialog.setAttribute("aria-label", "Export table data");
  dialog.innerHTML = '<form><label>File name <input required></label> <button type="button">Cancel</button> <button type="submit">Download CSV</button></form>';
  const filename = dialog.querySelector("input")!;
  filename.value = initialName;
  filename.readOnly = table.dataset.exportFileNameChangeable === "false";
  dialog.querySelector('button[type="button"]')!.addEventListener("click", () => dialog.close());
  dialog.querySelector("form")!.addEventListener("submit", event => {
    event.preventDefault();
    download(filename.value);
    dialog.close();
  });
  dialog.addEventListener("close", () => {
    dialog.remove();
    button.focus({ preventScroll: true });
  }, { once: true });
  table.append(dialog);
  dialog.showModal();
});
