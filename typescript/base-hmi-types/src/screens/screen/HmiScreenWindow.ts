import { HmiProperty } from "../base/HmiProperty.js";
import { HmiWindowBase } from "../base/HmiWindowBase.js";
import { HmiObjectType } from "../base/HmiObjectType.js";

export class HmiScreenWindow extends HmiWindowBase {
  constructor() {
    super();
    this.hmiObjectType = HmiObjectType.HmiScreenWindow;
  }

  screenId?: HmiProperty<string>;
  screenName?: HmiProperty<string>;
  /** Device that owns the configured screen when it belongs to another runtime. */
  screenDeviceId?: string;
  screenDeviceName?: string;
  /** Set to false to keep an unresolved screen ID from falling back to the display name. */
  allowScreenNameFallback?: boolean;
  /** Omits the window from the preview when it has no configured screen. */
  hideWhenScreenUnconfigured?: boolean;
  /** Prefix applied to tag values read by the referenced screen. */
  screenTagPrefix?: HmiProperty<string>;
  tabIntoWindow?: HmiProperty<boolean>;
  startupPosition?: HmiProperty<number>;
  windowState?: HmiProperty<number>;
  isModal?: HmiProperty<boolean>;
  offsetLeft?: HmiProperty<number>;
  offsetTop?: HmiProperty<number>;
  fitScreenToWindow?: HmiProperty<boolean>;
  fitWindowToScreen?: HmiProperty<boolean>;
  showScrollBars?: HmiProperty<boolean>;
  zoomPercent?: HmiProperty<number>;
  interactiveZooming?: HmiProperty<boolean>;
  scrollPositionLeft?: HmiProperty<number>;
  scrollPositionTop?: HmiProperty<number>;
}
