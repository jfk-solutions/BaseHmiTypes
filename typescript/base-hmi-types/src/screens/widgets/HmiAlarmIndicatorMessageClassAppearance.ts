import type { HmiAlarmIndicatorState } from "./HmiAlarmIndicatorState.js";
import { HmiColor, HmiProperty } from "../base.js";

export class HmiAlarmIndicatorMessageClassAppearance {
  index = 0;
  label?: string;
  states?: Partial<Record<HmiAlarmIndicatorState, {
    foreground: HmiColor;
    background: HmiColor;
    alternateForeground?: HmiColor;
    alternateBackground?: HmiColor;
  }>>;
  isTextFlashingRequired?: HmiProperty<boolean>;
  isBackgroundFlashingRequired?: HmiProperty<boolean>;
}
