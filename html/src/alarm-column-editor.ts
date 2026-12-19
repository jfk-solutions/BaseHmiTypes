import type { HmiAlarmDisplayData } from "../../typescript/base-hmi-types/dist/screens/controls/HmiAlarmDisplayData.js";

const captions = {
  en: ["Configure columns", "Move up", "Move down", "Reset", "Cancel", "Apply"],
  de: ["Spalten konfigurieren", "Nach oben", "Nach unten", "Zurücksetzen", "Abbrechen", "Anwenden"],
  zh: ["配置列", "上移", "下移", "重置", "取消", "应用"],
};

export function editAlarmColumns(owner: HTMLElement, options: NonNullable<HmiAlarmDisplayData["columnOptions"]>): HTMLDialogElement {
  const primary = options.language & 1023;
  const labels = primary === 7 ? captions.de : primary === 4 ? captions.zh : captions.en;
  const dialog = document.createElement("dialog");
  dialog.className = "hmi-filter-editor hmi-column-editor";
  dialog.setAttribute("aria-label", labels[0]);
  const title = document.createElement("strong");
  title.textContent = labels[0];
  const list = document.createElement("div");
  const footer = document.createElement("footer");
  dialog.append(title, list, footer);
  const button = (text: string, click: () => void) => {
    const element = document.createElement("button");
    element.type = "button";
    element.textContent = text;
    element.onclick = click;
    return element;
  };
  let selected = [...(options.selected ?? options.defaults)];
  const apply = button(labels[5], () => {
    dialog.close();
    const reset = selected.length === options.defaults.length && selected.every((id, i) => id === options.defaults[i]);
    if (owner.isConnected && selected.length)
      owner.dispatchEvent(new CustomEvent("hmi-alarm-action", {
        bubbles: true, composed: true,
        detail: { action: "configure-columns", source: options.source, columns: reset ? null : selected }
      }));
  });
  const render = () => {
    list.replaceChildren();
    apply.disabled = !selected.length;
    const ids = [...selected, ...options.headings.map((_, i) => i).filter(i => !selected.includes(i))];
    for (const id of ids) {
      const row = document.createElement("div");
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.checked = selected.includes(id);
      input.dataset.column = String(id);
      const focus = () => list.querySelector<HTMLInputElement>('input[data-column="' + id + '"]')?.focus();
      input.onchange = () => {
        if (input.checked) selected.push(id);
        else selected.splice(selected.indexOf(id), 1);
        render();
        focus();
      };
      label.append(input, options.headings[id]);
      row.append(label);
      if (input.checked) {
        const index = selected.indexOf(id);
        for (const delta of [-1, 1]) {
          const move = button(delta < 0 ? "↑" : "↓", () => {
            selected.splice(index, 1);
            selected.splice(index + delta, 0, id);
            render();
            focus();
          });
          move.disabled = index + delta < 0 || index + delta >= selected.length;
          move.setAttribute("aria-label", (delta < 0 ? labels[1] : labels[2]) + " " + options.headings[id]);
          row.append(move);
        }
      }
      list.append(row);
    }
  };
  footer.append(button(labels[3], () => { selected = [...options.defaults]; render(); }),
    button(labels[4], () => dialog.close()), apply);
  render();
  dialog.addEventListener("close", () => dialog.remove(), { once: true });
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}
