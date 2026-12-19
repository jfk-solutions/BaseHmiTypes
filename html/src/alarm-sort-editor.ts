import type { HmiAlarmDisplayData } from "../../typescript/base-hmi-types/dist/screens/controls/HmiAlarmDisplayData.js";

const captions = {
  en: ["Sort alarms", "Select columns in order of priority.", "Default", "Ascending", "Descending", "Reset", "Cancel", "Apply"],
  de: ["Meldungen sortieren", "Spalten in der gewünschten Reihenfolge auswählen.", "Standard", "Aufsteigend", "Absteigend", "Zurücksetzen", "Abbrechen", "Anwenden"],
  zh: ["报警排序", "按优先级顺序选择列。", "默认", "升序", "降序", "重置", "取消", "应用"],
};

export function alarmHeading(cell: HTMLElement): string {
  const copy = cell.cloneNode(true) as HTMLElement;
  copy.querySelectorAll(".hmi-alarm-sort-indicator").forEach(node => node.remove());
  return copy.textContent?.trim() || cell.dataset.columnSourceType || cell.dataset.columnType || "";
}

export function sortColumns(table: HTMLTableElement, template: HTMLTemplateElement): Map<string, string> {
  const choices = new Map<string, string>();
  const columns = table.querySelectorAll<HTMLElement>("colgroup col");
  const cells = template.content.querySelectorAll<HTMLElement>("td");
  cells.forEach((cell, index) => {
    const heading = table.tHead?.rows[0]?.cells[index];
    const type = cell.dataset.columnType;
    if (type && type !== "Unknown" && columns[index]?.dataset.allowSort !== "false" && heading?.dataset.allowSort !== "false")
      choices.set(type, alarmHeading(heading ?? cell));
  });
  return choices;
}

export function editAlarmSort(owner: HTMLElement, choices: Map<string, string>,
  current: HmiAlarmDisplayData["operatorSort"], language: number): HTMLDialogElement {
  const primary = language & 1023;
  const labels = primary === 7 ? captions.de : primary === 4 ? captions.zh : captions.en;
  const rules = new Map(current?.filter(rule => choices.has(rule.column)).map(rule => [rule.column, rule.descending]));
  const dialog = document.createElement("dialog");
  dialog.className = "hmi-filter-editor";
  dialog.setAttribute("aria-label", labels[0]);
  const title = document.createElement("strong");
  title.textContent = labels[0];
  dialog.append(title, document.createElement("br"), labels[1]);
  const fields = new Map<string, [HTMLSpanElement, HTMLSelectElement]>();
  const refresh = () => {
    const order = [...rules.keys()];
    for (const [key, [caption, input]] of fields) {
      caption.textContent = (rules.has(key) ? (order.indexOf(key) + 1) + ". " : "") + choices.get(key);
      input.selectedIndex = rules.has(key) ? (rules.get(key) ? 2 : 1) : 0;
    }
  };
  for (const [key, name] of choices) {
    const label = document.createElement("label");
    const caption = document.createElement("span");
    const input = document.createElement("select");
    input.setAttribute("aria-label", name);
    for (const text of labels.slice(2, 5)) input.add(new Option(text));
    input.onchange = () => {
      if (input.selectedIndex) rules.set(key, input.selectedIndex === 2);
      else rules.delete(key);
      refresh();
    };
    fields.set(key, [caption, input]);
    label.append(caption, input);
    dialog.append(label);
  }
  refresh();
  const footer = document.createElement("footer");
  dialog.append(footer);
  const actions = [
    () => { rules.clear(); refresh(); },
    () => dialog.close(),
    () => {
      dialog.close();
      const sort = [...rules].map(([column, descending]) => ({ column, descending }));
      if (owner.isConnected) owner.dispatchEvent(new CustomEvent("hmi-alarm-action", {
        bubbles: true, composed: true, detail: { action: "configure-sort", sort }
      }));
    }
  ];
  actions.forEach((action, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = labels[index + 5];
    button.onclick = action;
    footer.append(button);
  });
  dialog.addEventListener("close", () => dialog.remove(), { once: true });
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}
