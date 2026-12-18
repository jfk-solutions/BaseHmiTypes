import { HmiCustomWidgetContainer } from "./HmiCustomWidgetContainer.js";
import { HmiAxHostState } from "./HmiAxHostState.js";
import { HmiObjectType } from "./HmiObjectType.js";

import type { HmiMultilingualText } from "../../common/HmiMultilingualText.js";

export interface ProcessDiagnosticRow {
  label?: HmiMultilingualText | undefined;
  cells: { index: number; text: HmiMultilingualText; color: number; active?: boolean }[];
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

export class HmiOcxControl extends HmiCustomWidgetContainer {
  constructor() {
    super();
    this.hmiObjectType = HmiObjectType.HmiOcxControl;
  }

  processDiagnostics?: ProcessDiagnosticOverview;
  criteriaTable?: {source: string; columns: string[]};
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
