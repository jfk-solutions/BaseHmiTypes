import type { HmiAlarmControl, HmiAlarmLineControl, HmiAlarmDisplayData } from "../../index.js";
import type { HmiTrendControlBase } from "../../screens/base/HmiTrendControlBase.js";
import type { HmiScreenBase } from "../../screens/base/HmiScreenBase.js";
import type { HmiScreenWindow } from "../../screens/screen/HmiScreenWindow.js";
import type { HmiFaceplateContainer } from "../../screens/base/HmiFaceplateContainer.js";
import type { HmiFaceplateType } from "../../screens/base/HmiFaceplateType.js";
import type { HmiMultiBitSelection } from "../../screens/base/HmiPropertyBindingSettings.js";
import type { HmiOnlineTableControl } from "../../screens/controls/HmiOnlineTableControl.js";
import type { HmiFunctionTrendControl } from "../../screens/controls/HmiFunctionTrendControl.js";
import type { HmiPerformanceGanttControl } from "../../screens/controls/HmiPerformanceGanttControl.js";
import type { HmiColor } from "../../screens/base/HmiColor.js";

export class HmiHtmlConvertOptions {
    dateTimeInput?: (field: import("../../screens/widgets/HmiIOField.js").HmiIOField, locale: string) =>
      {text:string;part:string;initial:string} | undefined;
    /** Optional instance-aware resolution. An undefined result suppresses project fallback. */
    templateResolver?: (screen: HmiScreenBase, signal?: AbortSignal) => Promise<HmiScreenBase | undefined>;
    /** Separate rendering context for a window hosted by another runtime. */
    screenWindowRuntime?: (window: HmiScreenWindow, signal?: AbortSignal) => Promise<{
      screen: HmiScreenBase;
      project: import("../../projects/IHmiProject.js").IHmiProject;
      options: HmiHtmlConvertOptions;
      modelsByKey: Map<string, object>;
    } | undefined>;
    screenWindowResolver?: (window: HmiScreenWindow, signal?: AbortSignal) => Promise<HmiScreenBase | undefined>;
    faceplateResolver?: (container: HmiFaceplateContainer, signal?: AbortSignal) => Promise<HmiFaceplateType | undefined>;
    /** Observes actual renderer dispatch, not per-property support. */
    itemDiagnostic?: (diagnostic: HmiHtmlItemDiagnostic) => void;
    useRuntimeLayerVisibility = false;
    includeMetaCharset = true;
    /** Render invisible items and layers at half opacity for engineering previews without changing model visibility or opacity. */
    includeInvisibleItems = false;
    cultureLcid?: number;
    /** Optional tag value snapshot for rendering mapped properties. */
    tagValues?: ReadonlyMap<string, unknown>;
    /** Evaluated tag-limit states keyed by the same scoped names as tagValues. */
    tagLimitStates?: ReadonlyMap<string, HmiTagLimitState>;
    graphSnapshot?: (control: object) => {
        title: string;
        status: string;
        zoom: number;
        rows: { label: string; selected?: boolean; active?: boolean }[];
        openViewer?: boolean;
        diagramSvg?: string;
    } | undefined;
    simulatedWidgetSvg?: (widget: import("../../screens/base/HmiCustomWidgetContainer.js").HmiCustomWidgetContainer) => Uint8Array | undefined;
    simulatedWidgetEvents?: (widget: import("../../screens/base/HmiCustomWidgetContainer.js").HmiCustomWidgetContainer) => Promise<import("../../screens/base/HmiCustomWidgetContainer.js").HmiWidgetContract["events"]>;
    scriptTrace?: () => readonly string[];
    alarmSnapshot?: (control: HmiAlarmControl | HmiAlarmLineControl) => HmiAlarmDisplayData | undefined;
    /**
     * Supplies a table snapshot. The supplied order breaks ties in the table's saved sort, and
     * is kept when there is no sort. Row keys are saved column names. An undefined
     * result means the archive is unavailable. Use Date for timestamps and scalar values for cells.
     * Wrap a cell in HmiOnlineTableCellValue to supply its quality.
     */
    onlineTableRows?: (control: HmiOnlineTableControl) => ReadonlyArray<ReadonlyMap<string, unknown>> | undefined;
    /** Selected user archive record IDs for this particular mounted table. */
    archiveSelection?: (control: HmiOnlineTableControl) => ReadonlySet<number> | undefined;
    /** Raw input samples from attached Tag Logging segments, optionally restricted to a projected time window. */
    performanceHistory?: {
        attached: boolean;
        window(frame: {mode?:number; begin?:string; end?:string; length?:number; lengthUnit?:number;
            inPast?:number; inPastUnit?:number}): {from:number; to:number} | undefined;
        stateChanges(source: string, states: readonly {name: string; minimum: number; maximum: number}[], range?: {from:number; to:number}):
            {entries: readonly number[]; pairs: number; gaps: number; unmapped: number} | undefined;
        sources(tag: string, range?: {from:number; to:number}): readonly {source: string; from: number; to: number; good: number; bad: number;
            minimum?: number; maximum?: number; latest?: number}[];
    };
    /** A supplied empty series is authoritative and disables preview waveforms. */
    trendSnapshot?: (control: HmiTrendControlBase) => {
        from: number; to: number; running: boolean;
        series: readonly { number: number; points: readonly {time: number; value: number | null; quality?: string; breakBefore?: boolean}[] }[];
    } | undefined;
    /** Supplies paired samples keyed by trend number, in their original order. */
    functionTrendSeries?: (control: HmiFunctionTrendControl) => readonly HmiFunctionTrendSeries[] | undefined;
    /** Supplies evaluated timeframes and operand intervals keyed by saved names. */
    performanceGanttSnapshots?: (control: HmiPerformanceGanttControl) => readonly HmiPerformanceGanttSnapshot[] | undefined;
    /** How the target visualization selects a row when a multi-bit mapping is active. */
    multiBitSelection?: HmiMultiBitSelection;
    missingScreenPlaceholderCssClass = "hmi-missing-screen";
    unsupportedItemPlaceholderCssClass = "hmi-unsupported-item";
}

export enum HmiTagLimitState {
  WithinLimits = "WithinLimits",
  AboveUpperLimit = "AboveUpperLimit",
  BelowLowerLimit = "BelowLowerLimit",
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
  /** Start a new segment without dropping this measurement. */
  breakBefore?: boolean;
}

export interface HmiPerformanceGanttSnapshot {
  timeframe: string;
  start: Date;
  end: Date;
  lanes: readonly HmiPerformanceGanttLane[];
}

export interface HmiPerformanceGanttLane {
  equipment: string;
  operand: string;
  intervals: readonly HmiPerformanceGanttInterval[];
  periodSeconds?: number;
  frequency?: number;
}

export interface HmiPerformanceGanttInterval {
  start: Date;
  end: Date;
  tooltip?: string;
  color?: HmiColor;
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
