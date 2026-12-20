import { HmiProperty } from "./HmiProperty.js";
import { HmiColor } from "./HmiColor.js";
import { HmiScreenItemBase } from "./HmiScreenItemBase.js";
import { HmiThickness } from "./HmiThickness.js";
import { HmiFillAnimation } from "./HmiFillAnimation.js";
import { HmiColorAnimation } from "./HmiColorAnimation.js";

export abstract class HmiPaintedScreenItemBase extends HmiScreenItemBase {
  /** Eight screen-anchored rows as 16 hex digits, MSB left. Zero bits paint patternColor and one bits use the background or bar value color. */
  bitmapPatternRows?: HmiProperty<string>;
  foregroundColor?: HmiProperty<HmiColor>;
  alternateForegroundColor?: HmiProperty<HmiColor>;
  disabledForegroundColor?: HmiProperty<HmiColor>;
  disabledForegroundShadowColor?: HmiProperty<HmiColor>;
  useDisabledForegroundColor?: HmiProperty<boolean>;
  backgroundColor?: HmiProperty<HmiColor>;
  alternateBackgroundColor?: HmiProperty<HmiColor>;
  /** Foreground color used by a patterned background fill. */
  patternColor?: HmiProperty<HmiColor>;
  borderColor?: HmiProperty<HmiColor>;
  borderBackgroundColor?: HmiProperty<HmiColor>;
  borderUsesBackgroundColor?: HmiProperty<boolean>;
  alternateBorderColor?: HmiProperty<HmiColor>;
  borderWidth?: HmiProperty<number>;
  borderStyle?: HmiProperty<number>;
  focusHighlight?: HmiProperty<boolean>;
  pointerHighlight?: HmiProperty<boolean>;
  backgroundBlink?: HmiProperty<boolean>;
  /** Configured fill percentage, readable even when the fill animation is disabled. */
  fillPercent?: HmiProperty<number>;
  fillAnimation?: HmiFillAnimation;
  colorAnimation?: HmiColorAnimation;
  margin?: HmiThickness;
  padding?: HmiThickness | HmiProperty<number>;
}
