type Range = { start: number; end: number };
type AreaSelection = {
  control: HTMLElement;
  table: HTMLTableElement;
  track: HTMLElement;
  marker: HTMLElement;
  left: number;
  width: number;
  start: number;
  pointer: number;
};

const viewports = new WeakMap<HTMLTableElement, Range>();
const tableSelector = "table[data-gantt-range-start]";
let selection: AreaSelection | undefined;

function originalRange(table: HTMLTableElement): Range {
  return { start: Number(table.dataset.ganttRangeStart), end: Number(table.dataset.ganttRangeEnd) };
}

function utc(value: number): string {
  return new Date(Math.floor(value)).toISOString().replace("T", " ").replace("Z", " UTC");
}

function showRange(table: HTMLTableElement, range: Range) {
  viewports.set(table, range);
  const label = table.querySelector("[data-gantt-range-label]");
  if (label) label.textContent = `${utc(range.start)} – ${utc(range.end)}`;
  const span = range.end - range.start;
  for (const bar of table.querySelectorAll<HTMLElement>("[data-gantt-interval-start]")) {
    const start = Math.max(range.start, Number(bar.dataset.ganttIntervalStart));
    const end = Math.min(range.end, Number(bar.dataset.ganttIntervalEnd));
    bar.hidden = end <= start;
    if (bar.hidden) continue;
    bar.style.left = `${(start - range.start) / span * 100}%`;
    bar.style.width = `${(end - start) / span * 100}%`;
  }
}

function cancelSelection() {
  if (!selection) return;
  const { track, marker, pointer } = selection;
  selection = undefined;
  marker.remove();
  if (track.hasPointerCapture(pointer)) track.releasePointerCapture(pointer);
}

function setAreaMode(control: HTMLElement, enabled: boolean) {
  if (selection?.control === control) cancelSelection();
  control.toggleAttribute("data-gantt-selecting", enabled);
  for (const button of control.querySelectorAll('[data-gantt-zoom-command="area"]'))
    button.setAttribute("aria-pressed", String(enabled));
}

document.addEventListener("click", event => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest<HTMLButtonElement>("button[data-gantt-zoom-command]");
  const control = button?.closest<HTMLElement>("[data-performance-gantt]");
  if (!button || button.disabled || !control) return;
  const command = button.dataset.ganttZoomCommand;
  if (command === "area") {
    setAreaMode(control, !control.hasAttribute("data-gantt-selecting"));
    return;
  }
  setAreaMode(control, false);
  for (const table of control.querySelectorAll<HTMLTableElement>(tableSelector)) {
    const original = originalRange(table);
    if (command === "original") {
      showRange(table, original);
      continue;
    }
    const current = viewports.get(table) ?? original;
    const fullSpan = original.end - original.start;
    const currentSpan = current.end - current.start;
    const span = Math.min(fullSpan, Math.max(Math.min(fullSpan, 1), currentSpan * (command === "in" ? 0.5 : 2)));
    const start = Math.min(original.end - span, Math.max(original.start, current.start + (currentSpan - span) / 2));
    showRange(table, { start, end: start + span });
  }
});

document.addEventListener("pointerdown", event => {
  if (selection || event.button !== 0 || !event.isPrimary || !(event.target instanceof Element)) return;
  const track = event.target.closest<HTMLElement>("[data-gantt-track]");
  const control = track?.closest<HTMLElement>("[data-performance-gantt][data-gantt-selecting]");
  const table = track?.closest<HTMLTableElement>(tableSelector);
  if (!track || !control || !table) return;
  const { left, width } = track.getBoundingClientRect();
  if (width <= 0) return;
  const marker = document.createElement("span");
  marker.className = "gantt-zoom-selection";
  marker.setAttribute("aria-hidden", "true");
  const start = Math.max(0, Math.min(1, (event.clientX - left) / width));
  marker.style.left = `${start * 100}%`;
  track.append(marker);
  selection = { control, table, track, marker, left, width, start, pointer: event.pointerId };
  track.setPointerCapture(event.pointerId);
  event.preventDefault();
});

document.addEventListener("pointermove", event => {
  if (!selection || event.pointerId !== selection.pointer) return;
  const { marker, left, width, start } = selection;
  const end = Math.max(0, Math.min(1, (event.clientX - left) / width));
  marker.style.left = `${Math.min(start, end) * 100}%`;
  marker.style.width = `${Math.abs(end - start) * 100}%`;
});

document.addEventListener("pointerup", event => {
  if (!selection || event.pointerId !== selection.pointer) return;
  const { control, table, left, width, start } = selection;
  const end = Math.max(0, Math.min(1, (event.clientX - left) / width));
  cancelSelection();
  if (Math.abs(end - start) * width < 3) return;
  const current = viewports.get(table) ?? originalRange(table);
  const span = current.end - current.start;
  const from = current.start + Math.min(start, end) * span;
  const to = current.start + Math.max(start, end) * span;
  if (to - from < Math.min(1, span)) return;
  showRange(table, { start: from, end: to });
  setAreaMode(control, false);
});

for (const name of ["pointercancel", "lostpointercapture"] as const)
  document.addEventListener(name, event => {
    if (selection?.pointer === event.pointerId) cancelSelection();
  });

document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  for (const control of document.querySelectorAll<HTMLElement>("[data-gantt-selecting]"))
    setAreaMode(control, false);
});
