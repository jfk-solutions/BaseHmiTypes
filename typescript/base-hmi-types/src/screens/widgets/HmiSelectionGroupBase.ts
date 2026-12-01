import { HmiColor, HmiImageSource, HmiProperty } from "../base.js";
import { HmiWidgetBase } from "./HmiWidgetBase.js";
import { HmiState } from "./HmiState.js";
import { HmiEnterHandshakeSettings } from "./HmiEnterHandshakeSettings.js";
import { HmiStateTriggerMode } from "./HmiStateTriggerMode.js";
import { HmiTextListSort } from "./HmiTextListSort.js";

export interface HmiSelectionGroupItem {
  text?: string;
  image?: HmiImageSource;
  imageName?: string;
}

export abstract class HmiSelectionGroupBase extends HmiWidgetBase {
  readonly states: HmiState[] = [];
  configuredStateCount?: HmiProperty<number>;
  stateTriggerMode?: HmiProperty<HmiStateTriggerMode>;
  value?: HmiProperty<number>;
  /** Read-only runtime value that selects a state while remotely operated. */
  indicator?: HmiProperty<number>;
  readonly items: HmiSelectionGroupItem[] = [];
  textListReference?: HmiProperty<string>;
  textListOutputValue?: HmiProperty<number>;
  textListSort?: HmiProperty<HmiTextListSort>;
  selectedIndex?: HmiProperty<number>;
  /** The one-based row number supplied by a native selection binding. */
  selectedRowNumber?: HmiProperty<number>;
  selectionMode?: HmiProperty<number>;
  wrapAround?: HmiProperty<boolean>;
  writeOnEnter?: HmiProperty<boolean>;
  /** A nonzero read-only runtime value enables remote control; zero leaves operator control. */
  remoteAccess?: HmiProperty<number>;
  /** Write target receiving the first visible state's value when the list scrolls. */
  topPosition?: HmiProperty<number>;
  /** Array write target receiving all visible state values when the list scrolls. */
  visibleStates?: HmiProperty<readonly number[]>;
  enterHandshake?: HmiEnterHandshakeSettings;
  flatIndicators?: HmiProperty<boolean>;
  selectionItemHeight?: HmiProperty<number>;
  selectionBackgroundColor?: HmiProperty<HmiColor>;
  selectionForegroundColor?: HmiProperty<HmiColor>;
  evenRowBackgroundColor?: HmiProperty<HmiColor>;
  selectionBorderColor?: HmiProperty<HmiColor>;
  selectionBorderWidth?: HmiProperty<number>;
}
