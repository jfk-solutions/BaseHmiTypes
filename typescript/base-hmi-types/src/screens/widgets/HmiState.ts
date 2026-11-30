import { HmiMultilingualText } from "../../common/HmiMultilingualText.js";
import { HmiBlinkRate, HmiColor, HmiFillPattern, HmiFont, HmiGradientDirection, HmiHorizontalAlignment, HmiImageSource, HmiVerticalAlignment } from "../base.js";
import { HmiDisplayParameterSource } from "./HmiDisplayParameterSource.js";
import { HmiStateAccess } from "./HmiStateAccess.js";
import { HmiStateValueComparison } from "./HmiStateValueComparison.js";
import type { HmiPictureColorKey } from "./HmiPictureColorKey.js";

export class HmiState {
  /** Parser-specific format of sourceData. */
  sourceFormat?: string;
  /** Exact parser-specific source record when retained. */
  sourceData?: Uint8Array;
  /** Parser-specific state properties without a neutral semantic representation. */
  readonly sourceProperties: Record<string, string> = {};
  name?: string;
  value?: number;
  /** One-sided comparison against value, when configured. */
  valueComparison?: HmiStateValueComparison;
  /** Inclusive upper bound for a range state; omitted for an exact value. */
  maximumValue?: number;
  /** Used when no configured value or range matches. */
  isDefault = false;
  access?: HmiStateAccess;
  text?: HmiMultilingualText;
  font?: HmiFont;
  targetDisplay?: string;
  parameterFile?: string;
  parameterList?: string;
  parameterSource?: HmiDisplayParameterSource;
  positionEnabled?: boolean;
  positionX?: number;
  positionY?: number;
  captionUsesDisplayName?: boolean;
  imageName?: string;
  image?: HmiImageSource;
  alternateImageName?: string;
  alternateImage?: HmiImageSource;
  imageScaled?: boolean;
  imageColor?: HmiColor;
  imageBackgroundColor?: HmiColor;
  imageBackgroundTransparent?: boolean;
  /** RGB key for the alternate/flashing picture, independent of the base image. */
  alternateImageBackgroundColor?: HmiColor;
  alternateImageBackgroundTransparent?: boolean;
  /** Transparency key for the basic picture, separate from background paint. */
  imageColorKey?: HmiPictureColorKey;
  /** Transparency key for the flash picture, separate from background paint. */
  alternateImageColorKey?: HmiPictureColorKey;
  imageHorizontalAlignment?: HmiHorizontalAlignment;
  imageVerticalAlignment?: HmiVerticalAlignment;
  captionColor?: HmiColor;
  captionBackgroundColor?: HmiColor;
  captionHorizontalAlignment?: HmiHorizontalAlignment;
  captionVerticalAlignment?: HmiVerticalAlignment;
  captionWordWrap?: boolean;
  foregroundColor?: HmiColor;
  backgroundColor?: HmiColor;
  endColor?: HmiColor;
  gradientStop?: number;
  gradientAxis?: string;
  gradientDirection?: HmiGradientDirection;
  fillPattern?: HmiFillPattern;
  patternColor?: HmiColor;
  borderColor?: HmiColor;
  blink = false;
  captionBlink = false;
  captionBackgroundTransparent?: boolean;
  imageBlink = false;
  imageBlinkRate?: HmiBlinkRate;
}
