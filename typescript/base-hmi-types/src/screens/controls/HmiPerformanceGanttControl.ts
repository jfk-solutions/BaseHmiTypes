import type { HmiDataPrintButton } from "../base/HmiDataPrintButton.js";
import type { HmiDataReloadButton } from "../base/HmiDataReloadButton.js";
import type { HmiMultilingualText } from "../../common/HmiMultilingualText.js";
import type { HmiColor } from "../base/HmiColor.js";
import { HmiControlWindowBase } from "../base/HmiControlWindowBase.js";
import { HmiObjectType } from "../base/HmiObjectType.js";
import type { HmiProperty } from "../base/HmiProperty.js";

export class HmiPerformanceGanttControl extends HmiControlWindowBase {
  /** Static timer operands with an open range in the logged process value. */
  timeRanges?: readonly {equipment:string; name:string; source:string; lower:number; upper:number; color?:HmiColor}[];
  printButton?: HmiDataPrintButton | undefined;
  reloadButton?: HmiDataReloadButton | undefined;

  constructor() {
    super();
    this.hmiObjectType = HmiObjectType.HmiPerformanceGanttControl;
  }

  caption?: HmiMultilingualText | undefined;
  showTitle?: HmiProperty<boolean> | undefined;
  showToolbar?: HmiProperty<boolean> | undefined;
  showStatusBar?: HmiProperty<boolean> | undefined;
  showNumberColumn?: HmiProperty<boolean> | undefined;
  showEquipmentColumn?: HmiProperty<boolean> | undefined;
  showIndicatorColumn?: HmiProperty<boolean> | undefined;
  showPeriodColumn?: HmiProperty<boolean> | undefined;
  showFrequencyColumn?: HmiProperty<boolean> | undefined;
  useEquipmentColor?: HmiProperty<boolean> | undefined;
  useIndicatorColor?: HmiProperty<boolean> | undefined;
  alternateRowColor?: HmiProperty<HmiColor> | undefined;
  readonly equipment: HmiPerformanceGanttItem[] = [];
  readonly operands: HmiPerformanceGanttItem[] = [];
  readonly timeframes: HmiPerformanceGanttTimeframe[] = [];
  readonly visibilityOverrides: HmiPerformanceGanttVisibility[] = [];
  readonly toolbarButtons: HmiPerformanceGanttToolbarButton[] = [];
}

export interface HmiPerformanceGanttItem {
  name: string;
  displayName?: string | undefined;
  visible?: boolean | undefined;
  tooltip?: string | undefined;
  backgroundColor?: HmiColor | undefined;
  foregroundColor?: HmiColor | undefined;
}

export interface HmiPerformanceGanttTimeframe {
  name: string;
  visible?: boolean | undefined;
  mode?: number | undefined;
  begin?: string | undefined;
  end?: string | undefined;
  length?: number | undefined;
  lengthUnit?: number | undefined;
  inPast?: number | undefined;
  inPastUnit?: number | undefined;
}

export interface HmiPerformanceGanttVisibility {
  equipment: string;
  operand: string;
  indicatorType?: number | undefined;
  visible: boolean;
}

export interface HmiPerformanceGanttToolbarButton {
  sourceId?: number | undefined;
  name?: string | undefined;
  visible?: boolean | undefined;
  tooltip?: HmiMultilingualText | undefined;
  enabled?: boolean | undefined;
  active?: boolean | undefined;
  zoomCommand?: HmiPerformanceGanttZoomCommand | undefined;
}

export type HmiPerformanceGanttZoomCommand = "area" | "in" | "out" | "original";
