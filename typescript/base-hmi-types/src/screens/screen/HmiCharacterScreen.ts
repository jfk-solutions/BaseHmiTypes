import { HmiScreen } from "./HmiScreen.js";
import { HmiMultilingualText } from "../../common/HmiMultilingualText.js";
import { HmiEventBinding } from "../../scripts/HmiEventBinding.js";
import type { HmiProperty } from "../base/HmiProperty.js";

/** Character-oriented screen with ordered entries and optional physical grid dimensions. */
export class HmiCharacterScreen extends HmiScreen {
  columns?: number;
  rows?: number;
  readonly entries: HmiCharacterScreenEntry[] = [];
  /** Imported field actions; hosts own field observation and dispatch. */
  readonly fieldEvents: HmiEventBinding[] = [];
}
export class HmiCharacterScreenEntry {
  id = "";
  /** One slot per object replacement character, in display order. */
  readonly fields: HmiCharacterField[] = [];
  /** Significant spaces, LF line breaks, and U+FFFC for unresolved fields. */
  text = new HmiMultilingualText();
}

export interface HmiCharacterField {
  width: number;
  inputEnabled?: boolean;
  /** A multi-line selection field reads choices from an array and commits to value. */
  selection?: HmiProperty<unknown>;
  cursor?: HmiProperty<unknown>;
  visibleRows?: number;
  format?: "decimal" | "binary" | "text" | "symbolic" | "date" | "time";
  labels?: ReadonlyMap<number, HmiMultilingualText>;
  value?: HmiProperty<unknown>;
}
