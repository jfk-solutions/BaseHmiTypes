import { HmiTextWidgetBase } from "./HmiTextWidgetBase.js";
import { HmiObjectType, HmiProperty, type HmiInputOutputMode } from "../base.js";
import { HmiDecimalPointMode } from "./HmiDecimalPointMode.js";
import { HmiFixedPositionOutputMode } from "./HmiFixedPositionOutputMode.js";
import { HmiEnterHandshakeSettings } from "./HmiEnterHandshakeSettings.js";
import { HmiInputPopupMode } from "./HmiInputPopupMode.js";
import { HmiMultilingualText } from "../../common/HmiMultilingualText.js";
import { HmiConfirmationMode } from "./HmiConfirmationMode.js";

export class HmiIOField extends HmiTextWidgetBase {
  /** Formats a host-supplied output snapshot or recomputes the saved output with resolved limits. Undefined uses the usual text fallback. */
  formatPreviewOutput(_snapshot: unknown, _format?: string, _minimum?: number, _maximum?: number,
    _mode?: HmiInputOutputMode): string | undefined {
    return undefined;
  }

  /** Apply a supplied limit state for the output tag to the field background. */
  useTagLimitBackground?: HmiProperty<boolean>;

  /** Engineering unit caption, independent of displayed value and format. */
  engineeringUnitText?: HmiProperty<HmiMultilingualText>;
  hotKey?: HmiProperty<string>;
  maskInput?: HmiProperty<boolean>;
  fillCharacters?: HmiProperty<string>;
  characterColumns?: HmiProperty<number>;
  characterRows?: HmiProperty<number>;
  characterOffset?: HmiProperty<number>;
  showDigitGrouping?: HmiProperty<boolean>;
  overflowMode?: HmiProperty<string>;
  decimalPointMode?: HmiProperty<HmiDecimalPointMode>;
  fixedPositionOutputMode?: HmiProperty<HmiFixedPositionOutputMode>;
  digitsAfterDecimal?: HmiProperty<number>;
  minimumValue?: HmiProperty<number>;
  maximumValue?: HmiProperty<number>;
  useVariableMinimumMaximum?: HmiProperty<boolean>;
  rampIncrement?: HmiProperty<number>;
  optionalWriteExpression?: string;
  writeValueExpression?: string;
  indicatorValue?: HmiProperty<number>;
  polaritySignal?: HmiProperty<number>;
  enterHandshake?: HmiEnterHandshakeSettings;
  popupMode?: HmiProperty<HmiInputPopupMode>;
  takeFocusOnPress?: HmiProperty<boolean>;
  defaultData?: HmiProperty<string>;
  displayOnScreenKeyboard?: HmiProperty<boolean>;
  onScreenKeyboardCaption?: HmiProperty<HmiMultilingualText>;
  continuouslyUpdate?: HmiProperty<boolean>;
  discardInputOnFocusLost?: HmiProperty<boolean>;
  remark?: HmiProperty<HmiMultilingualText>;
  /** Whether operator input requests an audit remark. */
  remarkEnabled?: HmiProperty<boolean>;
  confirmationMode?: HmiProperty<HmiConfirmationMode>;

  constructor() {
    super();
    this.hmiObjectType = HmiObjectType.HmiIOField;
  }
}
