import type { HmiDataPrintButton } from "./HmiDataPrintButton.js";
import type { HmiDataReloadButton } from "./HmiDataReloadButton.js";
import { HmiCustomWidgetContainer } from "./HmiCustomWidgetContainer.js";
import { HmiAxHostState } from "./HmiAxHostState.js";
import { HmiObjectType } from "./HmiObjectType.js";

import type { HmiProperty } from "./HmiProperty.js";
import type { HmiMultilingualText } from "../../common/HmiMultilingualText.js";

export interface ProcessDiagnosticRow {
  label?: HmiMultilingualText | undefined;
  cells: { index: number; text: HmiMultilingualText; color: number; active?: boolean; signal?: HmiProperty<boolean> }[];
}

export interface ProcessDiagnosticOverview {
  controller: string;
  block: string;
  member: string;
  headerColor: number;
  headerTextColor: number;
  background: number;
  foreground: number;
  categories?: ProcessDiagnosticRow | undefined;
  supervision?: ProcessDiagnosticRow | undefined;
}

export interface HmiOfficeChart {
  type: "pie" | "bar" | "radar";
  categories: string[];
  series: { caption?: string; color?: string; values: number[] }[];
  title?: string;
  legend?: "left" | "bottom";
  background?: string;
  border?: string;
  percent?: boolean;
}

export class HmiOcxControl extends HmiCustomWidgetContainer {
  /** Single-column list. Index is zero-based, with -1 for no selection. */
  comboBox?: HmiProperty<{ entries: string[]; index: number }>;
  pickerMode?: "date" | "time";
  pickerValue?: HmiProperty<string>;
  officeChart?: HmiOfficeChart;
  officeSheet?: string[][];
  printButton?: HmiDataPrintButton | undefined;
  reloadButton?: HmiDataReloadButton | undefined;

  constructor() {
    super();
    this.hmiObjectType = HmiObjectType.HmiOcxControl;
  }

  plcCodeViewer?: boolean;
  plcCodeMessage?: string;
  plcCodeDiagram?: string;
  plcCodeSignals?: { name: string; trigger?: boolean; live?: boolean }[];
  processDiagnostics?: ProcessDiagnosticOverview;
  criteriaTable?: {source: string; columns: string[]; rows?: string[][]};
  ocxGuid?: string;
  ocxName?: string;
  ocxProgramId?: string;
  ocxFileName?: string;
  ocxFileVersion?: string;
  ocxTypeLibrary?: string;
  ocxTypeLibraryVersion?: string;
  ocxState?: Uint8Array;
  ocxStateFormat?: string;
  /** XML embedded in ocxState, while the original state bytes remain authoritative. */
  ocxStateXml?: string;
  axHostState?: HmiAxHostState;
}
