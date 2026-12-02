import { HmiScaleWidgetBase } from "./HmiScaleWidgetBase.js";
import { HmiObjectType } from "../base/HmiObjectType.js";
import { HmiFillDirection } from "../base/HmiFillDirection.js";
import { HmiProperty } from "../base/HmiProperty.js";
import { HmiColor } from "../base/HmiColor.js";

export class HmiBar extends HmiScaleWidgetBase {
  /** Gradient blends the value-region color to fillEndColor within each value rectangle. fillGradientStop is a percentage (default 100, clamped to 0..100); center directions start at the center. fillGradientDirection overrides fillGradientAxis ("vertical" or default horizontal). Missing end color retains solid fill. Not a pixel-exact native GDI+ brush. */
  fillStyle?: HmiProperty<HmiBarFillStyle>;
  /** Eight top-to-bottom bitmap rows as 16 hex characters, MSB left. Zero bits use patternColor; one bits use the value color. Tiles are screen anchored. */
  bitmapPatternRows?: HmiProperty<string>;
  /** GDI+ HatchStyle integer 0..52 for HatchPattern. Spacing is eight device pixels, not scaled logical pixels. Invalid indices paint no value region. */
  hatchStyle?: HmiProperty<number>;
  /** Native rectangle-gradient mode: 0 horizontal, 1 vertical, 2 forward diagonal, 3 backward diagonal (top-right to bottom-left). Overrides generic gradient direction/axis/stop. Invalid modes paint no value region; arbitrary-transform pixel fidelity is not guaranteed. */
  gradientMode?: HmiProperty<number>;
  /** Native sigma/bell blend with focus 0.5 and scale 1. Omitted means linear. */
  gradientSigmaBlend?: HmiProperty<boolean>;
  /** Color of the unfilled bar track, independent of widget background. Omitted retains the background-based track. */
  trackColor?: HmiProperty<HmiColor>;
  /** Color of the value region, independent of widget foreground. Disabled and threshold colors take precedence; omitted inherits foreground. */
  fillColor?: HmiProperty<HmiColor>;
  fillDirection?: HmiProperty<HmiFillDirection>;
  /** Position of originValue in percent, used only with useAutoScaling. Valid preview positions are zero through 100. */
  originPositionPercent?: HmiProperty<number>;
  /** Transform of normalized range positions. Automatic origin placement takes precedence. */
  valueMapping?: HmiProperty<HmiBarValueMapping>;
  /** Tangent pivot in normalized percent. Omitted uses normalized originValue, or 50 without an origin. */
  tangentPivotPercent?: HmiProperty<number>;
  /** Derive the tangent pivot from the current origin and configured endpoints as origin − begin × 100 / (end − begin). */
  tangentPivotUsesAbsoluteOrigin = false;
  /** True places the scale right/below; false places it left/above. Omitted uses right/below. */
  scaleAfterBar?: HmiProperty<boolean>;
  /** Reserve room on the side opposite the scale for arrows pointing at the monitored thresholds. */
  thresholdsUseSideArrows = false;
  /** Use the lowest enabled threshold strictly above the value; otherwise retain the foreground color. */
  useThresholdFillColors?: HmiProperty<boolean>;
  /** Paint directional limits as segments when true, or as one fill color when false. Omitted disables directional limit painting. */
  segmentThresholdColors?: HmiProperty<boolean>;
  /** Use the clamped display value for selecting a directional limit color. */
  selectThresholdColorFromClampedValue?: HmiProperty<boolean>;
  /** Show a black end arrow when the raw value is strictly below this limit. */
  underflowLimit?: HmiProperty<number>;
  /** Show a black end arrow when the raw value is strictly above this limit. */
  overflowLimit?: HmiProperty<number>;
  /** Show arrows beside the scale for raw values outside the configured beginValue and endValue. */
  showScaleRangeIndicators = false;
  /** Color of the scale-side range arrows. Omitted uses black. */
  scaleRangeIndicatorColor?: HmiProperty<HmiColor>;

  constructor() {
    super();
    this.hmiObjectType = HmiObjectType.HmiBar;
  }
}

export enum HmiBarFillStyle {
  Solid = "Solid",
  Gradient = "Gradient",
  /** Paint no value-region color; retain track, scale, thresholds, arrows and meter value. */
  Transparent = "Transparent",
  BitmapPattern = "BitmapPattern",
  HatchPattern = "HatchPattern",
}

/** Range-normalized mappings, not logarithms/powers of the raw process value. */
export enum HmiBarValueMapping {
  Linear = 0,
  NormalizedLogarithmic = 1,
  InverseNormalizedLogarithmic = 2,
  Tangent = 4,
  Quadratic = 5,
  Cubic = 6,
}
