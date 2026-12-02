import type { HmiMultilingualText } from "../../common/HmiMultilingualText.js";
import { HmiControlWindowBase } from "../base/HmiControlWindowBase.js";
import type { HmiHorizontalAlignment } from "../base/HmiHorizontalAlignment.js";
import { HmiObjectType } from "../base/HmiObjectType.js";
import type { HmiProperty } from "../base/HmiProperty.js";

export class HmiOnlineTableControl extends HmiControlWindowBase {
  constructor() {
    super();
    this.hmiObjectType = HmiObjectType.HmiOnlineTableControl;
  }

  caption?: HmiMultilingualText | undefined;
  showTitle?: HmiProperty<boolean> | undefined;
  showColumnHeaders?: HmiProperty<boolean> | undefined;
  showRowLabels?: HmiProperty<boolean> | undefined;
  showToolbar?: HmiProperty<boolean> | undefined;
  showToolbarTooltips?: HmiProperty<boolean> | undefined;
  showStatusBar?: HmiProperty<boolean> | undefined;
  columnHeaderAlignment?: HmiProperty<HmiHorizontalAlignment> | undefined;
  readonly columns: HmiOnlineTableColumn[] = [];
  readonly toolbarButtons: HmiOnlineTableToolbarButton[] = [];
}

export interface HmiOnlineTableColumn {
  name?: string | undefined;
  caption?: HmiMultilingualText | undefined;
  isTimeColumn: boolean;
  timeColumnName?: string | undefined;
  dataSourceName?: string | undefined;
  sourceProviderId?: string | undefined;
  visible?: HmiProperty<boolean> | undefined;
  hideTitleText?: HmiProperty<boolean> | undefined;
  width?: HmiProperty<number> | undefined;
  decimalPlaces?: HmiProperty<number> | undefined;
  autoDecimalPlaces?: HmiProperty<boolean> | undefined;
  exponentialFormat?: HmiProperty<boolean> | undefined;
  showDate?: HmiProperty<boolean> | undefined;
  dateFormat?: string | undefined;
  timeFormat?: string | undefined;
}

export interface HmiOnlineTableToolbarButton {
  sourceId?: number | undefined;
  name?: string | undefined;
  visible?: HmiProperty<boolean> | undefined;
  beginGroup?: HmiProperty<boolean> | undefined;
  text?: HmiMultilingualText | undefined;
  tooltip?: HmiMultilingualText | undefined;
}
