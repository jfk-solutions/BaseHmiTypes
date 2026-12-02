import { HmiProperty, HmiColor, type HmiBlinkRate, type HmiListDividerStyle } from "../base.js";
import { HmiTextWidgetBase } from "./HmiTextWidgetBase.js";
import { HmiObjectType } from "../base/HmiObjectType.js";
import { HmiState } from "./HmiState.js";
import { HmiStateTriggerMode } from "./HmiStateTriggerMode.js";
import { HmiTextListSort } from "./HmiTextListSort.js";

export class HmiSymbolicIOField extends HmiTextWidgetBase {
  resourceList?: HmiProperty<string>;
  graphicListReference?: HmiProperty<string>;
  /** Shows an icon when a manually configured picture state has no picture to display. */
  showMissingPicturePlaceholder?: boolean;
  /** For unmatched inline values, use the closest lower configured value or the lowest configured value. */
  usePrecedingInlineState?: boolean;
  /** Overrides flashing for inline picture states when configured. */
  pictureFlashEnabled?: HmiProperty<boolean>;
  /** Overrides the flash rate for inline picture states when configured. */
  pictureFlashRate?: HmiProperty<HmiBlinkRate>;
  selectedIndex?: HmiProperty<number>;
  /** Configured dropdown entries and their range/bit selection policy. */
  textList?: import('../../text-graphic-lists/HmiTextList.js').HmiTextList;
  readonly states: HmiState[] = [];
  configuredStateCount?: HmiProperty<number>;
  stateTriggerMode?: HmiProperty<HmiStateTriggerMode>;
  /** Bit index used by the single-bit state trigger. Bit zero is the default. */
  stateBitNumber?: HmiProperty<number>;
  value?: HmiProperty<number>;
  /** Caption to display when the current value matches neither a state nor a default. */
  unmatchedValueText?: string;
  messageFile?: HmiProperty<string>;
  useVariableMessageFile?: HmiProperty<boolean>;
  useEchoMessage?: HmiProperty<boolean>;
  echoMessage?: HmiProperty<string>;

  constructor() {
    super();
    this.hmiObjectType = HmiObjectType.HmiSymbolicIOField;
  }

  mode?: HmiProperty<number>;
  showDropDownButton?: HmiProperty<boolean>;
  showDropDownList?: HmiProperty<boolean>;
  visibleRowCount?: HmiProperty<number>;
  textListSort?: HmiProperty<HmiTextListSort>;
  selectionForegroundColor?: HmiProperty<HmiColor>;
  selectionBackgroundColor?: HmiProperty<HmiColor>;
  listForegroundColor?: HmiProperty<HmiColor>;
  listBackgroundColor?: HmiProperty<HmiColor>;
  listDividerStyle?: HmiProperty<HmiListDividerStyle> | undefined;
  listDividerWidth?: HmiProperty<number> | undefined;
  listDividerColor?: HmiProperty<HmiColor> | undefined;
  listDividerBackgroundColor?: HmiProperty<HmiColor> | undefined;
  /** Draws borders wider than one pixel inside the frame when true, or centered on it when false. */
  drawStrokeInsideFrame?: HmiProperty<boolean>;
}
