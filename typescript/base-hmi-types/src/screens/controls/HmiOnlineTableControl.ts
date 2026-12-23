import type { HmiDataPrintButton } from "../base/HmiDataPrintButton.js";
import type { HmiDataReloadButton } from "../base/HmiDataReloadButton.js";
import type { HmiMultilingualText } from "../../common/HmiMultilingualText.js";
import { HmiControlWindowBase } from "../base/HmiControlWindowBase.js";
import type { HmiColor } from "../base/HmiColor.js";
import type { HmiFont } from "../base/HmiFont.js";
import type { HmiHorizontalAlignment } from "../base/HmiHorizontalAlignment.js";
import { HmiObjectType } from "../base/HmiObjectType.js";
import type { HmiProperty } from "../base/HmiProperty.js";

export class HmiOnlineTableControl extends HmiControlWindowBase {
  printButton?: HmiDataPrintButton | undefined;
  reloadButton?: HmiDataReloadButton | undefined;

  constructor() {
    super();
    this.hmiObjectType = HmiObjectType.HmiOnlineTableControl;
  }

  groupValueColumnsByTime = true;
  archiveName?: HmiProperty<string> | undefined;
  defaultFilterSQL?: HmiProperty<string> | undefined;
  filterSQL?: HmiProperty<string> | undefined;
  selectedId?: HmiProperty<number> | undefined;
  selectedRowColor?: HmiProperty<HmiColor> | undefined;
  selectedRowForegroundColor?: HmiProperty<HmiColor> | undefined;
  caption?: HmiMultilingualText | undefined;
  showTitle?: HmiProperty<boolean> | undefined;
  showColumnHeaders?: HmiProperty<boolean> | undefined;
  showRowLabels?: HmiProperty<boolean> | undefined;
  columnHeaderSortTrigger?: HmiProperty<number> | undefined;
  columnSortSequence?: HmiProperty<number> | undefined;
  showSortIcon?: HmiProperty<boolean> | undefined;
  showSortIndex?: HmiProperty<boolean> | undefined;
  showToolbar?: HmiProperty<boolean> | undefined;
  showToolbarTooltips?: HmiProperty<boolean> | undefined;
  toolbarAlignment?: HmiProperty<number> | undefined;
  toolbarButtonSize?: HmiProperty<number> | undefined;
  useToolbarBackgroundColor?: HmiProperty<boolean> | undefined;
  toolbarBackgroundColor?: HmiProperty<HmiColor> | undefined;
  showStatusBar?: HmiProperty<boolean> | undefined;
  showStatusBarTooltips?: HmiProperty<boolean> | undefined;
  useStatusBarBackgroundColor?: HmiProperty<boolean> | undefined;
  statusBarBackgroundColor?: HmiProperty<HmiColor> | undefined;
  statusBarForegroundColor?: HmiProperty<HmiColor> | undefined;
  statusBarFont?: HmiFont | undefined;
  columnHeaderAlignment?: HmiProperty<HmiHorizontalAlignment> | undefined;
  useAlternatingRowColors?: HmiProperty<boolean> | undefined;
  alternatingRowBackgroundColor?: HmiProperty<HmiColor> | undefined;
  alternatingRowForegroundColor?: HmiProperty<HmiColor> | undefined;
  useColumnBackgroundColors?: HmiProperty<boolean> | undefined;
  useColumnForegroundColors?: HmiProperty<boolean> | undefined;
  showHorizontalGridLines?: HmiProperty<boolean> | undefined;
  showVerticalGridLines?: HmiProperty<boolean> | undefined;
  gridLineColor?: HmiProperty<HmiColor> | undefined;
  gridLineWidth?: HmiProperty<number> | undefined;
  exportFileName?: string | undefined;
  exportSelection?: HmiProperty<number> | undefined;
  exportShowDialog?: HmiProperty<boolean> | undefined;
  exportFileNameChangeable?: HmiProperty<boolean> | undefined;
  readonly columns: HmiOnlineTableColumn[] = [];
  readonly toolbarButtons: HmiOnlineTableToolbarButton[] = [];
  readonly statusBarPanels: HmiOnlineTableStatusBarPanel[] = [];
}

export type HmiOnlineTableStatusBarPanelKind = "Text" | "SelectedRow" | "SelectedColumn" | "ConnectionState" | "Date" | "Time" | "TimeBase" | "QueryError";

export interface HmiOnlineTableStatusBarPanel {
  sourceId?: number | undefined;
  name?: string | undefined;
  iconId?: number | undefined;
  kind: HmiOnlineTableStatusBarPanelKind;
  visible?: HmiProperty<boolean> | undefined;
  autoSize?: HmiProperty<boolean> | undefined;
  width?: HmiProperty<number> | undefined;
  text?: HmiMultilingualText | undefined;
  tooltip?: HmiMultilingualText | undefined;
}

export interface HmiOnlineTableColumn {
  readOnly?: HmiProperty<boolean> | undefined;
  length?: HmiProperty<number> | undefined;
  name?: string | undefined;
  sourceId?: number | undefined;
  caption?: HmiMultilingualText | undefined;
  isTimeColumn: boolean;
  timeColumnName?: string | undefined;
  dataSourceName?: string | undefined;
  sourceProviderId?: string | undefined;
  visible?: HmiProperty<boolean> | undefined;
  hideTitleText?: HmiProperty<boolean> | undefined;
  hideText?: HmiProperty<boolean> | undefined;
  sortDirection?: HmiProperty<number> | undefined;
  sortIndex?: HmiProperty<number> | undefined;
  width?: HmiProperty<number> | undefined;
  alignment?: HmiProperty<HmiHorizontalAlignment> | undefined;
  backgroundColor?: HmiProperty<HmiColor> | undefined;
  foregroundColor?: HmiProperty<HmiColor> | undefined;
  decimalPlaces?: HmiProperty<number> | undefined;
  autoDecimalPlaces?: HmiProperty<boolean> | undefined;
  exponentialFormat?: HmiProperty<boolean> | undefined;
  showDate?: HmiProperty<boolean> | undefined;
  dateFormat?: string | undefined;
  timeFormat?: string | undefined;
  colorRules?: readonly HmiOnlineTableCellColorRule[] | undefined;
}

export type HmiOnlineTableCellColorCondition = "belowLimit" | "aboveLimit" | "uncertainText";

export interface HmiOnlineTableCellColorRule {
  condition: HmiOnlineTableCellColorCondition;
  enabled: boolean;
  limit?: number | undefined;
  backgroundColor?: HmiProperty<HmiColor> | undefined;
  foregroundColor?: HmiProperty<HmiColor> | undefined;
}

/** Optional quality annotation for a host-supplied cell value. */
export class HmiOnlineTableCellValue {
  constructor(readonly value: unknown, readonly isUncertain = false) {}
}

export interface HmiOnlineTableToolbarButton {
  editing?: boolean | undefined;
  sourceId?: number | undefined;
  name?: string | undefined;
  printsView?: boolean | undefined;
  exportsData?: boolean | undefined;
  enabled?: HmiProperty<boolean> | undefined;
  active?: HmiProperty<boolean> | undefined;
  visible?: HmiProperty<boolean> | undefined;
  beginGroup?: HmiProperty<boolean> | undefined;
  text?: HmiMultilingualText | undefined;
  tooltip?: HmiMultilingualText | undefined;
}
