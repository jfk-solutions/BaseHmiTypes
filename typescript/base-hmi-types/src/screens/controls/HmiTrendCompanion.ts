import { HmiCompanionBase } from "../base/HmiCompanionBase.js";
import { HmiColor } from "../base/HmiColor.js";
import { HmiObjectType } from "../base/HmiObjectType.js";
import { HmiProperty } from "../base/HmiProperty.js";
import { HmiHorizontalAlignment } from "../base/HmiHorizontalAlignment.js";
import { HmiVerticalAlignment } from "../base/HmiVerticalAlignment.js";
import { HmiMultilingualText } from "../../common/HmiMultilingualText.js";
import { HmiTrendToolbarButton } from "./HmiTrendToolbarButton.js";

/** A configured column in one of the companion's three evaluation views. */
export class HmiTrendCompanionColumn {
  mode = 0;
  infoBlock = 0;
  name?: string;
  headerText?: HmiMultilingualText;
  visible?: HmiProperty<boolean>;
  width?: HmiProperty<number>;
  alignment?: HmiProperty<HmiHorizontalAlignment>;
  sortDirection?: number;
  sortIndex?: number;
  useSourceFormat?: boolean;
  decimalPlaces?: number;
  automaticDecimalPlaces?: boolean;
  exponentialFormat?: boolean;
  timeFormat?: string;
  dateFormat?: string;
  showDate?: boolean;
  durationFormat?: string;
}

export class HmiTrendCompanion extends HmiCompanionBase {
  sourceControlId?: string;
  sourceControlName?: HmiProperty<string>;
  /** 0: ruler, 1: statistics area, 2: statistics result. */
  mode?: HmiProperty<number>;
  autoShow?: HmiProperty<boolean>;
  autoPosition?: HmiProperty<boolean>;
  shareSpaceWithSourceControl?: HmiProperty<boolean>;
  showToolbar?: HmiProperty<boolean>;
  showToolbarTooltips?: HmiProperty<boolean>;
  toolbarAlignment?: HmiProperty<HmiVerticalAlignment>;
  exportFileName?: string;
  exportFormatName?: string;
  exportSelection?: HmiProperty<number>;
  exportShowDialog?: HmiProperty<boolean>;
  exportFileNameChangeable?: HmiProperty<boolean>;
  readonly toolbarButtons: HmiTrendToolbarButton[] = [];
  readonly columns: HmiTrendCompanionColumn[] = [];
  autoCompleteRows?: HmiProperty<boolean>;
  autoCompleteColumns?: HmiProperty<boolean>;
  showRowLabels?: HmiProperty<boolean>;
  rowLabelAlignment?: HmiProperty<HmiHorizontalAlignment>;
  showColumnHeaders?: HmiProperty<boolean>;
  columnHeaderAlignment?: HmiProperty<HmiHorizontalAlignment>;
  matchColumnHeaderAlignmentToContent = false;
  columnHeaderSortTrigger?: HmiProperty<number>;
  columnSortSequence?: HmiProperty<number>;
  showSortIcon?: HmiProperty<boolean>;
  showSortIndex?: HmiProperty<boolean>;
  shortenCellContents?: HmiProperty<boolean>;
  shortenColumnTitles?: HmiProperty<boolean>;
  cellPaddingTop?: HmiProperty<number>;
  cellPaddingRight?: HmiProperty<number>;
  cellPaddingBottom?: HmiProperty<number>;
  cellPaddingLeft?: HmiProperty<number>;
  rowBackgroundColor?: HmiProperty<HmiColor>;
  rowForegroundColor?: HmiProperty<HmiColor>;
  useAlternatingRowColors?: HmiProperty<boolean>;
  useSourceForegroundColors?: HmiProperty<boolean>;
  useSourceBackgroundColors?: HmiProperty<boolean>;
  alternatingRowBackgroundColor?: HmiProperty<HmiColor>;
  alternatingRowForegroundColor?: HmiProperty<HmiColor>;
  columnHeaderBackgroundColor?: HmiProperty<HmiColor>;
  columnHeaderForegroundColor?: HmiProperty<HmiColor>;
  showHorizontalGridLines?: HmiProperty<boolean>;
  showVerticalGridLines?: HmiProperty<boolean>;
  gridLineWidth?: HmiProperty<number>;
  gridLineColor?: HmiProperty<HmiColor>;
  columnHeaderGridLineColor?: HmiProperty<HmiColor>;
  selectionType?: HmiProperty<number>;
  selectionColoring?: HmiProperty<number>;
  useSystemSelectionColors?: HmiProperty<boolean>;
  selectedCellBackgroundColor?: HmiProperty<HmiColor>;
  selectedCellForegroundColor?: HmiProperty<HmiColor>;
  selectedRowBackgroundColor?: HmiProperty<HmiColor>;
  selectedRowForegroundColor?: HmiProperty<HmiColor>;
  useSelectedHeaderColors?: HmiProperty<boolean>;
  selectedHeaderBackgroundColor?: HmiProperty<HmiColor>;
  selectedHeaderForegroundColor?: HmiProperty<HmiColor>;
  selectionFrameMode?: HmiProperty<number>;
  selectionFrameWidth?: HmiProperty<number>;
  selectionFrameColor?: HmiProperty<HmiColor>;
  useSystemSelectionFrameColor?: HmiProperty<boolean>;
  constructor() {
    super();
    this.hmiObjectType = HmiObjectType.HmiTrendCompanion;
  }
}
