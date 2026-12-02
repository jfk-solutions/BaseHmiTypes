import { HmiAnimationRangeSource } from "./HmiAnimationRangeSource.js";
import { HmiFillDirection } from "./HmiFillDirection.js";
import type { HmiProperty } from "./HmiProperty.js";

export class HmiFillAnimation {
  /** Controls whether filling is enabled. When omitted, filling is enabled. */
  enabled?: HmiProperty<boolean>;
  expression?: string;
  /** Identifies the tag when the fill expression is a direct tag reference. */
  expressionTagName?: string;
  /** Static value used to preview a dynamic expression. */
  expressionFallback?: number;
  rangeSource?: HmiAnimationRangeSource;
  expressionMinimum?: number;
  expressionMaximum?: number;
  expressionMinimumTag?: string;
  expressionMaximumTag?: string;
  fillMinimum?: number;
  fillMaximum?: number;
  direction?: HmiFillDirection;
  /** Overrides the saved direction when the binding supplies a value. */
  directionBinding?: HmiProperty<HmiFillDirection>;
  insideOnly?: boolean;
}
