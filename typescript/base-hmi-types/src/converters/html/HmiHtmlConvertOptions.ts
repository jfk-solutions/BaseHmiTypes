import type { HmiScreenBase } from "../../screens/base/HmiScreenBase.js";
import type { HmiScreenWindow } from "../../screens/screen/HmiScreenWindow.js";
import type { HmiFaceplateContainer } from "../../screens/base/HmiFaceplateContainer.js";
import type { HmiFaceplateType } from "../../screens/base/HmiFaceplateType.js";
import type { HmiMultiBitSelection } from "../../screens/base/HmiPropertyBindingSettings.js";
import type { HmiOnlineTableControl } from "../../screens/controls/HmiOnlineTableControl.js";
import type { HmiFunctionTrendControl } from "../../screens/controls/HmiFunctionTrendControl.js";

export class HmiHtmlConvertOptions {
    /** Optional instance-aware resolution. An undefined result suppresses project fallback. */
    templateResolver?: (screen: HmiScreenBase, signal?: AbortSignal) => Promise<HmiScreenBase | undefined>;
    screenWindowResolver?: (window: HmiScreenWindow, signal?: AbortSignal) => Promise<HmiScreenBase | undefined>;
    faceplateResolver?: (container: HmiFaceplateContainer, signal?: AbortSignal) => Promise<HmiFaceplateType | undefined>;
    /** Observes actual renderer dispatch, not per-property support. */
    itemDiagnostic?: (diagnostic: HmiHtmlItemDiagnostic) => void;
    includeMetaCharset = true;
    /** Render invisible items and layers at half opacity for engineering previews without changing model visibility or opacity. */
    includeInvisibleItems = false;
    cultureLcid?: number;
    /** Optional tag value snapshot for rendering mapped properties. */
    tagValues?: ReadonlyMap<string, unknown>;
    /**
     * Supplies a table snapshot. The supplied order breaks ties in the table's saved sort, and
     * is kept when there is no sort. Row keys are saved column names. An undefined
     * result means the archive is unavailable. Use Date for timestamps and scalar values for cells.
     * Wrap a cell in HmiOnlineTableCellValue to supply its quality.
     */
    onlineTableRows?: (control: HmiOnlineTableControl) => ReadonlyArray<ReadonlyMap<string, unknown>> | undefined;
    /** Supplies paired samples keyed by trend number, in their original order. */
    functionTrendSeries?: (control: HmiFunctionTrendControl) => readonly HmiFunctionTrendSeries[] | undefined;
    /** How the target visualization selects a row when a multi-bit mapping is active. */
    multiBitSelection?: HmiMultiBitSelection;
    missingScreenPlaceholderCssClass = "hmi-missing-screen";
    unsupportedItemPlaceholderCssClass = "hmi-unsupported-item";
}

export interface HmiFunctionTrendSeries {
  number: number;
  points: readonly HmiFunctionTrendPoint[];
}

/** A missing coordinate or bad quality breaks the curve. */
export interface HmiFunctionTrendPoint {
  x: number | null;
  y: number | null;
  quality?: string;
}


export class HmiHtmlItemDiagnostic {
  itemId?: string;
  itemName?: string;
  modelType?: string;
  hmiObjectType?: string;
  sourceFormat?: string;
  nativeTypeName?: string;
  nativeSubtype?: string;
  nativeClassName?: string;
  nativeClassId?: string;
  rendererRoute?: string;
  isPlaceholder = false;
  childCount = 0;
  sourcePropertyNames: string[] = [];
}
