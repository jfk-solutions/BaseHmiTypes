import type { HmiAlarmOperatorFilter } from "../../typescript/base-hmi-types/dist/screens/controls/HmiAlarmDisplayData.js";

const captions = {
  en: ["Filter alarms", "Message contains", "Class name or number", "Active only", "Unacknowledged only", "Reset", "Cancel", "Apply"],
  de: ["Meldungen filtern", "Meldetext enthält", "Klassenname oder Nummer", "Nur aktive", "Nur unquittierte", "Zurücksetzen", "Abbrechen", "Anwenden"],
  zh: ["筛选报警", "消息包含", "类别名称或编号", "仅活动", "仅未确认", "重置", "取消", "应用"],
};

/** Mount outside the cyclically synchronized screen so live updates preserve the draft and caret. */
export function editAlarmFilter(owner: HTMLElement, current: HmiAlarmOperatorFilter | undefined, language: number): HTMLDialogElement {
  const primary = language & 1023;
  const labels = primary === 7 ? captions.de : primary === 4 ? captions.zh : captions.en;
  const dialog = document.createElement("dialog");
  dialog.className = "hmi-filter-editor";
  dialog.setAttribute("aria-label", labels[0]);
  const heading = document.createElement("strong");
  heading.textContent = labels[0];
  dialog.append(heading);
  const field = (name: string, title: string, value: string | boolean, limit = 0) => {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.name = name;
    if (typeof value === "boolean") {
      input.type = "checkbox";
      input.checked = value;
      label.append(input, title);
    } else {
      input.type = "text";
      input.maxLength = limit;
      input.value = value;
      label.append(title, input);
    }
    dialog.append(label);
    return input;
  };
  const message = field("text", labels[1], current?.text ?? "", 256);
  const alarmClass = field("alarmClass", labels[2], current?.alarmClass ?? "", 128);
  const active = field("activeOnly", labels[3], current?.activeOnly ?? false);
  const pending = field("unacknowledgedOnly", labels[4], current?.unacknowledgedOnly ?? false);
  const actions = document.createElement("footer");
  dialog.append(actions);
  const button = (caption: string, click: () => void) => {
    const element = document.createElement("button");
    element.type = "button";
    element.textContent = caption;
    element.onclick = click;
    actions.append(element);
  };
  const apply = () => {
    const filter: HmiAlarmOperatorFilter = {
      text: message.value, alarmClass: alarmClass.value, activeOnly: active.checked, unacknowledgedOnly: pending.checked,
    };
    dialog.close();
    if (owner.isConnected)
      owner.dispatchEvent(new CustomEvent("hmi-alarm-action", { bubbles: true, composed: true, detail: { action: "edit-filter", filter } }));
  };
  button(labels[5], () => {
    message.value = alarmClass.value = "";
    active.checked = pending.checked = false;
    message.focus();
  });
  button(labels[6], () => dialog.close());
  button(labels[7], apply);
  dialog.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.isComposing && event.target instanceof HTMLInputElement) {
      event.preventDefault();
      apply();
    }
  });
  dialog.addEventListener("close", () => dialog.remove(), { once: true });
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}
