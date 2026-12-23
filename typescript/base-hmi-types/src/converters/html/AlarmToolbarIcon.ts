import { HmiAlarmToolbarButtonType as Command, type HmiAlarmToolbarButton } from "../../screens/controls.js";

// Native alarm controls persist command identifiers, not their built-in artwork.
const commands: Partial<Record<Command, [english: string, german: string, path: string]>> = {
  [Command.LoopInAlarm]: ["Go to alarm source", "Zur Meldequelle springen", "M11 5H4V20H19V13M10 14L21 3M13 3H21V11"],
  [Command.ConfigureColumns]: ["Configure columns", "Spalten einrichten", "M3 4H21V20H3ZM3 9H21M9 9V20M15 9V20"],
  [Command.ShowActiveAlarms]: ["Active alarms", "Aktive Meldungen", "M3 4V12M3 16V16.5M8 5H21M8 11H21M8 17H21"],
  [Command.ShowRecentAlarms]: ["Recent alarms", "Kurzzeitarchiv", "M4 5V10H9M4 10A9 9 0 1 1 4 16M12 7V12L16 14"],
  [Command.ShowArchivedAlarms]: ["Long-term archive", "Langzeitarchiv", "M2 3H22V8H2ZM4 8V21H20V8M9 12H15"],
  [Command.ShowAlarmStatistics]: ["Alarm statistics", "Meldestatistik", "M3 3V21H21M8 16V11M13 16V5M18 16V8"],
  [Command.AcknowledgeSelected]: ["Acknowledge selected alarms", "Ausgewählte Meldungen quittieren", "M3 12L9 18L21 6"],
  [Command.AcknowledgeVisible]: ["Acknowledge visible alarms", "Sichtbare Meldungen quittieren", "M2 12L7 17L17 6M11 15L14 18L22 9"],
  [Command.ToggleAutoScroll]: ["Auto-scroll", "Automatisch scrollen", "M4 4H12M4 9H12M4 14H12M17 4V20M13 16L17 20L21 16"],
  [Command.EditFilter]: ["Edit filter", "Filter bearbeiten", "M2 4H22L14 13V19L10 21V13Z"],
  [Command.Print]: ["Print", "Drucken", "M6 8V3H18V8M6 17H3V8H21V17H18M6 14H18V21H6ZM17 11H18"],
  [Command.FirstPage]: ["First page", "Erste Seite", "M4 4V20M18 5L10 12L18 19"],
  [Command.PreviousPage]: ["Previous page", "Vorherige Seite", "M16 5L8 12L16 19"],
  [Command.NextPage]: ["Next page", "Nächste Seite", "M8 5L16 12L8 19"],
  [Command.LastPage]: ["Last page", "Letzte Seite", "M20 4V20M6 5L14 12L6 19"],
  [Command.FirstAlarm]: ["First alarm", "Erste Meldung", "M4 4H20M6 14L12 8L18 14M12 8V21"],
  [Command.PreviousAlarm]: ["Previous alarm", "Vorherige Meldung", "M5 11L12 4L19 11M12 4V20"],
  [Command.NextAlarm]: ["Next alarm", "Nächste Meldung", "M5 13L12 20L19 13M12 20V4"],
  [Command.LastAlarm]: ["Last alarm", "Letzte Meldung", "M4 20H20M6 10L12 16L18 10M12 16V3"],
  [Command.ConfigureSort]: ["Sort alarms", "Meldungen sortieren", "M3 4H13M3 10H10M3 16H7M17 4V20M13 16L17 20L21 16"],
  [Command.ExportCsv]: ["Export CSV", "CSV exportieren", "M3 15V21H21V15M12 3V16M7 11L12 16L17 11"],
};

export function alarmToolbarIcon(button: HmiAlarmToolbarButton, lcid?: number) {
  if (button.controlId === undefined || button.customActionId !== undefined) return;
  const command = commands[button.type];
  if (!command) return;
  const [english, german, path] = command;
  const label = ((lcid ?? 0) & 0x3ff) === 7 ? german : english;
  const svg = `<svg aria-hidden="true" style="pointer-events:none;vertical-align:middle" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
  return { label, svg };
}
