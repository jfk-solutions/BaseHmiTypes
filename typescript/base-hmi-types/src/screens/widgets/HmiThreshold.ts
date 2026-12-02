import { HmiColor, HmiGradientDirection, HmiProperty } from "../base.js";

export enum HmiThresholdValueMode {
  Absolute = "Absolute",
  Percentage = "Percentage",
}

export enum HmiThresholdLimitSide {
  Lower = "Lower",
  Upper = "Upper",
}

export class HmiThreshold {
  index?: number;
  enabled?: HmiProperty<boolean>;
  value?: HmiProperty<number>;
  /** Interpret this threshold as a signed percentage of the bar's configured maximum when true. */
  valueIsPercentOfMaximum?: HmiProperty<boolean>;
  limitSide?: HmiThresholdLimitSide;
  color?: HmiProperty<HmiColor>;
  blink?: HmiProperty<boolean>;
  endColor?: HmiProperty<HmiColor>;
  gradientStop?: HmiProperty<number>;
  gradientAxis?: string;
  gradientDirection?: HmiGradientDirection;
}
