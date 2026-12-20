import type { HmiMonitorFields } from "./HmiMonitorFields.js";

/** A named, device-wide set of screen assignments. */
export class HmiMonitorLayout {
  name = "";
  monitors: readonly HmiMonitorFields[] = [];
}
