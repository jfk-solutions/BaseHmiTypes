import { HmiColor, HmiFont, HmiHorizontalAlignment, HmiLineStyle, HmiProperty, HmiVerticalAlignment } from "../base.js";
import { HmiFillPattern } from "../base/HmiFillPattern.js";
import { HmiGradientDirection } from "../base/HmiGradientDirection.js";
import { HmiSimpleScreenItemBase } from "../base/HmiSimpleScreenItemBase.js";

export abstract class HmiWidgetBase extends HmiSimpleScreenItemBase {
  /** Keeps the field opaque until its configured opacity reaches zero. */
  keepFieldOpaqueUnderPartialTransparency?: boolean;

  font?: HmiFont;
  horizontalAlignment?: HmiProperty<HmiHorizontalAlignment>;
  verticalAlignment?: HmiProperty<HmiVerticalAlignment>;
  textWrapping?: HmiProperty<number>;
  textTrimming?: HmiProperty<number>;
  captionBlink?: HmiProperty<boolean>;
  captionBackgroundTransparent?: HmiProperty<boolean>;
  captionOnBorder?: HmiProperty<boolean>;
  focusColor?: HmiProperty<HmiColor>;
  focusWidth?: HmiProperty<number>;
  backFillPattern?: HmiProperty<number>;
  fillPattern?: HmiProperty<HmiFillPattern>;
  cornerRadius?: HmiProperty<number>;
  cornerStyle?: HmiProperty<number>;
  edgeStyle?: HmiProperty<HmiLineStyle>;
  firstGradientColor?: HmiProperty<HmiColor>;
  firstGradientOffset?: HmiProperty<number>;
  middleGradientColor?: HmiProperty<HmiColor>;
  secondGradientColor?: HmiProperty<HmiColor>;
  secondGradientOffset?: HmiProperty<number>;
  useFirstGradient?: HmiProperty<boolean>;
  useSecondGradient?: HmiProperty<boolean>;
  gradientDirection?: HmiProperty<HmiGradientDirection>;
  useDesignColorSchema?: HmiProperty<boolean>;
  useDesignShadowSettings?: HmiProperty<boolean>;
}
