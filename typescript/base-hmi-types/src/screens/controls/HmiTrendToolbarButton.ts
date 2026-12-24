import { HmiMultilingualText } from "../../common/HmiMultilingualText.js";
import { HmiProperty } from "../base.js";

/** Stored toolbar configuration; commands are not inferred from source identities. */
export class HmiTrendToolbarButton {
  /** Native toolbar command ID, distinct from an opaque source type. */
  controlId?: number;
  customActionId?: number;
  activation?: number | undefined;
  opensProperties?: boolean;
  togglesValueRuler = false;
  togglesStatisticsRulers = false;
  calculatesStatistics = false;
  exportsData = false;
  togglesDisplayUpdate = false;
  togglesRelativeAxis = false;
  selectsTimeRange = false;
  selectsTrends = false;
  zoomCommand?: "Area" | "Time" | "Value" | "Move" | "MoveValue" | "Original" | "BothAxes";
  archiveNavigation?: "First" | "Previous" | "Next" | "Last";
  foregroundNavigation?: "Previous" | "Next";
  sourceType?: string;
  visible?: HmiProperty<boolean>;
  enabled?: HmiProperty<boolean>;
  active?: HmiProperty<boolean>;
  beginGroup?: HmiProperty<boolean>;
  order?: HmiProperty<number>;
  tooltip?: HmiMultilingualText;
}
