import { panelPickerStyle } from "./panel-picker-style.js";
import { summarizeTrendSamples } from "./trend-statistics.js";
import { downloadTrendCsv, formatFunctionTrendCsv, formatTrendCsv, trendCsvFileName } from "./trend-csv.js";

const trendControlProperties = {
  runtimeData: String,
  xyRuntimeData: String,
  xyViewport: String,
  archiveData: String,
  exportFileName: String,
  exportFormatName: String,
  exportSelection: String,
  exportShowDialog: String,
  exportFileNameChangeable: String,
  controlName: String,
  typeName: String,
  chartTitle: String,
  chartStyle: String,
  windowBackgroundColor: String,
  pens: String,
  valueAxes: String,
  xValueAxes: String,
  trendWindows: String,
  connectTrendWindows: String,
  trendWindowDividerWidth: String,
  trendWindowDividerColor: String,
  reverseTrendWindowOrder: String,
  timeAxes: String,
  displayChartTitle: String,
  showToolbar: String,
  showToolbarTooltips: String,
  toolbarAlignment: String,
  toolbarButtonSize: String,
  toolbarButtons: String,
  showStatusBar: String,
  statusBarText: String,
  statusBarPanels: String,
  showStatusBarTooltips: String,
  displayPenIcons: String,
  useTrendNameAsLabel: String,
  displayValueBar: String,
  useGraphicValueBar: String,
  showValueBarInXAxis: String,
  displayStatisticRulers: String,
  useGraphicStatisticRulers: String,
  statisticRulerColor: String,
  statisticRulerWidth: String,
  displayScrollMechanism: String,
  scrollBarVisibility: String,
  chartLiveMode: String,
  autoScale: String,
  xAxisScaleVisible: String,
  xAxisInTrendColor: String,
  xAxisAlignment: String,
  xAxisLabel: String,
  xAxisDateVisible: String,
  xAxisDateFormat: String,
  xAxisFlipped: String,
  xAxisVertical: String,
  timeFormat: String,
  timeBase: String,
  projectTimeZone: String,
  displayMilliseconds: String,
  xAxisTimeSpan: String,
  xAxisTimeSpanUnit: String,
  xAxisGridVisible: String,
  majorGridVisible: String,
  minorGridVisible: String,
  gridInTrendColor: String,
  foregroundTrendGrid: String,
  foregroundPen: String,
  rulerLayer: String,
  yAxisScaleVisible: String,
  yAxisInTrendColor: String,
  yAxisAlignment: String,
  yAxisLabel: String,
  yAxisGridVisible: String,
  showPercentageAxis: String,
  relativeAxisView: String,
  percentageAxisAlignment: String,
  minimumValue: String,
  maximumValue: String,
  yAxisDecimalPlaces: String,
};

type TrendControlPropertyName = keyof typeof trendControlProperties;
type TimeLabel = {
  primary: string;
  secondary: string;
};

interface TrendPen {
  number: number;
  name?: string;
  label?: string;
  trendWindowName?: string;
  renderWindowName?: string;
  timeAxisName?: string;
  xValueAxisName?: string;
  xDataSourceName?: string;
  yDataSourceName?: string;
  color?: string;
  visible?: boolean;
  width?: number;
  lineType?: number;
  barWidthPercent?: number;
  style?: number;
  fill?: boolean;
  fillColor?: string;
  lowerLimitColoring?: boolean;
  lowerLimit?: number;
  lowerLimitColor?: string;
  upperLimitColoring?: boolean;
  upperLimit?: number;
  upperLimitColor?: string;
  uncertainColoring?: boolean;
  uncertainColor?: string;
  showAlarms?: boolean;
  valueAlignment?: "Top" | "Center" | "Bottom";
  marker?: string;
  markerColor?: string;
  markerSize?: number;
  minimum?: number;
  maximum?: number;
  axisScaleType?: number;
  exponentialFormat?: boolean;
  autoDecimalPlaces?: boolean;
  decimalPlaces?: number;
  valueAxisDivisionCount?: number;
  valueAxisAutoScale?: boolean;
  valueAxisName?: string;
  valueAxisVisible?: boolean;
  valueAxisColor?: string;
  valueAxisInTrendColor?: boolean;
  valueAxisAlignment?: "Left" | "Right";
  valueAxisLabel?: string;
  unit?: string;
}

interface NumericXAxis {
  name?: string;
  trendWindowName?: string;
  label?: string;
  minimum?: number;
  maximum?: number;
  visible?: boolean;
  autoRange?: boolean;
  divisionCount?: number;
  decimalPlaces?: number;
  scaleType?: number;
  exponentialFormat?: boolean;
  color?: string;
  alignment?: string;
}

interface RuntimeTrendData {
  backup?: {from:number;to:number;window?:RuntimeTrendData};
  series: {number: number; points: {time: number; value: number | null; quality?: string; breakBefore?: boolean}[]}[];
  from: number; to: number; ruler?: number; rulerEnabled?: boolean;
  selectionMode?: string; statisticsArea?: number[]; statisticsEnabled?: boolean; running?: boolean;
  zoomY?: [number, number]; zoomReference?: { from: number; to: number }; zoomSelecting?: TrendZoomMode;
  measurementPoints?: number;
  measurementProgress?: { available: number; requested: number };
}
interface FunctionTrendPoint { x: number | null; y: number | null; quality?: string; breakBefore?: boolean }
type FunctionTrendSamples = ReadonlyMap<number, readonly FunctionTrendPoint[]>;
type TrendTimeSelection = { from: number; to: number } | { from: number; measurementPoints: number };
export interface TrendCompanionFormat {
  decimalPlaces: number;
  exponential: boolean;
  timeFormat: "twelve-hour" | "twenty-four-hour";
  milliseconds: boolean;
  dateFormat: string | null;
  showDate: boolean;
  timeZone: string | null | undefined;
}
export interface TrendCompanionAppearance { foreground: string; background: string }
interface TrendCompanionRow {
  values: Record<string, unknown>;
  sourceFormat: TrendCompanionFormat;
  sourceAppearance: TrendCompanionAppearance;
}
interface TrendZoomArea {
  from: number; to: number; zoomY: [number, number]; zoomReference: { from: number; to: number };
  originalScrollFrom?: number;
}
interface FunctionTrendViewport {
  from: number; to: number; zoomY: [number, number]; mode?: TrendZoomMode;
}
interface TrendPlotPoint { x: number; y: number }
interface TrendZoomDrag {
  pointerId: number; capture: HTMLElement; rect: DOMRect; rotated: boolean; box?: HTMLElement; listeners: AbortController;
  from: number; to: number; flipped: boolean; x: number; y: number;
  measuredPoints?: readonly TrendPlotPoint[];
  pan?: { before?: TrendZoomArea; scrollFrom?: number; frame?: number; moveTime: boolean };
}
const zoomLabels = { Area: "Zoom area", BothAxes: "Zoom +/-", Time: "Zoom time axis", Value: "Zoom value axis",
  Move: "Move trend area", MoveValue: "Move axes area", Original: "Original view" } as const;
type TrendZoomCommand = keyof typeof zoomLabels;
type TrendZoomMode = Exclude<TrendZoomCommand, "Original">;
interface TrendScrollRange {
  first: number;
  last: number;
  duration: number;
  archiveFirst?: number;
  archiveLast?: number;
}
type TrendArchiveNavigation = "First" | "Previous" | "Next" | "Last";
interface TrendRulerState {
  enabled: boolean;
  time?: number;
  windowName?: string;
}
function plotPoint(event: PointerEvent, rect: DOMRect, rotated: boolean) {
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;
  return rotated ? [y, 1 - x] as const : [x, y] as const;
}

interface TrendRulerTarget {
  rotated: boolean;
  left: number;
  width: number;
  from: number;
  to: number;
  flipped: boolean;
  windowName?: string;
}
interface TrendStatisticsState {
  enabled: boolean;
  area?: [number, number];
  windowName?: string;
}
const toolbarIds: Record<string, number> = {Ruler:6,ZoomArea:7,OriginalView:13,StartStop:19,DefineStatisticsArea:20,CalculateStatistics:21};
const xAxisRowHeight = 3.6;

export class HmiTrendControl extends HTMLElement {
  static get observedAttributes(): string[] {
    return Object.keys(trendControlProperties).map(toKebabCase);
  }

  private _controlName = "";
  private _typeName = "Trend control";
  private readonly axisLayout = typeof ResizeObserver === "undefined" ? undefined :
    new ResizeObserver(entries => {
      for (const entry of entries) if (entry.target.isConnected) fitAxisLabels(entry.target as HTMLElement);
    });
  private readonly root = this.attachShadow({ mode: "open" });
  private selectionStart?: number;
  private scrollFrom?: number;
  private scrollRange?: TrendScrollRange;
  private ruler?: TrendRulerState;
  private rulerDrag?: { pointerId: number; target: TrendRulerTarget; previous: TrendRulerState };
  private statistics?: TrendStatisticsState;
  private statisticsBounds?: [number, number];
  private statisticsInput?: { bounds: [number, number]; data: RuntimeTrendData; pens: TrendPen[] };
  private rulerInput?: { time: number; data: RuntimeTrendData; pens: TrendPen[] };
  private statisticResultRows: TrendCompanionRow[] = [];
  private statisticsDialog?: HTMLDialogElement;
  private exportInput?: { data: RuntimeTrendData; pens: TrendPen[] };
  private exportDialog?: HTMLDialogElement;
  private statisticsDrag?: { pointerId: number; target: TrendRulerTarget; handle: 0 | 1; area: [number, number] };
  private displayedInterval?: Pick<RuntimeTrendData, "from" | "to" | "selectionMode" | "zoomSelecting">;
  private pausedSnapshot?: RuntimeTrendData;
  private pausedFunctionTrendData?: string;
  private functionExportInput?: { samples: FunctionTrendSamples; pens: readonly TrendPen[]; visible: ReadonlySet<number> };
  private resumeWhenStatisticsCloses = false;
  private relativeAxis = false;
  private relativeAvailable = false;
  private rulerEnabled = false;
  private statisticsEnabled = false;
  private foregroundWindow?: string;
  private foregroundOptions = new Map<string, number[]>();
  private readonly foregroundPens = new Map<string, number>();
  private plotBackgroundColor = "#ffffff";
  private companionEvaluationActive = false;
  private companionSpaceOwner?: HTMLElement;
  private readonly trendGroups = new Map<string, TrendPen[]>();
  private readonly trendVisibility = new Map<number, boolean>();
  private propertiesEditor?: HTMLDialogElement;
  private timeRangeAvailable = false;
  private trendSelectionEditor?: HTMLDialogElement;
  private zoomMode?: TrendZoomMode;
  private lastActivation?: number;
  private zoomArea?: TrendZoomArea;
  private zoomDrag?: TrendZoomDrag;
  private zoomPoints?: TrendPlotPoint[];
  private pausedForZoom = false;
  private selectedTimeRange?: TrendTimeSelection;
  private timeRangeEditor?: { dialog: HTMLDialogElement; snapshot: RuntimeTrendData };
  constructor() {
    super();
    this.root.addEventListener?.('click', event => {
      const statisticsButton = event.target instanceof Element
        ? event.target.closest<HTMLButtonElement>("[data-trend-toggle-statistics]") : null;
      if (statisticsButton && !statisticsButton.disabled) {
        this.toggleStatistics(statisticsButton.getAttribute("aria-pressed") !== "true");
        return;
      }
      const calculateButton = event.target instanceof Element
        ? event.target.closest<HTMLButtonElement>("[data-trend-calculate-statistics]") : null;
      if (calculateButton && !calculateButton.disabled) {
        this.openStatisticsDialog();
        return;
      }
      const exportButton = event.target instanceof Element
        ? event.target.closest<HTMLButtonElement>("[data-trend-export]") : null;
      if (exportButton && !exportButton.disabled) {
        this.exportTrendData();
        return;
      }
      const rulerButton = event.target instanceof Element
        ? event.target.closest<HTMLButtonElement>("[data-trend-toggle-ruler]") : null;
      if (rulerButton && !rulerButton.disabled) {
        this.toggleValueRuler();
        this.root.querySelector<HTMLButtonElement>("[data-trend-toggle-ruler]:not(:disabled)")?.focus({ preventScroll: true });
        return;
      }
      const updateButton = event.target instanceof Element
        ? event.target.closest<HTMLButtonElement>("[data-trend-toggle-update]") : null;
      if (updateButton && !updateButton.disabled) {
        this.toggleDisplayUpdate();
        return;
      }
      const archiveButton = event.target instanceof Element
        ? event.target.closest<HTMLButtonElement>("[data-trend-archive-navigation]") : null;
      if (archiveButton && !archiveButton.disabled) {
        this.navigateArchive(archiveButton.dataset.trendArchiveNavigation);
        return;
      }
      const properties = event.target instanceof Element
        ? event.target.closest<HTMLButtonElement>("[data-trend-properties]") : null;
      if (properties && !properties.disabled) {
        this.openProperties();
        return;
      }
      const trendSelectionButton = event.target instanceof Element
        ? event.target.closest<HTMLButtonElement>("[data-trend-select-trends]") : null;
      if (trendSelectionButton && !trendSelectionButton.disabled) {
        this.openTrendSelectionEditor();
        return;
      }
      const foregroundButton = event.target instanceof Element
        ? event.target.closest<HTMLButtonElement>("[data-trend-foreground-navigation]") : null;
      if (foregroundButton && !foregroundButton.disabled) {
        this.navigateForeground(foregroundButton.dataset.trendForegroundNavigation === "Next" ? 1 : -1);
        return;
      }
      const plotRoot = event.isTrusted ? findTrendPlot(event)?.getRootNode() : undefined;
      if (plotRoot && plotRoot instanceof ShadowRoot && plotRoot.host instanceof HmiTrendControl) {
        const name = plotRoot.host.dataset.trendWindow ?? "";
        if (this.foregroundOptions.has(name)) this.foregroundWindow = name;
      }
      const relativeButton = event.target instanceof Element
        ? event.target.closest<HTMLButtonElement>("[data-trend-toggle-relative-axis]") : null;
      if (relativeButton && !relativeButton.disabled) {
        this.toggleRelativeAxis();
        this.root.querySelector<HTMLButtonElement>("[data-trend-toggle-relative-axis]")?.focus({ preventScroll: true });
        return;
      }
      const timeRangeButton = event.target instanceof Element
        ? event.target.closest<HTMLButtonElement>("[data-trend-select-time-range]") : null;
      if (timeRangeButton && !timeRangeButton.disabled) {
        this.openTimeRangeEditor();
        return;
      }
      const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('[data-trend-action]') : null;
      if (button && !button.disabled) {
        this.dispatchEvent(new CustomEvent('hmi-trend-action',{bubbles:true,composed:true,detail:{id:Number(button.dataset.trendAction)}}));
        return;
      }
      const zoom = event.target instanceof Element
        ? event.target.closest<HTMLButtonElement>("[data-trend-zoom-command]") : null;
      const command = zoom?.dataset.trendZoomCommand;
      if (zoom && !zoom.disabled && isTrendZoomCommand(command)) {
        this.toggleZoom(command);
      } else if (event instanceof MouseEvent && event.isTrusted && event.button === 0 &&
        (this.zoomMode === "BothAxes" || this.zoomMode === "Time" || this.zoomMode === "Value") && findTrendPlot(event)) {
        this.stepAxisZoom(this.zoomMode, event.shiftKey);
      }
    });
    const fraction = (event: PointerEvent): number | undefined => {
      const plot = event.target instanceof Element ? event.target.closest('.plot') : null;
      if (!plot) return undefined; const rect = plot.getBoundingClientRect();
      const rotated = readBooleanAttribute(this, "x-axis-vertical", false);
      if ((rotated ? rect.height : rect.width) <= 0) return undefined;
      const value = clamp(plotPoint(event, rect, rotated)[0], 0, 1);
      return this.getAttribute('x-axis-flipped') === 'true' ? 1-value : value;
    };
    this.root.addEventListener?.('pointerdown', event => { this.selectionStart = fraction(event as PointerEvent); });
    this.root.addEventListener?.("pointerdown", event => {
      if (!(event instanceof PointerEvent) || !event.isTrusted || !event.isPrimary || event.button !== 0 ||
        this.rulerDrag || this.statisticsDrag) return;
      if (this.zoomMode || this.displayedInterval?.zoomSelecting) {
        this.selectionStart = undefined;
        if (this.zoomMode === "Area" || isPanZoomMode(this.zoomMode)) this.startZoomDrag(event, this.zoomMode);
        return;
      }
      if (this.startStatisticsDrag(event) || !this.ruler?.enabled) return;
      const target = this.getRulerTarget(event);
      if (!target) return;
      this.setPointerCapture(event.pointerId);
      this.rulerDrag = { pointerId: event.pointerId, target, previous: { ...this.ruler } };
      this.selectionStart = undefined;
      event.preventDefault();
      event.stopPropagation();
      this.placeRuler(target, event);
      this.updateRuler(false);
    }, true);
    this.root.addEventListener?.("pointerup", event => {
      if (!(event instanceof PointerEvent) || event.button !== 0 || !this.ruler?.enabled || this.rulerDrag || this.statisticsDrag || this.zoomMode) return;
      const target = this.getRulerTarget(event);
      if (!target) return;
      this.placeRuler(target, event);
      this.selectionStart = undefined;
      event.stopPropagation();
      this.updateRuler();
    }, true);
    this.addEventListener?.("pointermove", event => {
      if (event.pointerId === this.statisticsDrag?.pointerId) this.moveStatisticsDrag(event);
      if (event.pointerId !== this.rulerDrag?.pointerId) return;
      this.placeRuler(this.rulerDrag.target, event);
      this.paintDraggedRuler();
    });
    this.addEventListener?.("pointerup", event => {
      if (event.pointerId === this.statisticsDrag?.pointerId) {
        this.moveStatisticsDrag(event);
        const { area, target } = this.statisticsDrag;
        if (area[0] > area[1]) [area[0], area[1]] = [area[1], area[0]];
        this.statistics = { enabled: true, area, windowName: target.windowName };
        this.statisticsDrag = undefined;
        this.renderPreservingWindowScroll();
        this.notifyStatistics();
      }
      if (event.pointerId !== this.rulerDrag?.pointerId) return;
      this.placeRuler(this.rulerDrag.target, event);
      this.rulerDrag = undefined;
      this.updateRuler();
    });
    const cancelRuler = (event: PointerEvent) => {
      if (event.pointerId === this.statisticsDrag?.pointerId) {
        this.cancelStatisticsDrag();
        this.renderPreservingWindowScroll();
      }
      if (event.pointerId !== this.rulerDrag?.pointerId) return;
      this.ruler = this.rulerDrag.previous;
      this.rulerDrag = undefined;
      this.updateRuler(false);
    };
    this.addEventListener?.("pointercancel", cancelRuler);
    this.addEventListener?.("lostpointercapture", cancelRuler);
    this.root.addEventListener?.('pointerup', event => {
      const end = fraction(event as PointerEvent), start = this.selectionStart; this.selectionStart = undefined;
      if (this.displayedInterval?.zoomSelecting || start === undefined || end === undefined || !this.hasAttribute('runtime-data')) return;
      this.dispatchEvent(new CustomEvent('hmi-trend-select',{bubbles:true,composed:true,detail:{start,end}}));
    });
    this.root.addEventListener?.('pointercancel', () => { this.selectionStart = undefined; });
    this.root.addEventListener?.("change", event => {
      const input = event.target;
      const range = this.scrollRange;
      if (!(input instanceof HTMLInputElement) || !input.matches("[data-trend-time-scroll]") || !range) return;
      const from = clamp(range.first + input.valueAsNumber, range.first, range.last);
      if (!Number.isFinite(from)) return;
      this.setDisplayedTime(from, range.duration, this.root.activeElement === input);
    });
  }

  disconnectedCallback(): void {
    this.mounted = false;
    this.axisLayout?.disconnect();
    this.cancelZoomDrag();
    this.propertiesEditor?.remove();
    this.propertiesEditor = undefined;
    this.timeRangeEditor?.dialog.remove();
    this.timeRangeEditor = undefined;
    this.trendSelectionEditor?.remove();
    this.trendSelectionEditor = undefined;
    this.statisticsDialog?.remove();
    this.statisticsDialog = undefined;
    this.exportDialog?.remove();
    this.exportDialog = undefined;
  }

  private exportTrendData(): void {
    if (this.exportDialog) return;
    const selection = this.getAttribute("export-selection") === "1";
    const csv = this.getAttribute("chart-style") === "XYPlot" ? this.exportFunctionTrendCsv(selection) : this.exportTimeTrendCsv(selection);
    this.showTrendExport(csv, selection);
  }

  private exportFunctionTrendCsv(selection: boolean): string {
    const input = this.functionExportInput;
    if (!input) return "";
    return formatFunctionTrendCsv(input.pens.flatMap(pen => {
      if (selection && !input.visible.has(pen.number)) return [];
      return (input.samples.get(pen.number) ?? []).map(point => ({
        ...point, trend: pen.name || `Trend ${pen.number}`, windowName: pen.renderWindowName ?? pen.trendWindowName,
        xTag: pen.xDataSourceName, yTag: pen.yDataSourceName,
      }));
    }));
  }

  private exportTimeTrendCsv(selection: boolean): string {
    const children = [...this.root.querySelectorAll<HmiTrendControl>("hmi-trend-control[data-trend-window]")];
    const rows = (selection && children.length ? children : [this]).flatMap(control => {
      const input = control.exportInput;
      if (!input) return [];
      const [from, to] = control.statisticsBounds ?? [input.data.from, input.data.to];
      const pens = new Map(input.pens.map(pen => [pen.number, pen]));
      return input.data.series.flatMap(series => {
        const pen = pens.get(series.number);
        if (!pen || selection && pen.visible === false) return [];
        return series.points.filter(point => !selection || point.time >= from && point.time <= to).map(point => ({
          ...point, trend: pen.name || `Trend ${pen.number}`, windowName: control.dataset.trendWindow ?? pen.trendWindowName,
        }));
      });
    });
    rows.sort((a, b) => a.time - b.time);
    return formatTrendCsv(rows);
  }

  private showTrendExport(csv: string, selection: boolean): void {
    const savedName = this.getAttribute("export-file-name") || "@OBJECTNAME";
    const initialName = trendCsvFileName(savedName.replace(/@OBJECTNAME/giu, () => this._controlName || this.id || "trend"));
    const download = (name: string) => downloadTrendCsv(this, "hmi-trend-export", name, csv);
    if (!readBooleanAttribute(this, "export-show-dialog", true)) {
      if (csv) download(initialName);
      return;
    }

    const dialog = this.ownerDocument.createElement("dialog");
    dialog.className = "trend-editor";
    dialog.setAttribute("aria-label", "Export trend data");
    dialog.innerHTML = `<form><h2>Export trend data</h2>
      <label>File name<input required></label>
      <p>${csv ? selection ? "Selected samples" : "All supplied samples" : "No samples to export."}</p>
      <footer><button type="button">Cancel</button><button type="submit"${csv ? "" : " disabled"}>Download CSV</button></footer></form>`;
    const filename = dialog.querySelector("input")!;
    filename.value = initialName;
    filename.readOnly = !readBooleanAttribute(this, "export-file-name-changeable", true);
    dialog.querySelector('button[type="button"]')!.addEventListener("click", () => dialog.close());
    dialog.querySelector("form")!.addEventListener("submit", event => {
      event.preventDefault();
      if (!csv) return;
      download(filename.value);
      dialog.close();
    });
    dialog.addEventListener("close", () => {
      if (this.exportDialog !== dialog) return;
      this.exportDialog = undefined;
      dialog.remove();
      this.renderPreservingWindowScroll();
      this.root.querySelector<HTMLButtonElement>("[data-trend-export]:not(:disabled)")?.focus({ preventScroll: true });
    });
    this.exportDialog = dialog;
    this.root.append(dialog);
    dialog.showModal();
  }

  private openStatisticsDialog(): void {
    if (this.statisticsDialog) return;
    const children = [...this.root.querySelectorAll<HmiTrendControl>("hmi-trend-control[data-trend-window]")];
    const evaluated = (children.length ? children : [this]).flatMap(control => {
      const input = control.statisticsInput;
      if (!input) return [];
      const [from, to] = input.bounds;
      const series = new Map(input.data.series.map(trace => [trace.number, trace.points]));
      return input.pens.map((pen, index) => ({
        result: {
          number: pen.number, name: pen.name || `Trend ${pen.number}`, windowName: control.dataset.trendWindow,
          from, to, ...summarizeTrendSamples(series.get(pen.number) ?? [], from, to, pen.lineType),
        },
        sourceFormat: control.readCompanionFormat(pen),
        sourceAppearance: control.readCompanionAppearance(pen, index),
      }));
    });
    const results = evaluated.map(entry => entry.result);
    if (!results.length) return;
    this.statisticResultRows = evaluated.map(({ result: row, sourceFormat, sourceAppearance }) => ({ sourceFormat, sourceAppearance, values: {
      1: row.name, 2: row.number, 4: true, 13: row.minimum, 14: rulerTimestamp(row.minimumTime),
      15: row.maximum, 16: rulerTimestamp(row.maximumTime), 17: row.mean,
      18: row.standardDeviation, 19: row.integral, 20: row.weightedMean, 21: (row.to - row.from) / 1000, 22: row.count,
    } }));
    const dialog = this.ownerDocument.createElement("dialog");
    dialog.className = "trend-editor trend-statistics-dialog";
    dialog.setAttribute("aria-label", "Trend statistics");
    const numberFormat = new Intl.NumberFormat(undefined, { maximumSignificantDigits: 8 });
    const format = (value: number | undefined) => value === undefined ? "—" : escapeHtml(numberFormat.format(value));
    const rows = results.map(row => `<tr><th scope="row">${escapeHtml(row.name)}</th>
      <td>${escapeHtml(row.windowName ?? "—")}</td><td>${format((row.to - row.from) / 1000)}</td>
      <td>${format(row.count)}</td><td>${format(row.minimum)}</td><td>${format(row.maximum)}</td>
      <td>${format(row.mean)}</td><td>${format(row.standardDeviation)}</td>
      <td>${format(row.weightedMean)}</td><td>${format(row.integral)}</td></tr>`).join("");
    dialog.innerHTML = `<h2>Trend statistics</h2><table>
      <thead><tr><th scope="col">Trend</th><th scope="col">Window</th><th scope="col">Duration (s)</th>
      <th scope="col">Count</th><th scope="col">Minimum</th><th scope="col">Maximum</th>
      <th scope="col">Average</th><th scope="col">Standard deviation</th>
      <th scope="col">Weighted average</th><th scope="col">Integral (value × s)</th></tr></thead>
      <tbody>${rows}</tbody></table><footer><button type="button" autofocus>Close</button></footer>`;
    dialog.querySelector("button")!.addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => {
      if (this.statisticsDialog !== dialog) return;
      this.statisticsDialog = undefined;
      dialog.remove();
      this.renderPreservingWindowScroll();
      this.root.querySelector<HTMLButtonElement>("[data-trend-calculate-statistics]:not(:disabled)")?.focus({ preventScroll: true });
    });
    this.statisticsDialog = dialog;
    this.root.append(dialog);
    dialog.showModal();
    this.dispatchEvent(new CustomEvent("hmi-trend-statistics-calculated", {
      bubbles: true, composed: true, detail: { results },
    }));
    this.dispatchEvent(new CustomEvent("hmi-trend-evaluation-change", { bubbles: true, composed: true }));
  }

  private openProperties(): void {
    if (this.propertiesEditor || this.trendSelectionEditor || this.timeRangeEditor || this.statisticsDialog || this.exportDialog) return;
    if (!this.trendGroups.size && !this.timeRangeAvailable) return;
    const dialog = this.ownerDocument.createElement("dialog");
    dialog.className = "trend-editor trend-properties";
    dialog.setAttribute("aria-label", "Trend properties");
    dialog.innerHTML = `<h2>Trend properties</h2>
      <button value="pens" ${this.trendGroups.size ? "" : "disabled"}>Select trends</button>
      <button value="range" ${this.timeRangeAvailable ? "" : "disabled"}>Select time range</button>
      <footer><button value="cancel">Cancel</button></footer>`;
    dialog.querySelectorAll("button").forEach(button => button.addEventListener("click", () => dialog.close(button.value)));
    dialog.addEventListener("close", () => {
      if (this.propertiesEditor !== dialog) return;
      this.propertiesEditor = undefined;
      dialog.remove();
      this.renderPreservingWindowScroll();
      if (dialog.returnValue === "pens") this.openTrendSelectionEditor();
      else if (dialog.returnValue === "range") this.openTimeRangeEditor();
      else this.root.querySelector<HTMLButtonElement>("[data-trend-properties]:enabled")?.focus({ preventScroll: true });
    });
    this.propertiesEditor = dialog;
    this.root.append(dialog);
    dialog.showModal();
  }

  private openTrendSelectionEditor(): void {
    if (!this.trendGroups.size || this.trendSelectionEditor || this.timeRangeEditor) return;
    const dialog = this.ownerDocument.createElement("dialog");
    dialog.className = "trend-editor trend-selection-editor";
    dialog.setAttribute("aria-label", "Select trends");
    dialog.innerHTML = `<form><h2>Select trends</h2>
      <footer><button type="button">Cancel</button><button type="submit">Apply</button></footer></form>`;
    const form = dialog.querySelector("form")!;
    const footer = form.querySelector("footer")!;
    const selections = [...this.trendGroups].map(([windowName, pens]) => {
      const fieldset = this.ownerDocument.createElement("fieldset");
      const caption = (pen: TrendPen) => escapeHtml(pen.name || `Trend ${pen.number}`);
      fieldset.innerHTML = `${windowName ? `<legend>${escapeHtml(windowName)}</legend>` : ""}
        <label>Trend in front<select>${pens.map(pen => `<option value="${pen.number}">${caption(pen)}</option>`).join("")}</select></label>
        <div class="trend-visibility">${pens.map(pen => `<label><input type="checkbox" value="${pen.number}"${pen.visible !== false ? " checked" : ""}> ${caption(pen)}</label>`).join("")}</div>`;
      const select = fieldset.querySelector("select")!;
      const checks = Array.from(fieldset.querySelectorAll("input"));
      const current = this.foregroundPens.get(windowName);
      select.value = String(pens.find(pen => pen.number === current && pen.visible !== false)?.number
        ?? pens.filter(pen => pen.visible !== false).at(-1)?.number ?? pens[0]!.number);
      const protectForeground = () => {
        for (const check of checks) {
          check.disabled = check.value === select.value;
          if (check.disabled) check.checked = true;
        }
      };
      select.addEventListener("change", protectForeground);
      protectForeground();
      form.insertBefore(fieldset, footer);
      return { windowName, pens, select, checks };
    });
    const close = () => {
      this.trendSelectionEditor = undefined;
      dialog.close();
      dialog.remove();
      this.renderPreservingWindowScroll();
      this.root.querySelector<HTMLButtonElement>("[data-trend-select-trends]:not(:disabled)")?.focus({ preventScroll: true });
    };
    footer.querySelector('button[type="button"]')!.addEventListener("click", close);
    dialog.addEventListener("cancel", event => {
      event.preventDefault();
      close();
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      const windows = selections.map(({windowName, pens, select, checks}) => {
        const foreground = Number(select.value);
        this.foregroundPens.set(windowName, foreground);
        const visible: number[] = [];
        for (const [index, check] of checks.entries()) {
          const pen = pens[index]!;
          if (check.checked !== (pen.visible !== false)) this.trendVisibility.set(pen.number, check.checked);
          if (check.checked) visible.push(pen.number);
        }
        return { windowName: windowName || undefined, foreground, visible };
      });
      close();
      this.dispatchEvent(new CustomEvent("hmi-trend-selection-change", {
        bubbles: true, composed: true, detail: { windows },
      }));
    });
    this.trendSelectionEditor = dialog;
    this.root.append(dialog);
    dialog.showModal();
  }

  private openTimeRangeEditor(): void {
    const interval = this.displayedInterval;
    const snapshot = this.pausedSnapshot ?? parseRuntimeData(this, false);
    if (!interval || !snapshot || this.timeRangeEditor) return;
    const from = new Date(interval.from), to = new Date(interval.to);
    if (!Number.isFinite(from.getTime()) || !Number.isFinite(to.getTime())) return;
    const dialog = this.ownerDocument.createElement("dialog");
    dialog.className = "trend-editor trend-time-range-editor";
    dialog.setAttribute("aria-label", "Select time range");
    dialog.innerHTML = `<form>
      <h2>Select time range</h2>
      <label>Start time (UTC)<input name="from" type="datetime-local" step="0.001" required autofocus></label>
      <label>Set range by<select name="mode">
        <option value="end">End time</option><option value="duration">Duration</option><option value="points">Number of measurement points</option>
      </select></label>
      <label>End time (UTC)<input name="to" type="datetime-local" step="0.001" required></label>
      <label hidden>Duration (seconds)<input name="duration" type="number" step="0.001" min="0.001" required disabled></label>
      <label hidden>Measurement points<input name="points" type="number" step="1" min="1" required disabled></label>
      <p role="alert" hidden></p>
      <footer><button type="button">Cancel</button><button type="submit">Apply</button></footer>
    </form>`;
    const start = dialog.querySelector<HTMLInputElement>("[name=from]")!;
    const end = dialog.querySelector<HTMLInputElement>("[name=to]")!;
    const duration = dialog.querySelector<HTMLInputElement>("[name=duration]")!;
    const points = dialog.querySelector<HTMLInputElement>("[name=points]")!;
    const mode = dialog.querySelector<HTMLSelectElement>("[name=mode]")!;
    const error = dialog.querySelector("[role=alert]") as HTMLElement;
    start.value = from.toISOString().slice(0, -1);
    end.value = to.toISOString().slice(0, -1);
    duration.value = String((interval.to - interval.from) / 1000);
    const countSelection = this.selectedTimeRange && "measurementPoints" in this.selectedTimeRange ? this.selectedTimeRange : undefined;
    const configuredPoints = parseTimeAxes(this.getAttribute("time-axes"))[0]?.configuration.measurementPoints;
    points.value = String(countSelection?.measurementPoints ?? configuredPoints ?? 1);
    if (countSelection) mode.value = "points";
    const showModeFields = () => {
      for (const [input, fieldMode] of [[end, "end"], [duration, "duration"], [points, "points"]] as const) {
        input.disabled = mode.value !== fieldMode;
        input.parentElement!.hidden = input.disabled;
      }
      error.hidden = true;
    };
    mode.addEventListener("change", showModeFields);
    showModeFields();
    dialog.querySelector('button[type="button"]')!.addEventListener("click", () => this.closeTimeRangeEditor());
    dialog.addEventListener("cancel", event => {
      event.preventDefault();
      this.closeTimeRangeEditor();
    });
    dialog.querySelector("form")!.addEventListener("submit", event => {
      event.preventDefault();
      const startTime = start.valueAsNumber;
      if (mode.value === "points") {
        const measurementPoints = points.valueAsNumber;
        if (Number.isFinite(new Date(startTime + 1).getTime()) && Number.isSafeInteger(measurementPoints) && measurementPoints > 0) {
          this.applyTimeRange({ from: startTime, measurementPoints });
          return;
        }
        error.textContent = "Enter a start time and a positive whole number of measurement points.";
        error.hidden = false;
        return;
      }
      const endTime = mode.value === "duration" ? startTime + Math.round(duration.valueAsNumber * 1000) : end.valueAsNumber;
      if (!Number.isFinite(startTime) || !Number.isFinite(new Date(endTime).getTime()) || endTime <= startTime) {
        error.textContent = "Enter an end time after the start time.";
        error.hidden = false;
        return;
      }
      this.applyTimeRange({ from: startTime, to: endTime });
    });
    this.timeRangeEditor = { dialog, snapshot };
    this.root.append(dialog);
    dialog.showModal();
  }

  private closeTimeRangeEditor(): void {
    const dialog = this.timeRangeEditor?.dialog;
    if (!dialog) return;
    this.timeRangeEditor = undefined;
    dialog.close();
    dialog.remove();
    this.renderPreservingWindowScroll();
    this.root.querySelector<HTMLButtonElement>("[data-trend-select-time-range]:not(:disabled)")?.focus({ preventScroll: true });
  }

  private applyTimeRange(selection: TrendTimeSelection): void {
    const snapshot = this.pausedSnapshot ?? parseRuntimeData(this, false) ?? this.timeRangeEditor?.snapshot;
    if (!snapshot) return;
    const wasPaused = this.pausedSnapshot !== undefined;
    this.resumeDisplayUpdate();
    this.pausedSnapshot = snapshot;
    this.selectedTimeRange = selection;
    if (snapshot.backup && selection.from <= snapshot.backup.to) {
      if ("to" in selection) {
        if (selection.to >= snapshot.backup.from) this.requestBackup(selection.from, selection.to);
      } else this.requestBackup(selection.from, undefined, selection.measurementPoints);
    }
    if (this.statistics?.enabled) this.statistics = { enabled: true };
    this.closeTimeRangeEditor();
    if (!wasPaused) this.notifyDisplayUpdate();
    this.dispatchEvent(new CustomEvent("hmi-trend-time-range-change", {
      bubbles: true, composed: true, detail: { ...selection },
    }));
    if (this.statistics?.enabled) this.notifyStatistics();
  }

  private getRulerTarget(event: PointerEvent, mode = "ruler"): TrendRulerTarget | undefined {
    const plot = event.composedPath().find((node): node is HTMLElement =>
      node instanceof HTMLElement && node.matches(".plot:not(.window-layout)"));
    const root = plot?.getRootNode();
    const control = root instanceof ShadowRoot ? root.host : undefined;
    if (!(control instanceof HmiTrendControl) || !plot || !control.displayedInterval) return undefined;
    const { from, to, selectionMode } = control.displayedInterval;
    if (selectionMode && selectionMode !== mode) return undefined;
    const rect = plot.getBoundingClientRect();
    const rotated = readBooleanAttribute(control, "x-axis-vertical", false);
    const left = rotated ? rect.top : rect.left, width = rotated ? rect.height : rect.width;
    if (width <= 0) return undefined;
    return { left, width, rotated, from, to, flipped: readBooleanAttribute(control, "x-axis-flipped", false),
      windowName: control.dataset.trendWindow };
  }

  private placeRuler(target: TrendRulerTarget, event: PointerEvent): void {
    if (!this.ruler) return;
    this.ruler.time = rulerTimeAtPointer(target, event);
    this.ruler.windowName = target.windowName;
  }

  private paintDraggedRuler(): void {
    const time = this.ruler?.time;
    if (time === undefined) return;
    for (const control of [this, ...this.root.querySelectorAll<HmiTrendControl>("hmi-trend-control[data-trend-window]")]) {
      const ruler = control.root.querySelector<HTMLElement>(".value-bar");
      if (ruler && control.displayedInterval) {
        const flipped = readBooleanAttribute(control, "x-axis-flipped", false);
        ruler.style.left = `${runtimePosition(control.displayedInterval, time, flipped)}%`;
      }
    }
  }

  private startStatisticsDrag(event: PointerEvent): boolean {
    const handle = event.composedPath().find((node): node is HTMLElement =>
      node instanceof HTMLElement && node.matches(".statistic-handle"));
    if (!handle) return false;
    const target = this.getRulerTarget(event, "statistics");
    const root = handle.getRootNode();
    const control = root instanceof ShadowRoot ? root.host : undefined;
    if (!target || !(control instanceof HmiTrendControl) || !control.statisticsBounds) return false;
    this.setPointerCapture(event.pointerId);
    this.statisticsDrag = {
      pointerId: event.pointerId, target, handle: handle.dataset.statisticBound === "0" ? 0 : 1,
      area: [...control.statisticsBounds],
    };
    this.selectionStart = undefined;
    event.preventDefault();
    event.stopPropagation();
    return true;
  }

  private toggleZoom(command: TrendZoomCommand): void {
    const functionTrend = this.getAttribute("chart-style") === "XYPlot";
    const functionSnapshot = this.pausedFunctionTrendData ?? this.getAttribute("xy-runtime-data");
    const wasPaused = functionTrend ? this.pausedFunctionTrendData !== undefined : this.pausedSnapshot !== undefined;
    const snapshot = this.pausedSnapshot ?? parseRuntimeData(this, false);
    if (functionTrend ? functionSnapshot === null : !snapshot) return;
    this.cancelZoomDrag();
    const buttons = parseToolbarButtons(this).filter(isEnabledTrendButton);
    const reset = command === "Original" || (isPanZoomMode(command) && this.zoomMode === command) ||
      (this.zoomMode === command || (!this.zoomMode && this.zoomArea !== undefined)) &&
      !buttons.some(button => button.zoomCommand === "Original");
    if (reset) {
      if (this.zoomArea) this.scrollFrom = this.zoomArea.originalScrollFrom;
      this.zoomArea = undefined;
      this.zoomMode = undefined;
    } else {
      this.zoomMode = this.zoomMode === command ? undefined : command;
    }
    if (this.zoomMode && !wasPaused) {
      if (functionTrend) this.pausedFunctionTrendData = functionSnapshot ?? undefined;
      else this.pausedSnapshot = snapshot;
      this.pausedForZoom = true;
    } else if (!this.zoomMode && !this.zoomArea && this.pausedForZoom &&
      !this.statistics?.enabled && !buttons.some(button => button.togglesDisplayUpdate === true)) {
      this.pausedSnapshot = undefined;
      this.pausedFunctionTrendData = undefined;
      this.pausedForZoom = false;
    }
    this.renderPreservingWindowScroll();
    this.root.querySelector<HTMLButtonElement>(`[data-trend-zoom-command="${command}"]:not(:disabled)`)?.focus({ preventScroll: true });
    if (wasPaused !== (functionTrend ? this.pausedFunctionTrendData !== undefined : this.pausedSnapshot !== undefined))
      this.notifyDisplayUpdate();
    if (reset) this.notifyZoom();
  }

  private stepAxisZoom(mode: "BothAxes" | "Time" | "Value", zoomOut: boolean): void {
    const interval = this.getZoomInterval();
    if (!interval) return;
    const { from, to } = interval;
    const before = this.zoomArea;
    const reference = before?.zoomReference ?? { from, to };
    const [top, bottom] = before?.zoomY ?? [0, 100];
    const factor = zoomOut ? 2 : 0.5;
    const timeCenter = (from + to) / 2;
    const timeHalf = Math.min(reference.to - reference.from, (to - from) * factor) / 2;
    const valueCenter = (top + bottom) / 2;
    const valueLimit = top >= 0 && bottom <= 100 ? Math.min(valueCenter, 100 - valueCenter) : 50;
    const valueHalf = Math.min(valueLimit, (bottom - top) * factor / 2);
    const nextFrom = mode === "Value" ? from : timeCenter - timeHalf;
    const nextTo = mode === "Value" ? to : timeCenter + timeHalf;
    const nextY: [number, number] = mode === "Time" ? [top, bottom] : [valueCenter - valueHalf, valueCenter + valueHalf];
    if (nextFrom === nextTo || nextY[0] === nextY[1] ||
      (nextFrom === from && nextTo === to && nextY[0] === top && nextY[1] === bottom)) return;
    this.zoomArea = { from: nextFrom, to: nextTo, zoomY: nextY, zoomReference: reference,
      originalScrollFrom: before ? before.originalScrollFrom : this.scrollFrom };
    this.scrollFrom = undefined;
    this.render();
    this.notifyZoom();
  }

  private getZoomInterval(): { from: number; to: number } | undefined {
    if (this.getAttribute("chart-style") !== "XYPlot") return this.displayedInterval;
    return this.zoomArea ?? readFunctionTrendViewport(this.getAttribute("xy-viewport")) ?? { from: 0, to: 100 };
  }

  private startZoomDrag(event: PointerEvent, mode: "Area" | "Move" | "MoveValue"): void {
    const plot = findTrendPlot(event);
    const root = plot?.getRootNode();
    const control = root instanceof ShadowRoot ? root.host : undefined;
    if (!plot || !(control instanceof HmiTrendControl) || this.zoomDrag) return;
    const interval = control.getZoomInterval();
    if (!interval) return;
    const rect = plot.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const move = isPanZoomMode(mode);
    const box = move ? undefined : this.ownerDocument.createElement("div");
    if (box) {
      box.className = "zoom-box";
      plot.append(box);
    }
    const capture = move ? this : plot;
    capture.setPointerCapture(event.pointerId);
    const rotated = readBooleanAttribute(control, "x-axis-vertical", false);
    const [px, py] = plotPoint(event, rect, rotated);
    const x = clamp(px, 0, 1), y = clamp(py, 0, 1);
    const { from, to } = interval;
    const listeners = new AbortController();
    const pan: TrendZoomDrag["pan"] = move
      ? { before: this.zoomArea, scrollFrom: this.scrollFrom, moveTime: mode === "Move" } : undefined;
    this.zoomDrag = { pointerId: event.pointerId, capture, rect, rotated, box, listeners, from, to, x, y, pan,
      measuredPoints: control.zoomPoints,
      flipped: readBooleanAttribute(control, "x-axis-flipped", false) };
    const options = { capture: true, signal: listeners.signal };
    // Keep tracking the rectangle when native scrollbars take pointer capture.
    this.ownerDocument.addEventListener("pointermove", pointer => {
      if (pointer.pointerId !== event.pointerId) return;
      if (pan) {
        if (pan.frame !== undefined) cancelAnimationFrame(pan.frame);
        pan.frame = requestAnimationFrame(() => this.moveTrendArea(pointer));
      } else {
        this.drawZoomDrag(pointer);
      }
    }, options);
    this.ownerDocument.addEventListener("pointerup", pointer => {
      if (pointer.pointerId !== event.pointerId) return;
      this.finishZoomDrag(pointer);
      pointer.stopPropagation();
    }, options);
    this.ownerDocument.addEventListener("pointercancel", pointer => {
      if (pointer.pointerId === event.pointerId) this.abortZoomDrag();
    }, options);
    this.ownerDocument.defaultView?.addEventListener("blur", () => this.abortZoomDrag(), { signal: listeners.signal });
    this.selectionStart = undefined;
    event.preventDefault();
    event.stopPropagation();
    if (!move) this.drawZoomDrag(event);
  }

  private drawZoomDrag(event: PointerEvent): [number, number, number, number] {
    const { rect, box, x, y } = this.zoomDrag!;
    const [px, py] = plotPoint(event, rect, this.zoomDrag!.rotated);
    const endX = clamp(px, 0, 1), endY = clamp(py, 0, 1);
    const bounds: [number, number, number, number] = [Math.min(x, endX), Math.max(x, endX), Math.min(y, endY), Math.max(y, endY)];
    const [left, right, top, bottom] = bounds;
    if (box) box.style.inset = `${top * 100}% ${(1 - right) * 100}% ${(1 - bottom) * 100}% ${left * 100}%`;
    return bounds;
  }

  private finishZoomDrag(event: PointerEvent): void {
    if (this.zoomDrag?.pan) {
      const moved = this.moveTrendArea(event);
      this.cancelZoomDrag();
      if (moved) this.notifyZoom();
      return;
    }
    const { rect, rotated, from, to, flipped, measuredPoints } = this.zoomDrag!;
    const [left, right, top, bottom] = this.drawZoomDrag(event);
    this.cancelZoomDrag();
    if ((right - left) * (rotated ? rect.height : rect.width) < 3 || (bottom - top) * (rotated ? rect.width : rect.height) < 3) return;
    if (measuredPoints && !containsTwoTrendSamples(measuredPoints, left * 100, right * 100, top * 100, bottom * 100))
      return;
    const time = to - from;
    const [previousTop, previousBottom] = this.zoomArea?.zoomY ?? [0, 100];
    const span = previousBottom - previousTop;
    this.zoomArea = {
      from: from + time * (flipped ? 1 - right : left),
      to: from + time * (flipped ? 1 - left : right),
      zoomY: [previousTop + top * span, previousTop + bottom * span],
      zoomReference: this.zoomArea?.zoomReference ?? { from, to },
      originalScrollFrom: this.zoomArea ? this.zoomArea.originalScrollFrom : this.scrollFrom,
    };
    this.scrollFrom = undefined;
    this.zoomMode = undefined;
    this.render();
    this.notifyZoom();
  }

  private moveTrendArea(event: PointerEvent): boolean {
    const drag = this.zoomDrag;
    const pan = drag?.pan;
    if (!pan || !drag) return false;
    const { rect, from, to, x, y, flipped } = drag;
    const [px, py] = plotPoint(event, rect, drag.rotated);
    const horizontal = px - x, vertical = y - py;
    const deltaTime = pan.moveTime ? (to - from) * horizontal * (flipped ? 1 : -1) : 0;
    const [top, bottom] = pan.before?.zoomY ?? [0, 100];
    const deltaValue = (bottom - top) * vertical;
    const moved = deltaTime !== 0 || deltaValue !== 0;
    this.zoomArea = moved ? { from: from + deltaTime, to: to + deltaTime,
      zoomY: [top + deltaValue, bottom + deltaValue], zoomReference: pan.before?.zoomReference ?? { from, to },
      originalScrollFrom: pan.before ? pan.before.originalScrollFrom : pan.scrollFrom } : pan.before;
    this.scrollFrom = moved ? undefined : pan.scrollFrom;
    this.render();
    return moved;
  }

  private abortZoomDrag(): void {
    const pan = this.zoomDrag?.pan;
    this.cancelZoomDrag();
    if (!pan) return;
    this.zoomArea = pan.before;
    this.scrollFrom = pan.scrollFrom;
    this.render();
  }

  private cancelZoomDrag(): void {
    const drag = this.zoomDrag;
    this.zoomDrag = undefined;
    drag?.listeners.abort();
    if (drag?.pan?.frame !== undefined) cancelAnimationFrame(drag.pan.frame);
    drag?.box?.remove();
    if (drag?.capture.hasPointerCapture(drag.pointerId)) drag.capture.releasePointerCapture(drag.pointerId);
  }

  private notifyZoom(): void {
    const xyPlot = this.getAttribute("chart-style") === "XYPlot";
    const detail = xyPlot ? {
      xPercent: [this.zoomArea?.from ?? 0, this.zoomArea?.to ?? 100],
      yPercent: this.zoomArea?.zoomY ?? [0, 100], zoomed: this.zoomArea !== undefined,
    } : this.displayedInterval
      ? { from: this.displayedInterval.from, to: this.displayedInterval.to, zoomed: this.zoomArea !== undefined }
      : { zoomed: false };
    this.dispatchEvent(new CustomEvent("hmi-trend-zoom-change", {
      bubbles: true, composed: true, detail,
    }));
  }

  private moveStatisticsDrag(event: PointerEvent): void {
    const drag = this.statisticsDrag;
    if (!drag) return;
    drag.area[drag.handle] = rulerTimeAtPointer(drag.target, event);
    const independent = !readBooleanAttribute(this, "connect-trend-windows", true);
    for (const control of [this, ...this.root.querySelectorAll<HmiTrendControl>("hmi-trend-control[data-trend-window]")]) {
      if (!control.displayedInterval || (independent && control.dataset.trendWindow !== drag.target.windowName)) continue;
      const flipped = readBooleanAttribute(control, "x-axis-flipped", false);
      for (const marker of control.root.querySelectorAll<HTMLElement>(`[data-statistic-bound="${drag.handle}"]`))
        marker.style.left = `${runtimePosition(control.displayedInterval, drag.area[drag.handle], flipped)}%`;
    }
  }

  private cancelStatisticsDrag(): void {
    const drag = this.statisticsDrag;
    this.statisticsDrag = undefined;
    if (drag && this.hasPointerCapture(drag.pointerId)) this.releasePointerCapture(drag.pointerId);
  }

  private notifyStatistics(): void {
    this.dispatchEvent(new CustomEvent("hmi-trend-statistics-area-change", {
      bubbles: true, composed: true,
      detail: { enabled: this.statistics?.enabled, statisticsArea: (this.statistics?.area ?? this.statisticsBounds)?.slice(),
        windowName: this.statistics?.windowName },
    }));
  }

  private renderPreservingWindowScroll(): void {
    // Rebuilding the parent must preserve each independent child's viewport.
    const scrollOffsets = new Map(Array.from(this.root.querySelectorAll<HmiTrendControl>("hmi-trend-control[data-trend-window]"),
      window => [window.dataset.trendWindow, window.scrollFrom]));
    this.render();
    for (const window of this.root.querySelectorAll<HmiTrendControl>("hmi-trend-control[data-trend-window]")) {
      const from = scrollOffsets.get(window.dataset.trendWindow);
      if (from === undefined) continue;
      window.scrollFrom = from;
      window.render();
    }
  }

  private navigateForeground(step: 1 | -1): void {
    const name = this.foregroundWindow;
    if (name === undefined) return;
    const options = this.foregroundOptions.get(name);
    if (!options) return;
    const current = options.indexOf(this.foregroundPens.get(name) ?? options.at(-1)!);
    const index = current === -1 ? options.length - 1 : current;
    const number = options[(index + step + options.length) % options.length]!;
    this.foregroundPens.set(name, number);
    this.renderPreservingWindowScroll();
    const command = step === 1 ? "Next" : "Previous";
    this.root.querySelector<HTMLButtonElement>(`[data-trend-foreground-navigation="${command}"]`)?.focus({ preventScroll: true });
    this.dispatchEvent(new CustomEvent("hmi-trend-foreground-change", {
      bubbles: true, composed: true, detail: { number, windowName: name || undefined },
    }));
  }

  private updateRuler(notify = true): void {
    this.renderPreservingWindowScroll();
    if (notify) this.dispatchEvent(new CustomEvent("hmi-trend-ruler-change", {
      bubbles: true, composed: true, detail: { ...this.ruler },
    }));
  }

  private readCompanionFormat(pen: TrendPen): TrendCompanionFormat {
    const axes = parseTimeAxes(this.getAttribute("time-axes"));
    const axis = axes.find(candidate => candidate.name === pen.timeAxisName) ?? axes[0];
    const source = { getAttribute: (name: string) => axis?.attributes[name] ?? this.getAttribute(name) };
    const precision = pen.autoDecimalPlaces === true
      ? automaticDecimalPlaces(pen.minimum ?? 0, pen.maximum ?? 100, pen.axisScaleType ?? 0)
      : pen.decimalPlaces ?? readNumberAttribute(this, "y-axis-decimal-places", 0);
    return {
      decimalPlaces: clamp(Math.trunc(precision), 0, 12),
      exponential: pen.exponentialFormat === true,
      timeFormat: source.getAttribute("time-format")?.toLowerCase() === "twentyfourhour" ? "twenty-four-hour" : "twelve-hour",
      milliseconds: readBooleanAttribute(source, "display-milliseconds", false),
      dateFormat: source.getAttribute("x-axis-date-format"),
      showDate: readBooleanAttribute(source, "x-axis-date-visible", true),
      timeZone: resolveTimeZone(this),
    };
  }

  readCompanionBackground(): string {
    return this.plotBackgroundColor;
  }

  isCompanionEvaluationActive(): boolean {
    return this.companionEvaluationActive;
  }

  reserveCompanionSpace(owner: HTMLElement, height: number): boolean {
    if (this.companionSpaceOwner && this.companionSpaceOwner !== owner) return false;
    const configuredHeight = Number(this.style.height.replace(/px$/u, ""));
    if (!(configuredHeight > 1) || !this.style.height.endsWith("px") || !(height > 0)) return false;
    const maxHeight = Math.max(1, configuredHeight - height) + "px";
    if (this.style.getPropertyValue("--hmi-companion-trend-max-height") !== maxHeight)
      this.style.setProperty("--hmi-companion-trend-max-height", maxHeight);
    this.companionSpaceOwner = owner;
    return true;
  }

  releaseCompanionSpace(owner: HTMLElement): void {
    if (this.companionSpaceOwner !== owner) return;
    this.companionSpaceOwner = undefined;
    this.style.removeProperty("--hmi-companion-trend-max-height");
  }

  private readCompanionAppearance(pen: TrendPen, index: number): TrendCompanionAppearance {
    return { foreground: normalizePenColor(pen.color, index), background: this.plotBackgroundColor };
  }

  readCompanionRows(mode: number): TrendCompanionRow[] {
    if (mode === 2) return this.statisticResultRows;
    if (mode !== 0 && mode !== 1) return [];
    const windows = [...this.root.querySelectorAll<HmiTrendControl>("hmi-trend-control[data-trend-window]")];
    return (windows.length ? windows : [this]).flatMap(control => {
      const input = mode === 0 ? control.rulerInput : control.statisticsInput;
      if (!input) return [];
      const traces = new Map(input.data.series.map(trace => [trace.number, trace.points]));
      return input.pens.map((pen, index) => {
        const values: Record<string, unknown> = { 1: pen.name ?? `Trend ${pen.number}`, 2: pen.number, 3: pen.label, 4: true };
        const points = traces.get(pen.number) ?? [];
        if ("time" in input) {
          values[7] = valueAtRuler(points, input.time, pen.lineType);
          values[8] = rulerTimestamp(input.time);
        } else {
          const [lower, upper] = input.bounds;
          values[9] = valueAtRuler(points, lower, pen.lineType);
          values[10] = rulerTimestamp(lower);
          values[11] = valueAtRuler(points, upper, pen.lineType);
          values[12] = rulerTimestamp(upper);
        }
        return { values, sourceFormat: control.readCompanionFormat(pen), sourceAppearance: control.readCompanionAppearance(pen, index) };
      });
    });
  }

  private toggleDisplayUpdate(): void {
    let closedStatistics = false;
    if (this.getAttribute("chart-style") === "XYPlot") {
      if (this.pausedFunctionTrendData === undefined) {
        const samples = this.getAttribute("xy-runtime-data");
        if (samples === null) return;
        this.pausedFunctionTrendData = samples;
      } else {
        this.pausedFunctionTrendData = undefined;
        this.zoomArea = undefined;
        this.zoomMode = undefined;
        this.pausedForZoom = false;
        this.cancelZoomDrag();
      }
      this.renderPreservingWindowScroll();
    } else if (this.pausedSnapshot) {
      closedStatistics = this.statistics?.enabled === true;
      if (this.statistics) this.statistics = { enabled: false };
      this.resumeDisplayUpdate();
      this.render();
    } else {
      this.pausedSnapshot = parseRuntimeData(this);
      this.renderPreservingWindowScroll();
    }
    this.root.querySelector<HTMLButtonElement>("[data-trend-toggle-update]")?.focus({ preventScroll: true });
    this.notifyDisplayUpdate();
    if (closedStatistics) this.notifyStatistics();
  }

  private toggleValueRuler(): void {
    this.ruler = { ...this.ruler, enabled: !this.rulerEnabled };
    this.updateRuler();
  }

  private toggleRelativeAxis(): void {
    if (!this.relativeAvailable) return;
    this.relativeAxis = !this.relativeAxis;
    this.renderPreservingWindowScroll();
    this.dispatchEvent(new CustomEvent("hmi-trend-relative-axis-change", {
      bubbles: true, composed: true, detail: { enabled: this.relativeAxis },
    }));
  }

  private toggleStatistics(enabled: boolean): void {
    this.cancelStatisticsDrag();
    const area = this.statisticsBounds ?? this.statistics?.area;
    this.statistics = { ...this.statistics, enabled, area };
    const paused = enabled && this.pauseForStatistics();
    const resumed = !enabled && this.resumeWhenStatisticsCloses;
    if (resumed) {
      this.statistics = { enabled: false };
      this.resumeDisplayUpdate();
      this.render();
    } else {
      this.renderPreservingWindowScroll();
    }
    this.root.querySelector<HTMLButtonElement>("[data-trend-toggle-statistics]")?.focus({ preventScroll: true });
    if (paused || resumed) this.notifyDisplayUpdate();
    this.notifyStatistics();
  }

  private pauseForStatistics(): boolean {
    if (this.pausedSnapshot) return false;
    const snapshot = parseRuntimeData(this, false);
    if (!snapshot) return false;
    this.pausedSnapshot = snapshot;
    // Keep an exit available when the configuration omits the Start/Stop command.
    this.resumeWhenStatisticsCloses = !parseToolbarButtons(this).some(button =>
      button.togglesDisplayUpdate === true && button.visible !== false && button.enabled !== false && button.active !== false);
    return true;
  }

  private requestBackup(from?:number, to?:number, measurementPoints?:number): void {
    this.dispatchEvent(new CustomEvent("hmi-trend-backup-range", {
      bubbles:true, composed:true, detail:from === undefined ? {} : {from,to,measurementPoints},
    }));
  }

  private resumeDisplayUpdate(): void {
    if (this.pausedSnapshot?.backup?.window) this.requestBackup();
    this.pausedSnapshot = undefined;
    this.resumeWhenStatisticsCloses = false;
    this.pausedForZoom = false;
    this.zoomMode = undefined;
    this.zoomArea = undefined;
    this.selectedTimeRange = undefined;
    this.cancelZoomDrag();
    this.resetRuntimeViewport();
  }

  private notifyDisplayUpdate(): void {
    this.dispatchEvent(new CustomEvent("hmi-trend-display-update-change", {
      bubbles: true, composed: true,
      detail: { running: this.getAttribute("chart-style") === "XYPlot"
        ? this.pausedFunctionTrendData === undefined : this.pausedSnapshot === undefined },
    }));
  }

  private navigateArchive(command: string | undefined): void {
    const range = this.scrollRange;
    const current = this.displayedInterval?.from;
    if (!this.pausedSnapshot || !range || range.archiveFirst === undefined || range.archiveLast === undefined || current === undefined) return;
    const { archiveFirst, archiveLast, duration } = range;
    const from = command === "First" ? archiveFirst
      : command === "Last" ? archiveLast
      : command === "Previous" && current > archiveFirst ? clamp(current - duration, archiveFirst, archiveLast)
      : command === "Next" && current < archiveLast ? clamp(current + duration, archiveFirst, archiveLast)
      : current;
    if (from !== current) this.setDisplayedTime(from, duration);
  }

  private setDisplayedTime(from: number, duration: number, focusScrollbar = false): void {
    if (this.pausedSnapshot?.backup) {
      this.selectedTimeRange = {from,to:from+duration};
      this.requestBackup(from,from+duration);
    }
    this.scrollFrom = from;
    this.render();
    if (focusScrollbar) this.root.querySelector<HTMLInputElement>("[data-trend-time-scroll]")?.focus({ preventScroll: true });
    this.dispatchEvent(new CustomEvent("hmi-trend-time-scroll", {
      bubbles: true, composed: true, detail: { from, to: from + duration, windowName: this.dataset.trendWindow },
    }));
  }

  private resetRuntimeViewport(): void {
    this.scrollFrom = undefined;
    this.cancelStatisticsDrag();
    if (this.rulerDrag) {
      const { pointerId, previous } = this.rulerDrag;
      this.ruler = previous;
      this.rulerDrag = undefined;
      if (this.hasPointerCapture(pointerId)) this.releasePointerCapture(pointerId);
    }
  }

  get controlName(): string {
    return this._controlName;
  }
  set controlName(value: string | null | undefined) {
    this.setStringProperty("_controlName", value, "");
  }

  get typeName(): string {
    return this._typeName;
  }
  set typeName(value: string | null | undefined) {
    this.setStringProperty("_typeName", value, "Trend control");
  }

  private mounted = false;

  connectedCallback(): void {
    this.mounted = true;
    this.render();
    this.scheduleToolbarAction();
  }

  private scheduleToolbarAction(): void {
    // Child plots inherit toolbar metadata for rendering, but only the owner executes the command.
    if (this.hasAttribute("data-trend-window")) return;
    // Let the host finish synchronizing the data and axes before acting on them.
    queueMicrotask(() => {
      if (!this.isConnected) return;
      const button = parseToolbarButtons(this).find(item => typeof item.activation === "number");
      if (!button || typeof button.activation !== "number" || button.activation === this.lastActivation) return;
      this.lastActivation = button.activation;
      if (button.enabled === false || button.active === false) return;
      if (button.opensProperties === true) this.openProperties();
      else if (button.selectsTrends === true) this.openTrendSelectionEditor();
      else if (isTrendZoomCommand(button.zoomCommand)) this.toggleZoom(button.zoomCommand);
      else if (typeof button.archiveNavigation === "string") this.navigateArchive(button.archiveNavigation);
      else if (button.selectsTimeRange === true) this.openTimeRangeEditor();
      else if (button.exportsData === true) this.exportTrendData();
      else if (button.togglesDisplayUpdate === true) this.toggleDisplayUpdate();
      else if (button.togglesValueRuler === true) this.toggleValueRuler();
      else if (button.togglesStatisticsRulers === true) this.toggleStatistics(!this.statisticsEnabled);
      else if (button.calculatesStatistics === true) this.openStatisticsDialog();
      else if (button.togglesRelativeAxis === true) this.toggleRelativeAxis();
      else if (button.foregroundNavigation === "Previous") this.navigateForeground(-1);
      else if (button.foregroundNavigation === "Next") this.navigateForeground(1);
    });
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue)
      return;
    if (this.mounted && name === "toolbar-buttons") this.scheduleToolbarAction();
    if (name === "archive-data" && !this.selectedTimeRange) return;
    if (name === "xy-runtime-data" && this.pausedFunctionTrendData !== undefined) return;
    if (name === "runtime-data") {
      if (this.pausedSnapshot) {
        const backup = parseRuntimeData(this, false)?.backup;
        const previous = this.pausedSnapshot.backup;
        if (previous || backup) {
          if (!backup && previous?.window) {
            this.selectedTimeRange = undefined;
            this.resetRuntimeViewport();
          }
          this.pausedSnapshot.backup = backup;
          this.render();
        }
        return;
      }
      if (this.timeRangeEditor) return;
      this.resetRuntimeViewport();
      if (this.statistics?.enabled && this.pauseForStatistics()) {
        this.render();
        this.notifyDisplayUpdate();
        this.notifyStatistics();
        return;
      }
    }

    const propertyName = fromKebabCase(name) as TrendControlPropertyName;
    if (propertyName === "controlName" || propertyName === "typeName") {
      (this as unknown as Record<string, string>)[propertyName] = newValue ?? "";
    } else if (trendControlProperties[propertyName] === String) {
      this.render();
    }
  }

  private setStringProperty(field: string, value: string | null | undefined, fallback: string): void {
    const next = value == null || value === "" ? fallback : String(value);
    const fields = this as unknown as Record<string, string>;
    if (fields[field] === next)
      return;

    fields[field] = next;
    this.render();
  }

  private render(): void {
    // Initial attribute reactions run before connectedCallback, including for
    // nested trend windows. Building those windows per attribute is quadratic.
    if (!this.mounted) return;
    if (this.propertiesEditor || this.timeRangeEditor || this.trendSelectionEditor || this.statisticsDialog || this.exportDialog) return;
    const availableData = this.pausedSnapshot ?? parseRuntimeData(this, false);
    const data = availableData ?? parseRuntimeData(this);
    const computed = getComputedStyle(this);
    const backgroundColor = normalizeTransparent(computed.backgroundColor, "#ffffff");
    const windowBackgroundColor = normalizeCssColor(this.getAttribute("window-background-color"), backgroundColor, true);
    this.plotBackgroundColor = windowBackgroundColor;
    const foregroundColor = normalizeTransparent(computed.color, "#5a5d64");
    const borderColor = normalizeTransparent(computed.borderTopColor, "#a8acb2");
    const rawBorderWidth = parseFloat(computed.borderTopWidth);
    const borderWidth = Number.isFinite(rawBorderWidth) ? rawBorderWidth : 0;
    const savedValueAxes = parsePens(this.getAttribute("value-axes"));
    const axesByName = new Map(savedValueAxes.map(axis => [axis.valueAxisName, axis]));
    const savedPens = parsePens(this.getAttribute("pens")).map(pen => {
      const axis = pen.valueAxisName ? axesByName.get(pen.valueAxisName) : undefined;
      const configured = axis ? { ...pen, ...axis, number: pen.number, trendWindowName: pen.trendWindowName, timeAxisName: pen.timeAxisName, renderWindowName: axis.trendWindowName ?? pen.trendWindowName } : pen;
      const visible = this.trendVisibility.get(pen.number);
      return visible === undefined ? configured : { ...configured, visible };
    });
    const trendWindows = parseTrendWindows(this.getAttribute("trend-windows"));
    const separateScrollbars = trendWindows.length > 1 && !readBooleanAttribute(this, "connect-trend-windows", true);
    const visibleTrendWindows = trendWindows.filter(window => window.visible);
    const windowsWithData = new Set(visibleTrendWindows.map(window => window.name));
    const windowPens = trendWindows.length ? savedPens.filter(pen =>
      windowsWithData.has(pen.renderWindowName ?? pen.trendWindowName ?? trendWindows[0]!.name)) : savedPens;
    const xyPlot = this.getAttribute("chart-style") === "XYPlot";
    const range = this.selectedTimeRange;
    const archive = range && (data?.backup?.window ?? parseRuntimeData(this, false, "archive-data"));
    const sourceSnapshot = range && data ? resolveTimeSelection(range, data, archive, windowPens) : data;
    const snapshot = xyPlot ? undefined : sourceSnapshot && (this.zoomArea || this.zoomMode)
      ? { ...sourceSnapshot, ...this.zoomArea, zoomSelecting: this.zoomMode } : sourceSnapshot;
    const functionViewport = xyPlot ? this.zoomArea || this.zoomMode
      ? { from: this.zoomArea?.from ?? 0, to: this.zoomArea?.to ?? 100, zoomY: this.zoomArea?.zoomY ?? [0, 100] as [number, number],
        mode: this.zoomMode }
      : readFunctionTrendViewport(this.getAttribute("xy-viewport")) : undefined;
    const functionSamples = xyPlot ? parseFunctionTrendSamples(this.pausedFunctionTrendData ?? this.getAttribute("xy-runtime-data")) : undefined;
    const xySamples = trendWindows.length ? undefined : functionSamples;
    this.functionExportInput = functionSamples ? {
      samples: functionSamples, pens: savedPens, visible: new Set(windowPens.filter(pen => pen.visible !== false).map(pen => pen.number)),
    } : undefined;
    const scrollRange = !separateScrollbars && !xyPlot && snapshot ? resolveTrendScrollRange(snapshot, windowPens, data?.backup) : undefined;
    this.scrollRange = scrollRange;
    const from = scrollRange && this.scrollFrom !== undefined
      ? clamp(this.scrollFrom, scrollRange.first, scrollRange.last)
      : snapshot?.from;
    const scrolled = snapshot && from !== undefined && from !== snapshot.from && scrollRange
      ? { ...snapshot, from, to: from + scrollRange.duration }
      : undefined;
    const runtime = scrolled ?? snapshot;
    this.exportInput = availableData && runtime ? { data: runtime, pens: savedPens } : undefined;
    this.displayedInterval = runtime && {
      from: runtime.from, to: runtime.to, selectionMode: runtime.selectionMode, zoomSelecting: runtime.zoomSelecting,
    };
    const zoomY = functionViewport?.zoomY ?? runtime?.zoomY;
    const verticalZoom = zoomY && (zoomY[0] !== 0 || zoomY[1] !== 100) ? zoomY : undefined;
    const automaticRanges = resolveAutomaticValueRanges(windowPens, runtime?.zoomReference && runtime
      ? { ...runtime, ...runtime.zoomReference } : runtime);
    if (xySamples) for (const axis of savedValueAxes) {
      if (!axis.valueAxisName || axis.valueAxisAutoScale !== true) continue;
      const range = resolveFunctionTrendRange(windowPens.filter(pen => pen.valueAxisName === axis.valueAxisName),
        xySamples, "y", axis.axisScaleType ?? 0);
      if (range) automaticRanges.set(axis.valueAxisName, range);
    }
    const fallbackPen = savedPens.find(pen => pen.visible !== false) ?? savedPens[0];
    const baseMinimum = readNumberAttribute(this, "minimum-value", fallbackPen?.minimum ?? 0);
    const baseMaximum = readNumberAttribute(this, "maximum-value", fallbackPen?.maximum ?? 100);
    const applyRange = (pen: TrendPen): TrendPen => {
      const range = pen.valueAxisName && automaticRanges.get(pen.valueAxisName);
      const axis = range && pen.valueAxisAutoScale === true ? { ...pen, ...range, valueAxisAutoScale: false } : pen;
      if (!verticalZoom || trendWindows.length) return axis;
      return { ...axis, ...cropValueRange(axis.minimum ?? baseMinimum, axis.maximum ?? baseMaximum, axis.axisScaleType ?? 0, verticalZoom) };
    };
    const configuredValueAxes = savedValueAxes.map(applyRange);
    const pens = savedPens.map(applyRange);
    const visiblePens = pens.filter(pen => pen.visible !== false);
    const defaultWindow = trendWindows[0]?.name ?? "";
    const eligibleWindows = trendWindows.length ? visibleTrendWindows.map(window => window.name) : [""];
    this.foregroundOptions.clear();
    this.trendGroups.clear();
    for (const name of eligibleWindows) {
      const members = pens.filter(pen => !trendWindows.length ||
        (pen.renderWindowName ?? pen.trendWindowName ?? defaultWindow) === name);
      if (members.length) this.trendGroups.set(name, members);
      const options = [...new Set(members.filter(pen => pen.visible !== false).map(pen => pen.number))];
      if (options.length > 1) this.foregroundOptions.set(name, options);
    }
    if (this.foregroundWindow === undefined || !this.foregroundOptions.has(this.foregroundWindow))
      this.foregroundWindow = this.foregroundOptions.keys().next().value;
    const foregroundNumber = this.foregroundPens.get("") ?? readNumberAttribute(this, "foreground-pen", NaN);
    const foreground = visiblePens.find(pen => pen.number === foregroundNumber);
    if (readBooleanAttribute(this, "reverse-trend-window-order", false)) visibleTrendWindows.reverse();
    const savedDividerWidth = readNumberAttribute(this, "trend-window-divider-width", 1);
    const windowDividerWidth = savedDividerWidth >= 0 ? savedDividerWidth : 1;
    const windowDividerColor = normalizeCssColor(this.getAttribute("trend-window-divider-color"), "", true);
    const paintWindowDividers = windowDividerWidth > 0 && windowDividerColor !== "";
    const windowTracks = visibleTrendWindows.map(window => `${toCss(window.spacePortion)}fr`)
      .join(paintWindowDividers ? ` ${toCss(windowDividerWidth)}px ` : " ");
    const windowDivider = paintWindowDividers
      ? `<div class="trend-window-divider" aria-hidden="true" style="background-color:${escapeHtml(windowDividerColor)}"></div>`
      : "";
    const firstPen = foreground ?? visiblePens[0] ?? pens[0];
    const xValueAxes = xyPlot ? parseXValueAxes(this.getAttribute("x-value-axes")).map(axis => {
      const range = xySamples && axis.autoRange ? resolveFunctionTrendRange(visiblePens.filter(pen => pen.xValueAxisName === axis.name),
        xySamples, "x", axis.scaleType ?? 0) : undefined;
      const resolved = range ? { ...axis, ...range, autoRange: false } : axis;
      if (!functionViewport || trendWindows.length || resolved.autoRange || resolved.minimum === undefined || resolved.maximum === undefined ||
        functionViewport.from === 0 && functionViewport.to === 100) return resolved;
      return { ...resolved, ...cropValueRange(resolved.minimum, resolved.maximum, resolved.scaleType ?? 0,
        [100 - functionViewport.to, 100 - functionViewport.from]) };
    }) : [];
    const timeAxes = xyPlot ? [] : parseTimeAxes(this.getAttribute("time-axes"));
    const topTimeAxisCount = timeAxes.filter(axis => axis.attributes["x-axis-scale-visible"] !== "false" && axis.attributes["x-axis-alignment"]?.toLowerCase() === "top").length
      + xValueAxes.filter(axis => axis.visible !== false && axis.alignment === "Top").length;
    const bottomTimeAxisCount = timeAxes.filter(axis => axis.attributes["x-axis-scale-visible"] !== "false" && axis.attributes["x-axis-alignment"]?.toLowerCase() !== "top").length
      + xValueAxes.filter(axis => axis.visible !== false && axis.alignment !== "Top").length;
    const selectedTimeAxis = timeAxes.find(axis => axis.name === (foreground ?? pens[0])?.timeAxisName) ?? timeAxes[0];
    const timeSource = { getAttribute: (name: string) => selectedTimeAxis?.attributes[name] ?? this.getAttribute(name) };
    const axisTrendColor = pens.length > 0 ? normalizePenColor((foreground ?? pens[0]).color, foreground ? pens.indexOf(foreground) : 0) : undefined;
    const xAxisInTrendColor = readBooleanAttribute(timeSource, "x-axis-in-trend-color", false);
    const yAxisInTrendColor = readBooleanAttribute(this, "y-axis-in-trend-color", false);
    const zoomedDefaultRange = verticalZoom && cropValueRange(baseMinimum, baseMaximum, firstPen?.axisScaleType ?? 0, verticalZoom);
    const minimumValue = zoomedDefaultRange ? firstPen?.minimum ?? zoomedDefaultRange.minimum
      : readNumberAttribute(this, "minimum-value", firstPen?.minimum ?? 0);
    const maximumCandidate = zoomedDefaultRange ? firstPen?.maximum ?? zoomedDefaultRange.maximum
      : readNumberAttribute(this, "maximum-value", firstPen?.maximum ?? 100);
    const maximumValue = maximumCandidate === minimumValue ? minimumValue + 1 : maximumCandidate;
    const axisScaleType = firstPen?.axisScaleType ?? 0;
    const exponentialFormat = firstPen?.exponentialFormat === true;
    const configuredDecimalPlaces = clamp(Math.trunc(readNumberAttribute(this, "y-axis-decimal-places", firstPen?.decimalPlaces ?? 0)), 0, 12);
    const decimalPlaces = firstPen?.autoDecimalPlaces === true
      ? automaticDecimalPlaces(minimumValue, maximumValue, axisScaleType)
      : configuredDecimalPlaces;
    const displayChartTitle = readBooleanAttribute(this, "display-chart-title", false);
    const showToolbar = readBooleanAttribute(this, "show-toolbar", true);
    const toolbarAtBottom = this.getAttribute("toolbar-alignment")?.toLowerCase() === "bottom";
    const configuredToolbarButtonSize = readNumberAttribute(this, "toolbar-button-size", 28);
    const toolbarButtonSize = Math.max(1, configuredToolbarButtonSize === 0 ? 28 : configuredToolbarButtonSize);
    const showStatusBar = readBooleanAttribute(this, "show-status-bar", false);
    const displayPenIcons = readBooleanAttribute(this, "display-pen-icons", true);
    const useTrendNameAsLabel = readBooleanAttribute(this, "use-trend-name-as-label", true);
    const displayValueBar = readBooleanAttribute(this, "display-value-bar", false);
    const rulerEnabled = this.ruler?.enabled ?? runtime?.rulerEnabled ?? displayValueBar;
    this.rulerInput = rulerEnabled && availableData && runtime && !xyPlot
      ? { time: this.ruler?.time ?? runtime.ruler ?? runtime.to, data: runtime, pens: visiblePens } : undefined;
    const useGraphicValueBar = readBooleanAttribute(this, "use-graphic-value-bar", false);
    const valueBarColor = useGraphicValueBar
      ? normalizeTransparent(this.getAttribute("value-bar-color") ?? "", "#000000")
      : "#000000";
    const valueBarWidth = useGraphicValueBar
      ? Math.max(1, readNumberAttribute(this, "value-bar-width", 1))
      : 1;
    const showValueBarInXAxis = readBooleanAttribute(this, "show-value-bar-in-x-axis", false);
    const displayStatisticRulers = readBooleanAttribute(this, "display-statistic-rulers", false);
    const suppliedArea = readStatisticsArea(runtime?.statisticsArea);
    const toolbarButtons = parseToolbarButtons(this);
    const nativeStatistics = toolbarButtons.some(button => button.togglesStatisticsRulers === true);
    const statisticsEnabled = this.statistics?.enabled ?? runtime?.statisticsEnabled ?? (suppliedArea !== undefined || displayStatisticRulers);
    this.rulerEnabled = rulerEnabled;
    this.statisticsEnabled = statisticsEnabled;
    this.companionEvaluationActive = !xyPlot && (rulerEnabled || statisticsEnabled);
    this.statisticsBounds = runtime && statisticsEnabled
      ? this.statistics?.area ?? suppliedArea ?? (nativeStatistics ? [runtime.from, runtime.to] : undefined)
      : undefined;
    this.statisticsInput = availableData && runtime && !xyPlot && this.statisticsBounds && visiblePens.length
      ? { bounds: this.statisticsBounds, data: runtime, pens: visiblePens } : undefined;
    const useGraphicStatisticRulers = readBooleanAttribute(this, "use-graphic-statistic-rulers", false);
    const statisticRulerColor = useGraphicStatisticRulers
      ? normalizeTransparent(this.getAttribute("statistic-ruler-color") ?? "", "#000000")
      : "#000000";
    const statisticRulerWidth = useGraphicStatisticRulers
      ? Math.max(1, readNumberAttribute(this, "statistic-ruler-width", 1))
      : 1;
    const scrollBarVisibility = readNumberAttribute(this, "scroll-bar-visibility", -1);
    const displayScrollMechanism = !separateScrollbars && (scrollBarVisibility === 0
      ? scrollRange !== undefined
      : scrollBarVisibility === 1 || (scrollBarVisibility !== 2 && readBooleanAttribute(this, "display-scroll-mechanism", false)));
    const chartLiveMode = readBooleanAttribute(this, "chart-live-mode", false);
    const autoScale = readBooleanAttribute(this, "auto-scale", false);
    // An automatic linear axis is usable once samples supply its actual range.
    const displayedPens = windowPens.filter(pen => pen.visible !== false).map(applyRange);
    const relativeAvailable = !xyPlot && displayedPens.length > 0 && displayedPens.every(pen =>
      pen.valueAxisAutoScale !== true && (pen.axisScaleType ?? 0) === 0);
    this.relativeAvailable = relativeAvailable;
    const relativeAxis = this.relativeAxis && relativeAvailable || readBooleanAttribute(this, "relative-axis-view", false);
    const xAxisVisible = readBooleanAttribute(timeSource, "x-axis-scale-visible", true);
    const xAxisAlignment = timeSource.getAttribute("x-axis-alignment")?.toLowerCase() === "top" ? "top" : "bottom";
    const xAxisLabel = timeSource.getAttribute("x-axis-label") ?? "";
    const xAxisDateVisible = readBooleanAttribute(timeSource, "x-axis-date-visible", true);
    const rotatePlot = readBooleanAttribute(this, "x-axis-vertical", false) && !this.hasAttribute("data-trend-window");
    const xAxisFlipped = readBooleanAttribute(this, "x-axis-flipped", false);
    const timeFormat = timeSource.getAttribute("time-format")?.toLowerCase() === "twentyfourhour"
      ? "twenty-four-hour"
      : "twelve-hour";
    const xAxisTimeSpan = readDurationMilliseconds(
      readNumberAttribute(timeSource, "x-axis-time-span", 63_000),
      timeSource.getAttribute("x-axis-time-span-unit"),
    );
    const xAxisGridVisible = readBooleanAttribute(this, "x-axis-grid-visible", true);
    const yAxisGridVisible = readBooleanAttribute(this, "y-axis-grid-visible", true);
    const majorGridVisible = readBooleanAttribute(this, "major-grid-visible", true);
    const minorGridVisible = readBooleanAttribute(this, "minor-grid-visible", true);
    const gridInTrendColor = readBooleanAttribute(this, "grid-in-trend-color", false);
    const foregroundTrendGrid = this.getAttribute("foreground-trend-grid");
    const gridMode = !xyPlot && (foregroundTrendGrid === "true" || foregroundTrendGrid === "false")
      ? foregroundTrendGrid : undefined;
    const gridForeground = foreground ?? visiblePens.at(-1);
    const gridPens = gridMode === "true" ? (gridForeground ? [gridForeground] : [])
      : foreground ? [...visiblePens.filter(pen => pen !== foreground), foreground] : visiblePens;
    const gridLines = gridMode === undefined
      ? renderGrid(xAxisGridVisible, yAxisGridVisible,
        majorGridVisible, minorGridVisible,
        gridInTrendColor && firstPen ? normalizePenColor(firstPen.color, foreground ? visiblePens.indexOf(foreground) : 0) : undefined)
      : [...new Set(gridPens.flatMap(pen => renderGrid(xAxisGridVisible, yAxisGridVisible,
        majorGridVisible, minorGridVisible,
        gridInTrendColor ? normalizePenColor(pen.color, visiblePens.indexOf(pen)) : undefined,
        { x: 7, y: clamp(Math.trunc(pen.valueAxisDivisionCount ?? 5), 1, 100) })).reverse())].reverse();
    const rulerLayer = readNumberAttribute(this, "ruler-layer", 2);
    const yAxisVisible = !relativeAxis && readBooleanAttribute(this, "y-axis-scale-visible", true);
    const yAxisAlignment = this.getAttribute("y-axis-alignment")?.toLowerCase() === "right" ? "right" : "left";
    const yAxisLabel = this.getAttribute("y-axis-label") ?? "";
    const namedValueAxes = relativeAxis ? [] : collectValueAxes(pens, configuredValueAxes);
    const leftAxisCount = namedValueAxes.filter(pen => pen.valueAxisAlignment !== "Right" && pen.valueAxisVisible !== false).length;
    const rightAxisCount = namedValueAxes.filter(pen => pen.valueAxisAlignment === "Right" && pen.valueAxisVisible !== false).length;
    const showPercentageAxis = relativeAxis || readBooleanAttribute(this, "show-percentage-axis", false);
    const percentageAxisAlignment = this.getAttribute("percentage-axis-alignment")?.toLowerCase() === "left" ? "left" : "right";
    const chartTitle = this.getAttribute("chart-title") ?? (this._controlName || this._typeName);
    const displayMilliseconds = readBooleanAttribute(timeSource, "display-milliseconds", false);
    const xAxisDateFormat = timeSource.getAttribute("x-axis-date-format");
    const locale = this.getAttribute("lang") || (typeof document === "undefined" ? undefined : document.documentElement.lang) || undefined;
    const timeZone = resolveTimeZone(this);
    const labels = createTimeLabels(new Date(runtime?.from ?? Date.now() - xAxisTimeSpan), xAxisDateVisible, runtime ? runtime.to-runtime.from : xAxisTimeSpan, timeFormat, displayMilliseconds, xAxisDateFormat, locale, timeZone ?? undefined);
    if (xAxisFlipped) labels.reverse();
    const plotTop = 7;
    const plotBottom = 16;
    const implicitAxis = !timeAxes.length && !xValueAxes.length && !trendWindows.length && (xAxisVisible || xyPlot);
    const topRows = topTimeAxisCount + (implicitAxis && xAxisAlignment === "top" ? 1 : 0);
    const bottomRows = bottomTimeAxisCount + (implicitAxis && xAxisAlignment === "bottom" ? 1 : 0);
    const timeAxisRows = topRows + bottomRows;
    const plotHeight = 100 - plotTop - plotBottom;
    // Fit the axis rows into the local trend window while reserving space for the actual plot.
    const timeAxisFontLimit = timeAxisRows
      ? `calc((${plotHeight}cqh - min(32px, ${toCss(plotHeight * 0.4)}cqh)) / ${toCss(timeAxisRows * xAxisRowHeight)})`
      : undefined;
    const rulerBehindGrid = rulerLayer === 0 || rulerLayer === 1;
    const curvesBeforeGrid = rulerLayer === 1;
    const zoomMode = functionViewport?.mode ?? runtime?.zoomSelecting;
    this.zoomPoints = zoomMode === "Area" && !trendWindows.length ? [] : undefined;
    const penCurves = trendWindows.length ? "" : xyPlot
      ? renderFunctionTrendPens(visiblePens, xValueAxes, xySamples, minimumValue, maximumValue, xAxisFlipped,
        configuredDecimalPlaces, foreground, this.zoomPoints)
      : renderPens(visiblePens, minimumValue, maximumValue, xAxisFlipped, configuredDecimalPlaces, runtime, foreground, this.zoomPoints);
    const curves = (zoomY || xyPlot) && penCurves ? `<svg width="100" height="100" style="overflow:hidden">${penCurves}</svg>` : penCurves;
    const sharedTimeViewport = !xyPlot &&
      (!trendWindows.length || visibleTrendWindows.length > 0 && (!separateScrollbars || visibleTrendWindows.length === 1));
    const zoomAvailable = xyPlot ? (functionViewport !== undefined || windowPens.some(pen => pen.visible !== false &&
      functionSamples?.get(pen.number)?.some(point => point.x !== null && point.y !== null && point.quality !== "bad"))) &&
      (!trendWindows.length || visibleTrendWindows.length > 0 && (!separateScrollbars || visibleTrendWindows.length === 1))
      : runtime !== undefined && sharedTimeViewport && (!runtime.selectionMode || runtime.selectionMode === "zoom");
    const timeRangeAvailable = sharedTimeViewport && availableData !== undefined;
    this.timeRangeAvailable = timeRangeAvailable;
    const rulerPosition = (data: RuntimeTrendData, time: number) => ` style="left:${runtimePosition(data, time, xAxisFlipped)}%"`;
    const valueBar = rulerEnabled
      ? `<div class="value-bar"${runtime ? rulerPosition(runtime, this.ruler?.time ?? runtime.ruler ?? runtime.to) : ""} aria-hidden="true"></div>`
      : "";
    let statisticRulers = "";
    let statisticsHandles = "";
    if (runtime && this.statisticsBounds) {
      statisticRulers = this.statisticsBounds.map((time, index) =>
        `<div class="statistic-ruler"${rulerPosition(runtime, time)} data-statistic-bound="${index}" title="Statistics range ${index ? "end" : "start"}"></div>`).join("");
      if (nativeStatistics && (!runtime.selectionMode || runtime.selectionMode === "statistics")) {
        const [start, end] = this.statisticsBounds.map(time => runtimePosition(runtime, time, xAxisFlipped));
        statisticsHandles = this.statisticsBounds.map((time, index) =>
          `<div class="statistic-handle"${rulerPosition(runtime, time)} data-statistic-bound="${index}"${start === end ? ' data-overlap=""' : ""} title="Statistics range ${index ? "end" : "start"}"></div>`).join("");
      }
    } else if (!runtime && statisticsEnabled) {
      statisticRulers = '<div class="statistic-ruler start" title="Statistics range start"></div><div class="statistic-ruler end" title="Statistics range end"></div>';
    }

    const previousToolbar = this.root.querySelector?.<HTMLElement>(".toolbar");
    const toolbarScrollLeft = previousToolbar?.scrollLeft ?? 0;
    const focused = this.root.activeElement;
    const focusedIndex = previousToolbar && focused ? Array.from(previousToolbar.children).indexOf(focused) : -1;
    const canCalculate = this.statisticsInput !== undefined && windowPens.some(pen => pen.visible !== false);
    const exportFormat = this.getAttribute("export-format-name")?.trim().toUpperCase() || "CSV";
    const exportSelection = this.getAttribute("export-selection") ?? "0";
    const hasExportData = xyPlot ? savedPens.some(pen => (exportSelection !== "1" || this.functionExportInput?.visible.has(pen.number)) &&
      !!functionSamples?.get(pen.number)?.length) : this.exportInput !== undefined && runtime?.series.some(series => series.points.length > 0) === true;
    const canExport = exportFormat === "CSV" && (exportSelection === "0" || exportSelection === "1") && hasExportData;
    const paused = xyPlot ? this.pausedFunctionTrendData !== undefined : this.pausedSnapshot !== undefined;
    const toolbarMarkup = showToolbar ? `<div class="toolbar" role="region" aria-label="Trend toolbar" tabindex="0">${renderToolbarButtons(this, toolbarButtons, rulerEnabled, statisticsEnabled, paused, scrollRange?.archiveFirst !== undefined, relativeAvailable ? relativeAxis : undefined, zoomAvailable ? this.zoomMode ?? null : undefined, timeRangeAvailable, this.foregroundWindow !== undefined, this.trendGroups.size > 0, canCalculate, canExport)}${renderPenLegend(visiblePens, displayPenIcons, useTrendNameAsLabel)}</div>` : "";
    this.root.innerHTML = `
      <style>
        :host {
          max-height: var(--hmi-companion-trend-max-height, none);
          box-sizing: border-box;
          display: block;
          min-width: 140px;
          min-height: 90px;
          overflow: hidden;
          font-family: var(--hmi-trend-content-font-family, Arial, Helvetica, sans-serif);
          font-size: var(--hmi-trend-content-font-size, initial);
          font-weight: var(--hmi-trend-content-font-weight, normal);
          font-style: var(--hmi-trend-content-font-style, normal);
          text-decoration: var(--hmi-trend-content-text-decoration, none);
          color: ${escapeCss(foregroundColor)};
          background: ${escapeCss(backgroundColor)};
        }

        *, *::before, *::after {
          box-sizing: border-box;
        }

        .frame {
          ${xAxisInTrendColor && axisTrendColor !== undefined ? `--hmi-trend-x-axis-color: ${escapeCss(axisTrendColor)};` : ""}
          ${!xAxisInTrendColor && selectedTimeAxis ? `--hmi-trend-x-axis-color: ${selectedTimeAxis.color};` : ""}
          ${yAxisInTrendColor && axisTrendColor !== undefined ? `--hmi-trend-y-axis-color: ${escapeCss(axisTrendColor)};` : ""}
          width: 100%;
          height: 100%;
          position: relative;
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          grid-template-rows: auto auto minmax(0, 1fr) auto auto auto;
          overflow: hidden;
          background: ${escapeCss(backgroundColor)};
          ${borderWidth > 0 ? `border: ${toCss(borderWidth)}px solid ${escapeCss(borderColor)};` : ""}
        }

        .title {
          grid-row: 1;
          margin: 2px 4%;
          color: ${escapeCss(foregroundColor)};
          font-family: var(--hmi-trend-header-font-family, inherit);
          font-size: var(--hmi-trend-header-font-size, clamp(12px, 2.5vmin, 22px));
          font-weight: var(--hmi-trend-header-font-weight, 600);
          font-style: var(--hmi-trend-header-font-style, inherit);
          text-decoration: var(--hmi-trend-header-text-decoration, inherit);
          text-align: center;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .toolbar {
          grid-row: ${toolbarAtBottom ? 5 : 2};
          margin: 2px 2.5% 2px 10%;
          min-width: 0;
          min-height: var(--hmi-trend-toolbar-button-size, ${toCss(toolbarButtonSize)}px);
          display: flex;
          align-items: center;
          gap: 6px;
          overflow-x: auto;
          overflow-y: hidden;
          scrollbar-width: thin;
          color: var(--hmi-trend-toolbar-foreground, #20242a);
          background: var(--hmi-trend-toolbar-background, transparent);
          font-family: var(--hmi-trend-toolbar-font-family, inherit);
          font-size: var(--hmi-trend-toolbar-font-size, clamp(10px, 1.8vmin, 16px));
          font-weight: var(--hmi-trend-toolbar-font-weight, inherit);
          font-style: var(--hmi-trend-toolbar-font-style, inherit);
          text-decoration: var(--hmi-trend-toolbar-text-decoration, inherit);
        }

        .configured-toolbar-button {
          flex: none;
          font: inherit;
          min-height: var(--hmi-trend-toolbar-button-size, ${toCss(toolbarButtonSize)}px);
        }
        .configured-toolbar-button[aria-pressed="true"] { border-style: inset; }

        .trend-editor {
          width: min(24rem, calc(100vw - 2rem));
          border: 1px solid currentColor;
          border-radius: 6px;
          padding: 1rem;
          color: CanvasText;
          background: Canvas;
          font: 14px/1.4 system-ui, sans-serif;
        }
        .trend-editor::backdrop { background: rgb(0 0 0 / 35%); }
        .trend-editor form, .trend-editor label { display: grid; gap: .4rem; }
        .trend-editor form { gap: .8rem; }
        .trend-editor [hidden] { display: none; }
        .trend-editor h2, .trend-editor p { margin: 0; }
        .trend-editor h2 { font-size: 1.15rem; }
        .trend-editor input, .trend-editor select, .trend-editor button {
          min-width: 0;
          padding: .3rem .5rem;
          font: inherit;
        }
        .trend-editor footer { display: flex; justify-content: flex-end; gap: .5rem; }
        .trend-selection-editor fieldset { display: grid; min-width: 0; gap: .6rem; }
        .trend-selection-editor .trend-visibility label { display: flex; align-items: baseline; }
        .trend-statistics-dialog { width: max-content; }
        .trend-statistics-dialog table { border-collapse: collapse; margin-block: .8rem; }
        .trend-statistics-dialog th, .trend-statistics-dialog td { padding: .3rem .55rem; border-bottom: 1px solid GrayText; text-align: start; }

        .pen-chip {
          flex: none;
          min-width: 0;
          max-width: 220px;
          display: flex;
          align-items: center;
          gap: 5px;
          padding: 3px 7px;
          border: 1px solid #d8d9dc;
          border-radius: 4px;
          background: linear-gradient(#ffffff, #f4f4f5);
          overflow: hidden;
          height: var(--hmi-trend-toolbar-button-size, ${toCss(toolbarButtonSize)}px);
        }

        .pen-icon {
          width: calc(var(--hmi-trend-toolbar-button-size, ${toCss(toolbarButtonSize)}px) * 0.7);
          height: calc(var(--hmi-trend-toolbar-button-size, ${toCss(toolbarButtonSize)}px) * 0.33);
          flex: 0 0 calc(var(--hmi-trend-toolbar-button-size, ${toCss(toolbarButtonSize)}px) * 0.7);
        }

        .pen-name {
          min-width: 0;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }

        .plot-region {
          grid-row: 3;
          position: relative;
          container-type: size;
        }

        .plot {
          position: absolute;
          ${this.ruler?.enabled || runtime?.zoomSelecting || functionViewport?.mode
            ? `touch-action: none; cursor: ${isPanZoomMode(functionViewport?.mode ?? runtime?.zoomSelecting) ? "grab" : "crosshair"};` : ""}
          background: ${escapeCss(windowBackgroundColor)};
          ${relativeAxis || namedValueAxes.length || timeAxes.length || xValueAxes.length ? "font-size: clamp(10px, 9cqh, 18px);" : ""}
          left: 10%;
          right: 2.5%;
          ${namedValueAxes.length ? `left: calc(2.5% + ${toCss(leftAxisCount * 4.4)}em); right: calc(2.5% + ${toCss(rightAxisCount * 4.4)}em);` : ""}
          ${relativeAxis ? `${percentageAxisAlignment}: calc(2.5% + 4.4em);` : ""}
          top: ${plotTop}%;
          bottom: ${plotBottom}%;
          ${timeAxisFontLimit ? `--trend-x-axis-font-size: min(clamp(10px, 9cqh, 18px), ${timeAxisFontLimit});
          top: calc(${plotTop}% + ${toCss(topRows * xAxisRowHeight)} * var(--trend-x-axis-font-size));
          bottom: calc(${plotBottom}% + ${toCss(bottomRows * xAxisRowHeight)} * var(--trend-x-axis-font-size));` : ""}
        }

        .window-layout {
          left: 2.5%; right: 2.5%; display: grid;
          top: ${plotTop}%; bottom: ${plotBottom}%;
          grid-template-rows: ${windowTracks || "1fr"};
          row-gap: ${paintWindowDividers ? 0 : toCss(windowDividerWidth)}px;
        }
        .window-layout > hmi-trend-control { min-height: 0; min-width: 0; width: 100%; height: 100%; }

        .zoom-box {
          position: absolute;
          border: 1px solid currentColor;
          background: color-mix(in srgb, currentColor 12%, transparent);
          pointer-events: none;
        }

        .grid, .trend-curves {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          overflow: visible;
        }

        .axis-label {
          position: absolute;
          color: ${escapeCss(foregroundColor)};
          font-size: clamp(10px, 9cqh, 18px);
          line-height: 1;
          white-space: nowrap;
        }

        .y-label {
          ${yAxisAlignment}: -4.4em;
          transform: translateY(-50%);
          text-align: ${yAxisAlignment === "left" ? "right" : "left"};
          width: 3.6em;
          color: var(--hmi-trend-y-axis-color, ${escapeCss(foregroundColor)});
        }

        .percentage-axis-line {
          position: absolute;
          top: 0;
          bottom: 0;
          ${percentageAxisAlignment}: 0;
          border-${percentageAxisAlignment}: 1px solid var(--hmi-trend-percentage-axis-color, ${escapeCss(foregroundColor)});
          pointer-events: none;
        }

        .value-axis {
          position: absolute;
          top: 0;
          bottom: 0;
          width: 4.4em;
          font-size: clamp(10px, 9cqh, 18px);
          border-right: 1px solid currentColor;
          pointer-events: none;
        }

        .value-axis.right { border-right: 0; border-left: 1px solid currentColor; }
        .value-axis .y-label { left: 0; right: auto; color: inherit; text-align: right; }
        .value-axis .y-label { overflow: hidden; text-overflow: ellipsis; }
        .value-axis .axis-status { pointer-events: auto; width: auto; max-width: 3.6em; left: auto; right: 0.8em; }
        .value-axis.right .axis-status { right: auto; }
        .value-axis.right .y-label { left: 0.8em; text-align: left; }
        .value-axis-title { position: absolute; top: -1.4em; left: 0; color: inherit; white-space: nowrap; }

        .time-axis, .numeric-x-axis {
          position: absolute;
          left: 0;
          right: 0;
          height: ${xAxisRowHeight}em;
          font-size: var(--trend-x-axis-font-size, inherit);
          color: inherit;
        }
        .time-axis .axis-label, .numeric-x-axis .axis-label { font-size: inherit; }
        .time-axis.bottom, .numeric-x-axis.bottom { border-top: 1px solid currentColor; }
        .time-axis.top, .numeric-x-axis.top { border-bottom: 1px solid currentColor; }
        .time-axis .x-label, .numeric-x-axis .x-label { top: 0.35em; bottom: auto; color: inherit; }
        .numeric-x-axis .x-label { min-width: 0; width: max-content; }
        .time-axis.top .x-label, .numeric-x-axis.top .x-label { top: auto; bottom: 0.35em; }
        .time-axis .x-axis-title, .numeric-x-axis .x-axis-title { top: 2.6em; bottom: auto; color: inherit; }
        .time-axis.top .x-axis-title, .numeric-x-axis.top .x-axis-title { top: auto; bottom: 2.6em; }

        .percentage-label {
          ${percentageAxisAlignment}: -4.4em;
          transform: translateY(-50%);
          width: 3.6em;
          color: var(--hmi-trend-percentage-axis-color, ${escapeCss(foregroundColor)});
          text-align: ${percentageAxisAlignment === "left" ? "right" : "left"};
        }

        .value-bar {
          position: absolute;
          top: ${showValueBarInXAxis && xAxisVisible && xAxisAlignment === "top" ? "-2.4em" : "0"};
          bottom: ${showValueBarInXAxis && xAxisVisible && xAxisAlignment === "bottom" ? "-2.4em" : "0"};
          left: 50%;
          width: ${toCss(valueBarWidth)}px;
          transform: translateX(-50%);
          background: ${escapeCss(valueBarColor)};
          pointer-events: none;
        }

        .statistic-ruler {
          position: absolute;
          top: 0;
          bottom: 0;
          width: ${toCss(statisticRulerWidth)}px;
          transform: translateX(-50%);
          background: ${escapeCss(statisticRulerColor)};
          pointer-events: none;
        }

        .statistic-ruler.start { left: 35%; }
        .statistic-ruler.end { left: 65%; }
        ${nativeStatistics ? ".statistic-ruler.start { left: 0; } .statistic-ruler.end { left: 100%; }" : ""}
        .statistic-handle {
          position: absolute;
          top: 0;
          bottom: 0;
          width: ${Math.max(14, statisticRulerWidth)}px;
          transform: translateX(-50%);
          cursor: ew-resize;
          touch-action: none;
        }
        .statistic-handle[data-overlap][data-statistic-bound="0"] { bottom: 50%; }
        .statistic-handle[data-overlap][data-statistic-bound="1"] { top: 50%; }

        .plot > .x-label, .plot > .x-axis-title { font-size: var(--trend-x-axis-font-size); }
        .x-label {
          ${xAxisAlignment === "bottom" ? "top" : "bottom"}: calc(100% + 0.35em);
          transform: translateX(-50%);
          text-align: center;
          min-width: 5.2em;
          color: var(--hmi-trend-x-axis-color, ${escapeCss(foregroundColor)});
        }

        .x-axis-title {
          position: absolute;
          ${xAxisAlignment === "bottom" ? "top" : "bottom"}: calc(100% + 2.5em);
          left: 50%;
          transform: translateX(-50%);
          color: var(--hmi-trend-x-axis-color, ${escapeCss(foregroundColor)});
          white-space: nowrap;
        }

        .y-axis-title {
          position: absolute;
          top: 50%;
          ${yAxisAlignment}: -7.1em;
          transform: translateY(-50%) rotate(${yAxisAlignment === "left" ? -90 : 90}deg);
          color: var(--hmi-trend-y-axis-color, ${escapeCss(foregroundColor)});
          white-space: nowrap;
        }

        .status {
          grid-row: 6;
          min-height: 18px;
          padding: 2px 6px;
          overflow: hidden;
          color: var(--hmi-trend-status-foreground, #4f5967);
          background: var(--hmi-trend-status-background, #eef0f3);
          border-top: 1px solid color-mix(in srgb, currentColor 30%, transparent);
          font-family: var(--hmi-trend-status-font-family, inherit);
          font-size: var(--hmi-trend-status-font-size, clamp(9px, 1.5vmin, 13px));
          font-weight: var(--hmi-trend-status-font-weight, normal);
          font-style: var(--hmi-trend-status-font-style, inherit);
          text-decoration: var(--hmi-trend-status-text-decoration, inherit);
          white-space: nowrap;
        }

        .status-panel {
          min-width: 0;
          display: inline-block;
          overflow: hidden;
          text-overflow: ellipsis;
          vertical-align: bottom;
        }

        .status:has(.status-panel) { display: flex; gap: 6px; }

        .scrollbar {
          grid-row: 4;
          margin: 3px 2.5% 3px 10%;
          height: 8px;
          border-radius: 4px;
          background: #d6d9dd;
          box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.18);
        }

        .scroll-thumb {
          width: 34%;
          height: 100%;
          margin-left: ${chartLiveMode ? 66 : 33}%;
          border-radius: inherit;
          background: #858d98;
        }
        .scrollbar input {
          appearance: none;
          -webkit-appearance: none;
          display: block;
          width: 100%;
          height: 100%;
          margin: 0;
          border-radius: inherit;
          background: transparent;
          cursor: ew-resize;
        }
        .scrollbar input::-webkit-slider-thumb {
          appearance: none;
          -webkit-appearance: none;
          width: var(--hmi-trend-scroll-thumb-width);
          height: 8px;
          border-radius: 4px;
          background: #858d98;
        }
        .scrollbar input::-moz-range-thumb {
          width: var(--hmi-trend-scroll-thumb-width);
          height: 8px;
          border: 0;
          border-radius: 4px;
          background: #858d98;
        }
        ${panelPickerStyle}
      </style>
      <div class="frame"${selectedTimeAxis ? ` data-time-axis="${escapeHtml(selectedTimeAxis.name)}"` : ""}>
        ${displayChartTitle ? `<div class="title">${escapeHtml(chartTitle)}</div>` : ""}
        ${toolbarAtBottom ? "" : toolbarMarkup}
        ${rotatePlot ? '<div style="grid-row:3;container-type:size;position:relative">' : ""}
        <div class="plot-region"${rotatePlot ? ' style="position:absolute;top:0;left:100%;width:100cqh;height:100cqw;transform-origin:top left;transform:rotate(90deg)"' : ""}>
        ${trendWindows.length ? `<div class="plot window-layout">${renderTrendWindows(this, visibleTrendWindows, trendWindows[0]!.name,
          separateScrollbars ? savedPens : pens, separateScrollbars ? savedValueAxes : configuredValueAxes,
          backgroundColor, foregroundColor, scrolled ?? (this.ruler || this.statistics || this.pausedSnapshot ? runtime : undefined), windowDivider,
          separateScrollbars, this.ruler, this.statistics, relativeAxis, this.foregroundPens, this.pausedFunctionTrendData, functionViewport)}</div>` : `<div class="plot">
          ${curvesBeforeGrid && curves ? `<svg class="trend-curves" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${curves}</svg>` : ""}
          ${rulerBehindGrid ? valueBar + statisticRulers : ""}
          <svg class="grid" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            ${gridLines.join("")}
            ${xAxisVisible && !timeAxes.length && !xValueAxes.length ? `<line x1="0" y1="${xAxisAlignment === "top" ? 0 : 100}" x2="100" y2="${xAxisAlignment === "top" ? 0 : 100}" stroke="var(--hmi-trend-x-axis-color, #444850)" stroke-width="0.55"></line>` : ""}
            ${yAxisVisible && !namedValueAxes.length ? `<line x1="${yAxisAlignment === "right" ? 100 : 0}" y1="0" x2="${yAxisAlignment === "right" ? 100 : 0}" y2="100" stroke="var(--hmi-trend-y-axis-color, #444850)" stroke-width="0.55"></line>` : ""}
            ${curvesBeforeGrid ? "" : curves}
          </svg>
          ${namedValueAxes.length ? renderValueAxes(namedValueAxes, pens, minimumValue, maximumValue, configuredDecimalPlaces, foregroundColor, foreground) : yAxisVisible ? renderYLabels(minimumValue, maximumValue, decimalPlaces, axisScaleType, exponentialFormat) : ""}
          ${showPercentageAxis ? `<div class="percentage-axis-line" aria-hidden="true"></div>${renderPercentageLabels()}` : ""}
          ${rulerBehindGrid ? "" : valueBar + statisticRulers}
          ${statisticsHandles}
          ${xyPlot ? xValueAxes.length ? renderXValueAxes(xValueAxes, xAxisFlipped, foregroundColor) : `<span class="axis-label x-label" style="left:50%">X-axis range unavailable</span>` : timeAxes.length ? renderTimeAxes(timeAxes, pens, xAxisFlipped, locale, timeZone, unavailableTimeZoneText(this), runtime, foreground) : xAxisVisible ? timeZone === null ? `<span class="axis-label x-label" style="left:50%">${escapeHtml(unavailableTimeZoneText(this))}</span>` : renderXLabels(labels) : ""}
          ${xyPlot && !curves ? `<span class="axis-label" style="left:50%;top:50%">${xySamples ? "No plottable function trend data" : "Function trend data not loaded"}</span>` : ""}
          ${runtime?.measurementProgress && runtime.measurementProgress.available < runtime.measurementProgress.requested
            ? `<span class="axis-label" role="status" style="right:.4em;top:.4em">${runtime.measurementProgress.available} of ${runtime.measurementProgress.requested} measurement points available</span>`
            : runtime && !runtime.series.some(series => series.points.some(point => point.quality !== 'bad' && point.value !== null))
              ? '<span class="axis-label" style="left:50%;top:50%">No trend data</span>' : ''}
          ${!timeAxes.length && xAxisVisible && xAxisLabel ? `<span class="axis-label x-axis-title">${escapeHtml(xAxisLabel)}</span>` : ""}
          ${yAxisVisible && yAxisLabel && !namedValueAxes.length ? `<span class="axis-label y-axis-title">${escapeHtml(yAxisLabel)}</span>` : ""}
        </div>`}
        </div>
        ${rotatePlot ? "</div>" : ""}
        ${displayScrollMechanism ? renderTrendScrollbar(scrollRange, runtime, xAxisFlipped, chartLiveMode) : ""}
        ${toolbarAtBottom ? toolbarMarkup : ""}
        ${showStatusBar ? `<div class="status">${renderStatusPanels(this, `${chartLiveMode ? "LIVE" : "HISTORICAL"}${autoScale ? " · AUTO" : ""}`)}</div>` : ""}
      </div>`;
    this.axisLayout?.disconnect();
    const plot = this.root.querySelector?.<HTMLElement>(".plot:not(.window-layout)");
    if (plot && this.isConnected) this.axisLayout?.observe(plot);
    const toolbar = this.root.querySelector?.<HTMLElement>(".toolbar");
    if (this.isConnected && !this.hasAttribute("data-trend-window"))
      this.dispatchEvent(new CustomEvent("hmi-trend-evaluation-change", { bubbles: true, composed: true }));
    if (toolbar && previousToolbar) {
      toolbar.scrollLeft = toolbarScrollLeft;
      if (focused === previousToolbar) {
        toolbar.focus({ preventScroll: true });
      } else if (focusedIndex >= 0 && focused instanceof HTMLButtonElement) {
        const button = toolbar.children[focusedIndex];
        if (button instanceof HTMLButtonElement && !button.disabled &&
          button.dataset.buttonSourceType === focused.dataset.buttonSourceType &&
          button.dataset.trendAction === focused.dataset.trendAction)
          button.focus({ preventScroll: true });
      }
    }
  }
}

interface TimeAxis {
  name: string;
  trendWindowName?: string;
  configuration: Record<string, unknown>;
  color: string;
  attributes: Record<string, string>;
}

function parseTimeAxes(value: string | null): TimeAxis[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    const names = new Set<string>();
    return parsed.flatMap(entry => {
      if (!entry || typeof entry !== "object") return [];
      const source = entry as Record<string, unknown>;
      if (typeof source.name !== "string" || !source.name) return [];
      if (names.has(source.name)) return [];
      names.add(source.name);
      const attributes: Record<string, string> = {
        "x-axis-scale-visible": "true", "x-axis-date-visible": "true", "x-axis-in-trend-color": "false",
        "x-axis-alignment": "Bottom", "x-axis-label": "", "x-axis-date-format": "",
        "time-format": "TwelveHour", "display-milliseconds": "false",
        "x-axis-time-span": "63000", "x-axis-time-span-unit": "Milliseconds",
      };
      for (const [key, attribute] of [["visible", "x-axis-scale-visible"], ["showDate", "x-axis-date-visible"], ["inTrendColor", "x-axis-in-trend-color"], ["displayMilliseconds", "display-milliseconds"]]) {
        if (typeof source[key!] === "boolean") attributes[attribute!] = String(source[key!]);
      }
      for (const [key, attribute] of [["alignment", "x-axis-alignment"], ["label", "x-axis-label"], ["dateFormat", "x-axis-date-format"], ["timeFormat", "time-format"], ["timeSpanUnit", "x-axis-time-span-unit"]]) {
        if (typeof source[key!] === "string") attributes[attribute!] = source[key!] as string;
      }
      if (typeof source.timeSpan === "number" && Number.isFinite(source.timeSpan)) attributes["x-axis-time-span"] = String(source.timeSpan);
      for (const key of ["rangeType", "startTime", "endTime"]) {
        if (typeof source[key] === "string") attributes[key] = source[key] as string;
      }
      if (typeof source.refreshEnabled === "boolean") attributes.refreshEnabled = String(source.refreshEnabled);
      if (typeof source.measurementPoints === "number" && Number.isFinite(source.measurementPoints)) attributes.measurementPoints = String(source.measurementPoints);
      return [{ name: source.name, trendWindowName: typeof source.trendWindowName === "string" ? source.trendWindowName : undefined, configuration: source, color: normalizeCssColor(typeof source.color === "string" ? source.color : undefined, "#444850"), attributes }];
    });
  } catch { return []; }
}

interface TrendWindow {
  name: string;
  visible: boolean;
  spacePortion: number;
  backgroundColor?: string;
  attributes: Record<string, string>;
  colors: Record<string, string>;
}

function parseTrendWindows(value: string | null): TrendWindow[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap(entry => {
      if (!entry || typeof entry !== "object") return [];
      const source = entry as Record<string, unknown>;
      if (typeof source.name !== "string" || !source.name) return [];
      const attributes: Record<string, string> = {};
      for (const key of ["xAxisGridVisible", "yAxisGridVisible", "majorGridVisible", "minorGridVisible", "gridInTrendColor", "foregroundTrendGrid", "useGraphicValueBar", "useGraphicStatisticRulers"]) {
        if (typeof source[key] === "boolean") attributes[toKebabCase(key)] = String(source[key]);
      }
      for (const key of ["valueBarWidth", "statisticRulerWidth", "rulerLayer"]) {
        if (typeof source[key] === "number" && Number.isFinite(source[key])) attributes[toKebabCase(key)] = String(source[key]);
      }
      const colors: Record<string, string> = {};
      for (const key of ["majorGridColor", "minorGridColor", "valueBarColor", "statisticRulerColor"]) {
        if (typeof source[key] === "string") {
          const color = normalizeCssColor(source[key], "");
          if (color) { attributes[toKebabCase(key)] = color; colors[toKebabCase(key)] = color; }
        }
      }
      const sizeFactor = finiteNumber(source.sizeFactor, 0);
      const backgroundColor = typeof source.backgroundColor === "string" ? normalizeCssColor(source.backgroundColor, "") : undefined;
      return [{ name: source.name, visible: source.visible !== false, backgroundColor,
        spacePortion: sizeFactor > 0 ? sizeFactor : Math.max(1, finiteNumber(source.spacePortion, 1)), attributes, colors }];
    });
  } catch { return []; }
}

function renderTrendWindows(
  parent: HmiTrendControl, windows: readonly TrendWindow[], defaultWindow: string, pens: readonly TrendPen[],
  axes: readonly TrendPen[], backgroundColor: string, foregroundColor: string,
  runtime: RuntimeTrendData | undefined, windowDivider: string, separateScrollbars: boolean,
  ruler: TrendRulerState | undefined, statistics: TrendStatisticsState | undefined,
  relativeAxis: boolean, foregroundPens: ReadonlyMap<string, number>,
  pausedFunctionTrendData?: string,
  functionViewport?: FunctionTrendViewport,
): string {
  const penWindow = (pen: TrendPen) => pen.renderWindowName ?? pen.trendWindowName ?? defaultWindow;
  const timeAxes = parseTimeAxes(parent.getAttribute("time-axes"));
  const xValueAxes = parseXValueAxes(parent.getAttribute("x-value-axes"));
  const timeAxisWindow = (axis: TimeAxis) => axis.trendWindowName
    ?? pens.find(pen => pen.timeAxisName === axis.name)?.renderWindowName
    ?? pens.find(pen => pen.timeAxisName === axis.name)?.trendWindowName ?? defaultWindow;
  const xValueAxisWindow = (axis: NumericXAxis) => {
    const pen = pens.find(candidate => candidate.xValueAxisName === axis.name);
    return axis.trendWindowName ?? (pen ? penWindow(pen) : defaultWindow);
  };
  const axisWindow = (axis: TrendPen) => axis.trendWindowName
    ?? pens.find(pen => pen.valueAxisName === axis.valueAxisName)?.renderWindowName
    ?? pens.find(pen => pen.valueAxisName === axis.valueAxisName)?.trendWindowName ?? defaultWindow;
  return windows.map(window => {
    const windowPens = pens.filter(pen => penWindow(pen) === window.name);
    const windowTimeAxes = timeAxes.filter(axis => timeAxisWindow(axis) === window.name);
    const windowAxes = axes.filter(axis => axisWindow(axis) === window.name || windowPens.some(pen => pen.valueAxisName === axis.valueAxisName))
      .map(axis => axisWindow(axis) === window.name ? axis : { ...axis, valueAxisVisible: false });
    const attributes: Record<string, string> = {};
    for (const name of [...HmiTrendControl.observedAttributes, "lang"]) {
      const value = parent.getAttribute(name);
      if (value !== null && name !== "archive-data" && name !== "trend-windows" && name !== "reverse-trend-window-order" && name !== "connect-trend-windows" &&
        name !== "trend-window-divider-width" && name !== "trend-window-divider-color")
        attributes[name] = value;
    }
    Object.assign(attributes, window.attributes, {
      "control-name": window.name, "show-toolbar": "false", "show-status-bar": "false",
      "display-chart-title": "false",
      "relative-axis-view": String(relativeAxis),
      pens: JSON.stringify(windowPens),
      "value-axes": JSON.stringify(windowAxes),
      "time-axes": JSON.stringify(windowTimeAxes.map(axis => axis.configuration)),
      "x-value-axes": JSON.stringify(xValueAxes.filter(axis => xValueAxisWindow(axis) === window.name ||
        windowPens.some(pen => pen.xValueAxisName === axis.name))
        .map(axis => xValueAxisWindow(axis) === window.name ? axis : { ...axis, visible: false })),
    });
    const foreground = foregroundPens.get(window.name);
    if (foreground !== undefined) attributes["foreground-pen"] = String(foreground);
    if (!separateScrollbars) {
      delete attributes["scroll-bar-visibility"];
      attributes["display-scroll-mechanism"] = "false";
    }
    let windowRuntime = runtime;
    if (ruler) {
      const enabled = ruler.enabled && (!separateScrollbars || window.name === (ruler.windowName ?? windows[0]?.name));
      attributes["display-value-bar"] = String(enabled);
      if (windowRuntime) windowRuntime = { ...windowRuntime, rulerEnabled: enabled, ruler: ruler.time ?? windowRuntime.ruler };
    }
    if (statistics) {
      const area = !separateScrollbars || window.name === (statistics.windowName ?? windows[0]?.name) ? statistics.area : undefined;
      attributes["display-statistic-rulers"] = String(statistics.enabled);
      if (windowRuntime) windowRuntime = { ...windowRuntime, statisticsEnabled: statistics.enabled, statisticsArea: area };
    }
    if (windowRuntime) attributes["runtime-data"] = JSON.stringify(windowRuntime);
    if (pausedFunctionTrendData !== undefined) attributes["xy-runtime-data"] = pausedFunctionTrendData;
    if (functionViewport) attributes["xy-viewport"] = JSON.stringify(functionViewport);
    if (window.backgroundColor) attributes["window-background-color"] = window.backgroundColor;
    if (axes.length && !windowAxes.length) attributes["y-axis-scale-visible"] = "false";
    if (timeAxes.length && !windowTimeAxes.length) attributes["x-axis-scale-visible"] = "false";
    const css = Object.entries(window.colors).map(([name, color]) => `--hmi-trend-${name}:${color};`).join("");
    const attributeText = Object.entries(attributes).map(([name, value]) => `${name}="${escapeHtml(value)}"`).join(" ");
    return `<hmi-trend-control data-trend-window="${escapeHtml(window.name)}" style="position:relative;display:block;background:${escapeHtml(window.backgroundColor || backgroundColor)};color:${escapeHtml(foregroundColor)};${css}" ${attributeText}></hmi-trend-control>`;
  }).join(windowDivider);
}

function parseToolbarButtons(source: HTMLElement): Record<string, unknown>[] {
  try {
    const parsed: unknown = JSON.parse(source.getAttribute("toolbar-buttons") ?? "null");
    if (Array.isArray(parsed)) return parsed.filter((value): value is Record<string, unknown> =>
      typeof value === "object" && value !== null && !Array.isArray(value));
  } catch {}
  return [];
}

function isEnabledTrendButton(button: Record<string, unknown>): boolean {
  return button.visible !== false && button.enabled !== false && button.active !== false;
}

function renderToolbarButtons(source: HTMLElement, buttons: Record<string, unknown>[], rulerEnabled: boolean, statisticsEnabled: boolean, paused: boolean, hasArchive: boolean, relativeAxis: boolean | undefined, zoomMode: TrendZoomMode | null | undefined, timeRangeAvailable: boolean, foregroundAvailable: boolean, trendSelectionAvailable: boolean, statisticsAvailable: boolean, exportAvailable: boolean): string {
  if (!source.hasAttribute('toolbar-buttons') && source.hasAttribute('runtime-data'))
    buttons = Object.entries(toolbarIds).map(([name,id]) => ({sourceType:name,controlId:id}));
  const tooltips = readBooleanAttribute(source, "show-toolbar-tooltips", true);
  const order = (button: Record<string, unknown>) => typeof button.order === "number" && Number.isFinite(button.order) ? button.order : 0;
  return buttons.filter(button=>button.visible!==false).sort((a,b)=>order(a)-order(b)).map(button=>{
    const identity = typeof button.sourceType === "string" ? button.sourceType : undefined;
    const separator = button.beginGroup === true
      ? '<span class="hmi-toolbar-separator" aria-hidden="true" style="display: inline-block; height: 1.2em; border-inline-start: 1px solid currentColor; margin-inline: .35em; vertical-align: middle;"></span>'
      : "";
    const title = tooltips && typeof button.tooltip === "string" ? ` title="${escapeHtml(button.tooltip)}"` : "";
    const nativeEnabled = typeof button.enabled === "boolean" ? ` data-configured-enabled="${button.enabled}"` : "";
    const name = identity !== undefined ? ` data-button-source-type="${escapeHtml(identity)}"` : "";
    const id = typeof button.controlId === 'number' && Number.isInteger(button.controlId) ? button.controlId : undefined;
    if (typeof button.customActionId === "number" && Number.isSafeInteger(button.customActionId)) {
      const disabled = (!source.hasAttribute("runtime-data") && !source.hasAttribute("xy-runtime-data")) || !isEnabledTrendButton(button);
      const label = typeof button.tooltip === "string" && button.tooltip.trim() || identity || String(button.customActionId);
      return `${separator}<button class="configured-toolbar-button" type="button" data-trend-custom-id="${button.customActionId}"${disabled ? " disabled" : ""}${name}${nativeEnabled}${title}>${escapeHtml(label)}</button>`;
    }
    if ((id === 21 || id === 17) && identity === "Print") {
      const disabled = (!source.hasAttribute("runtime-data") && !source.hasAttribute("xy-runtime-data")) || !isEnabledTrendButton(button);
      return `${separator}<button class="configured-toolbar-button" type="button" data-control-print="true"${disabled ? " disabled" : ""}${name}${nativeEnabled}${title}>Print</button>`;
    }
    if ((id === 24 && identity === "AttachDB") || (id === 25 && identity === "DetachDB")) {
      const disabled = !source.hasAttribute("runtime-data") || !isEnabledTrendButton(button);
      const label = typeof button.tooltip === "string" && button.tooltip.trim() || (id === 24 ? "Attach archive" : "Detach archive");
      return `${separator}<button class="configured-toolbar-button" type="button" data-trend-backup="${id}"${disabled ? " disabled" : ""}${name}${nativeEnabled}${title}>${escapeHtml(label)}</button>`;
    }
    if (id === 1 && identity === "ShowHelp") {
      const label = typeof button.tooltip === "string" && button.tooltip.trim() || "?";
      const disabled = (!source.hasAttribute("runtime-data") && !source.hasAttribute("xy-runtime-data")) || !isEnabledTrendButton(button);
      return `${separator}<button class="configured-toolbar-button" type="button" data-control-help="true"${disabled ? " disabled" : ""}${name}${nativeEnabled}${title}>${escapeHtml(label)}</button>`;
    }
    const zoom = button.zoomCommand;
    if (isTrendZoomCommand(zoom)) {
      const disabled = zoomMode === undefined || !isEnabledTrendButton(button);
      const xyPlot = source.getAttribute("chart-style") === "XYPlot";
      const label = xyPlot && zoom === "Time" ? "Zoom X axis" : xyPlot && zoom === "Value" ? "Zoom Y axis" : zoomLabels[zoom];
      return `${separator}<button class="configured-toolbar-button" type="button" data-trend-zoom-command="${zoom}"${zoom === "Original" ? "" : ` aria-pressed="${zoomMode === zoom}"`}${disabled ? " disabled" : ""}${name}${nativeEnabled}${title}>${label}</button>`;
    }
    if (button.togglesRelativeAxis === true) {
      const disabled = relativeAxis === undefined || button.enabled === false || button.active === false;
      return `${separator}<button class="configured-toolbar-button" type="button" data-trend-toggle-relative-axis="" aria-pressed="${relativeAxis === true}"${disabled ? " disabled" : ""}${name}${nativeEnabled}${title}>Relative axis</button>`;
    }
    if (button.opensProperties === true) {
      const disabled = (!trendSelectionAvailable && !timeRangeAvailable) || !isEnabledTrendButton(button);
      return `${separator}<button class="configured-toolbar-button" type="button" data-trend-properties="" aria-haspopup="dialog"${disabled ? " disabled" : ""}${name}${nativeEnabled}${title}>Trend properties</button>`;
    }
    if (button.selectsTimeRange === true) {
      const disabled = !timeRangeAvailable || !isEnabledTrendButton(button);
      return `${separator}<button class="configured-toolbar-button" type="button" data-trend-select-time-range="" aria-haspopup="dialog"${disabled ? " disabled" : ""}${name}${nativeEnabled}${title}>Select time range</button>`;
    }
    if (button.selectsTrends === true) {
      const disabled = !trendSelectionAvailable || !isEnabledTrendButton(button);
      return `${separator}<button class="configured-toolbar-button" type="button" data-trend-select-trends="" aria-haspopup="dialog"${disabled ? " disabled" : ""}${name}${nativeEnabled}${title}>Select trends</button>`;
    }
    const navigation = button.archiveNavigation;
    if (isArchiveNavigation(navigation)) {
      const disabled = !paused || !hasArchive || button.enabled === false || button.active === false;
      return `${separator}<button class="configured-toolbar-button" type="button" data-trend-archive-navigation="${navigation}" aria-label="${navigation} archived period"${disabled ? " disabled" : ""}${name}${nativeEnabled}${title}>${navigation}</button>`;
    }
    const foreground = button.foregroundNavigation;
    if (foreground === "Previous" || foreground === "Next") {
      const disabled = !foregroundAvailable || !isEnabledTrendButton(button);
      return `${separator}<button class="configured-toolbar-button" type="button" data-trend-foreground-navigation="${foreground}"${disabled ? " disabled" : ""}${name}${nativeEnabled}${title}>${foreground} trend</button>`;
    }
    if (button.togglesDisplayUpdate === true) {
      const sampleAttribute = source.getAttribute("chart-style") === "XYPlot" ? "xy-runtime-data" : "runtime-data";
      const disabled = button.enabled === false || button.active === false || (!paused && !source.hasAttribute(sampleAttribute));
      return `${separator}<button class="configured-toolbar-button" type="button" data-trend-toggle-update="" aria-label="Pause updates" aria-pressed="${paused}"${disabled ? " disabled" : ""}${name}${nativeEnabled}${title}>${paused ? "Resume" : "Pause"}</button>`;
    }
    if (button.togglesValueRuler === true)
      return `${separator}<button class="configured-toolbar-button" type="button" data-trend-toggle-ruler="" aria-pressed="${rulerEnabled}"${button.enabled === false || button.active === false ? ' disabled' : ''}${name}${nativeEnabled}${title}>Ruler</button>`;
    if (button.togglesStatisticsRulers === true)
      return `${separator}<button class="configured-toolbar-button" type="button" data-trend-toggle-statistics="" aria-pressed="${statisticsEnabled}"${button.enabled === false || button.active === false ? ' disabled' : ''}${name}${nativeEnabled}${title}>Statistics area</button>`;
    if (button.calculatesStatistics === true)
      return `${separator}<button class="configured-toolbar-button" type="button" data-trend-calculate-statistics="" aria-haspopup="dialog"${!statisticsAvailable || !isEnabledTrendButton(button) ? " disabled" : ""}${name}${nativeEnabled}${title}>Calculate statistics</button>`;
    if (button.exportsData === true) {
      const dialog = readBooleanAttribute(source, "export-show-dialog", true) ? ' aria-haspopup="dialog"' : "";
      return `${separator}<button class="configured-toolbar-button" type="button" data-trend-export=""${dialog}${!exportAvailable || !isEnabledTrendButton(button) ? " disabled" : ""}${name}${nativeEnabled}${title}>Export data</button>`;
    }
    if (source.hasAttribute('runtime-data') && id !== undefined && Object.values(toolbarIds).includes(id))
      return `${separator}<button class="configured-toolbar-button" type="button" data-trend-action="${id}"${button.enabled === false ? ' disabled' : ''}${name}${nativeEnabled}${title}>${escapeHtml(Object.keys(toolbarIds).find(key => toolbarIds[key] === id) ?? identity ?? String(id))}</button>`;
    return `${separator}<button class="configured-toolbar-button" type="button" disabled data-preview="configuration"${name}${nativeEnabled}${title}>${escapeHtml(identity ?? "Configured toolbar button")}</button>`;
  }).join("");
}

function isArchiveNavigation(value: unknown): value is TrendArchiveNavigation {
  return value === "First" || value === "Previous" || value === "Next" || value === "Last";
}

function isTrendZoomCommand(value: unknown): value is TrendZoomCommand {
  return typeof value === "string" && Object.hasOwn(zoomLabels, value);
}

function isPanZoomMode(mode: TrendZoomCommand | undefined): mode is "Move" | "MoveValue" {
  return mode === "Move" || mode === "MoveValue";
}

function findTrendPlot(event: Event): HTMLElement | undefined {
  return event.composedPath().find((node): node is HTMLElement =>
    node instanceof HTMLElement && node.matches(".plot:not(.window-layout)"));
}

function renderStatusPanels(source: HTMLElement, fallback: string): string {
  let panels: Record<string, unknown>[] = [];
  try {
    const parsed: unknown = JSON.parse(source.getAttribute("status-bar-panels") ?? "null");
    if (Array.isArray(parsed)) panels = parsed.filter((value): value is Record<string, unknown> =>
      typeof value === "object" && value !== null && !Array.isArray(value));
  } catch { /* Malformed configuration falls back to the default status text. */ }
  if (panels.length === 0) return escapeHtml(source.getAttribute("status-bar-text") ?? fallback);
  const tooltips = readBooleanAttribute(source, "show-status-bar-tooltips", true);
  const order = (panel: Record<string, unknown>) => typeof panel.order === "number" && Number.isFinite(panel.order) ? panel.order : 0;
  return panels.filter(panel => panel.visible !== false).sort((a, b) => order(a) - order(b)).map(panel => {
    const width = typeof panel.width === "number" && Number.isFinite(panel.width) && panel.width >= 0 ? panel.width : undefined;
    const style = panel.autoSize === true ? "flex: 1 1 auto;" : width !== undefined ? `flex: 0 0 ${toCss(width)}px;width: ${toCss(width)}px;` : "flex: 0 1 auto;";
    const title = tooltips && typeof panel.tooltip === "string" ? ` title="${escapeHtml(panel.tooltip)}"` : "";
    const identity = typeof panel.sourceType === "string" ? ` data-panel-source-type="${escapeHtml(panel.sourceType)}"` : "";
    return `<span class="status-panel"${identity}${title} style="${style}">${escapeHtml(typeof panel.text === "string" ? panel.text : "")}</span>`;
  }).join("");
}

function renderGrid(
  verticalVisible: boolean,
  horizontalVisible: boolean,
  majorVisible: boolean,
  minorVisible: boolean,
  trendColor: string | undefined,
  divisions?: { x: number; y: number },
): string[] {
  const lines: string[] = [];
  if (horizontalVisible) {
    const steps = divisions ? divisions.y * 2 : 10;
    for (let index = 0; index <= steps; index++) {
      const major = index % 2 === 0;
      if ((major && !majorVisible) || (!major && !minorVisible)) continue;
      const y = toCss(index / steps * 100);
      const color = major && trendColor !== undefined
        ? escapeHtml(trendColor)
        : `var(--hmi-trend-${major ? "major" : "minor"}-grid-color, ${major ? "#c8c8c8" : "#dedede"})`;
      lines.push(`<line x1="0" y1="${y}" x2="100" y2="${y}" stroke="${color}" stroke-width="${major ? "0.42" : "0.25"}"></line>`);
    }
  }
  if (verticalVisible) {
    const steps = divisions ? divisions.x * 2 : 7;
    for (let index = 0; index <= steps; index++) {
      const major = index % 2 === 0;
      if ((major && !majorVisible) || (!major && !minorVisible)) continue;
      const x = (index / steps) * 100;
      const color = major && trendColor !== undefined
        ? escapeHtml(trendColor)
        : `var(--hmi-trend-${major ? "major" : "minor"}-grid-color, ${major ? "#c8c8c8" : "#dedede"})`;
      lines.push(`<line x1="${toCss(x)}" y1="0" x2="${toCss(x)}" y2="100" stroke="${color}" stroke-width="${major ? "0.42" : "0.25"}"></line>`);
    }
  }
  return lines;
}

function collectValueAxes(pens: readonly TrendPen[], configuredAxes: readonly TrendPen[]): TrendPen[] {
  const axes = new Map<string, TrendPen>();
  for (const pen of [...configuredAxes, ...pens]) {
    if (pen.valueAxisName && !axes.has(pen.valueAxisName)) axes.set(pen.valueAxisName, pen);
  }
  return [...axes.values()];
}

function resolveAutomaticValueRanges(pens: readonly TrendPen[], runtime: RuntimeTrendData | undefined):
  Map<string, { minimum: number; maximum: number }> {
  const ranges = new Map<string, { minimum: number; maximum: number }>();
  if (!runtime) return ranges;
  const seriesByNumber = new Map(runtime.series.map(series => [series.number, series]));
  for (const pen of pens) {
    const name = pen.valueAxisName;
    if (!name || pen.valueAxisAutoScale !== true || pen.visible === false) continue;
    const scaleType = pen.axisScaleType ?? 0;
    for (const point of seriesByNumber.get(pen.number)?.points ?? []) {
      if (point.time < runtime.from || point.time > runtime.to || point.quality === "bad" || point.value === null ||
        !Number.isFinite(scaledValue(point.value, scaleType))) continue;
      const range = ranges.get(name);
      if (range) {
        range.minimum = Math.min(range.minimum, point.value);
        range.maximum = Math.max(range.maximum, point.value);
      } else {
        ranges.set(name, { minimum: point.value, maximum: point.value });
      }
    }
  }
  for (const [name, range] of ranges) {
    if (range.minimum !== range.maximum) continue;
    const value = range.minimum;
    const delta = value === 0 ? 1 : Math.max(Number.MIN_VALUE, Math.abs(value) * 0.05);
    const minimum = value - delta;
    const maximum = value + delta;
    if (Number.isFinite(minimum) && Number.isFinite(scaledValue(minimum, value > 0 ? 1 : value < 0 ? 2 : 0)))
      range.minimum = minimum;
    if (Number.isFinite(maximum) && Number.isFinite(scaledValue(maximum, value > 0 ? 1 : value < 0 ? 2 : 0)))
      range.maximum = maximum;
  }
  return ranges;
}

function resolveTrendScrollRange(snapshot: RuntimeTrendData, pens: readonly TrendPen[], backup?:RuntimeTrendData["backup"]): TrendScrollRange | undefined {
  if (backup && Number.isFinite(backup.from) && Number.isFinite(backup.to) && backup.from<=backup.to) {
    const duration=snapshot.to-snapshot.from;
    const archiveLast=Math.max(backup.from,backup.to-duration);
    return {duration,first:Math.min(snapshot.from,backup.from),last:Math.max(snapshot.from,archiveLast),
      archiveFirst:backup.from,archiveLast};
  }
  const visible = new Set(pens.filter(pen => pen.visible !== false).map(pen => pen.number));
  const duration = snapshot.to - snapshot.from;
  let firstSample = Infinity;
  let lastSample = -Infinity;
  for (const series of snapshot.series) {
    if (!visible.has(series.number)) continue;
    for (const point of series.points) {
      firstSample = Math.min(firstSample, point.time);
      lastSample = Math.max(lastSample, point.time);
    }
  }
  const first = Math.min(snapshot.from, firstSample);
  const end = Math.max(snapshot.to, lastSample);
  const last = end - duration;
  if (!Number.isFinite(end - first) || !Number.isFinite(duration) || last <= first) return undefined;
  if (!Number.isFinite(firstSample)) return { first, last, duration };
  const archiveFirst = Math.min(firstSample, last);
  return { first, last, duration, archiveFirst, archiveLast: Math.max(archiveFirst, lastSample - duration) };
}

function renderTrendScrollbar(range: TrendScrollRange | undefined, runtime: RuntimeTrendData | undefined,
  flipped: boolean, live: boolean): string {
  if (!range || !runtime) {
    return `<div class="scrollbar" aria-hidden="true"><div class="scroll-thumb"${flipped && live ? ' style="margin-left: 0"' : ""}></div></div>`;
  }
  const travel = range.last - range.first;
  const width = Math.max(3, 100 * range.duration / (travel + range.duration));
  const start = new Date(runtime.from);
  const end = new Date(runtime.to);
  const label = Number.isFinite(start.getTime()) && Number.isFinite(end.getTime())
    ? ` aria-valuetext="${start.toISOString()} to ${end.toISOString()}"` : "";
  return `<div class="scrollbar"><input data-trend-time-scroll="" type="range" dir="${flipped ? "rtl" : "ltr"}"
    aria-label="Displayed trend time"${label} min="0" max="${travel}" step="any"
    value="${clamp(runtime.from - range.first, 0, travel)}" style="--hmi-trend-scroll-thumb-width: ${toCss(width)}%;"></div>`;
}

function scaledValue(value: number, scaleType: number): number {
  if (scaleType === 1) return Math.log(value);
  if (scaleType === 2) return -Math.log(-value);
  return value;
}

function parseFunctionTrendSamples(raw: string | null): FunctionTrendSamples | undefined {
  if (!raw) return undefined;
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return undefined;
    const samples = new Map<number, FunctionTrendPoint[]>();
    for (const series of data) {
      if (!series || !Number.isSafeInteger(series.number) || !Array.isArray(series.points)) continue;
      samples.set(series.number, series.points.map((point: Partial<FunctionTrendPoint> | null) => ({
        x: typeof point?.x === "number" && Number.isFinite(point.x) ? point.x : null,
        y: typeof point?.y === "number" && Number.isFinite(point.y) ? point.y : null,
        breakBefore: point?.breakBefore === true,
        quality: typeof point?.quality === "string" ? point.quality : undefined,
      })));
    }
    return samples;
  } catch { return undefined; }
}

function readFunctionTrendViewport(raw: string | null): FunctionTrendViewport | undefined {
  if (!raw) return undefined;
  try {
    const value = JSON.parse(raw) as Partial<FunctionTrendViewport> | null;
    if (!value || typeof value.from !== "number" || typeof value.to !== "number" ||
      !Number.isFinite(value.from) || !Number.isFinite(value.to) || value.from >= value.to ||
      !Array.isArray(value.zoomY) || value.zoomY.length !== 2 || !value.zoomY.every(Number.isFinite) || value.zoomY[0] >= value.zoomY[1])
      return undefined;
    const candidate: unknown = value.mode;
    const mode = isTrendZoomCommand(candidate) && candidate !== "Original" ? candidate : undefined;
    return { from: value.from, to: value.to, zoomY: value.zoomY, mode };
  } catch { return undefined; }
}

function resolveFunctionTrendRange(pens: readonly TrendPen[], samples: FunctionTrendSamples, coordinate: "x" | "y", scale: number) {
  let minimum = Infinity, maximum = -Infinity;
  for (const pen of pens) {
    if (pen.visible === false) continue;
    for (const point of samples.get(pen.number) ?? []) {
      if (point.quality === "bad" || point.x === null || point.y === null) continue;
      const value = point[coordinate]!;
      if (!Number.isFinite(scaledValue(value, scale))) continue;
      minimum = Math.min(minimum, value);
      maximum = Math.max(maximum, value);
    }
  }
  if (!Number.isFinite(minimum)) return undefined;
  if (minimum === maximum) {
    const delta = minimum === 0 ? 1 : Math.max(Number.MIN_VALUE, Math.abs(minimum) * 0.05);
    if (Number.isFinite(scaledValue(minimum - delta, scale))) minimum -= delta;
    if (Number.isFinite(scaledValue(maximum + delta, scale))) maximum += delta;
  }
  return { minimum, maximum };
}

function containsTwoTrendSamples(points: readonly TrendPlotPoint[],
  left: number, right: number, top: number, bottom: number): boolean {
  let count = 0;
  for (const { x, y } of points) {
    if (x >= left && x <= right && y >= top && y <= bottom && ++count === 2) return true;
  }
  return false;
}

function renderFunctionTrendPens(pens: readonly TrendPen[], axes: readonly NumericXAxis[], samples: FunctionTrendSamples | undefined,
  minimum: number, maximum: number, flipped: boolean, decimalPlaces: number, foreground?: TrendPen,
  zoomPoints?: TrendPlotPoint[]): string {
  if (!samples) return "";
  const axesByName = new Map(axes.map(axis => [axis.name, axis]));
  const project = (value: number, min: number, max: number, scale: number) => {
    if (scale !== 0 && scale !== 1 && scale !== 2) return NaN;
    const start = scaledValue(min, scale), end = scaledValue(max, scale);
    return (scaledValue(value, scale) - start) / (end - start) * 100;
  };
  const curves = pens.map((pen, index) => {
    const axis = pen.xValueAxisName ? axesByName.get(pen.xValueAxisName) : axes[0];
    if (!axis || axis.autoRange || axis.minimum === undefined || axis.maximum === undefined) return "";
    const color = normalizePenColor(pen.color, index);
    const width = clamp(pen.width ?? 2, 0.5, 12);
    const minY = pen.minimum ?? minimum, maxY = pen.maximum ?? maximum;
    const yScale = pen.axisScaleType ?? 0;
    const precision = pen.autoDecimalPlaces ? automaticDecimalPlaces(minY, maxY, yScale)
      : clamp(Math.trunc(pen.decimalPlaces ?? decimalPlaces), 0, 12);
    type PlotPoint = { x: number; y: number; value: number; uncertain: boolean };
    const segments: PlotPoint[][] = [];
    let segment: PlotPoint[] = [];
    for (const point of samples.get(pen.number) ?? []) {
      const x = point.x === null ? NaN : project(point.x, axis.minimum, axis.maximum, axis.scaleType ?? 0);
      const y = point.y === null ? NaN : project(point.y, minY, maxY, yScale);
      const invalid = point.quality === "bad" || point.y === null || !Number.isFinite(x) || !Number.isFinite(y);
      if (invalid || point.breakBefore) {
        if (segment.length) segments.push(segment);
        segment = [];
      }
      if (!invalid && point.y !== null) {
        const projected = { x: flipped ? 100 - x : x, y: 100 - y, value: point.y, uncertain: point.quality === "uncertain" };
        segment.push(projected);
        zoomPoints?.push(projected);
      }
    }
    if (segment.length) segments.push(segment);
    const body = segments.map(points => {
      const text = trendPointText(points, pen.lineType);
      const line = renderTrendLine(pen, points, text, color, width, pen.exponentialFormat === true, precision);
      const markerColor = pen.markerColor ?? color;
      const markers = pen.marker && pen.marker !== "0" ? points.map(point => renderMarker(pen,
        trendSegmentColor(pen, markerColor, point.value, point.uncertain),
        point.x, point.y, markerRadius(pen, clamp(width + 1, 2, 5)))).join("") : "";
      if (!markers && points.length === 1 && pen.lineType !== 0 && pen.lineType !== 3) {
        const point = points[0]!;
        return `<circle cx="${toCss(point.x)}" cy="${toCss(point.y)}" r="${toCss(width)}" fill="${escapeHtml(trendSegmentColor(pen, color, point.value, point.uncertain))}"></circle>`;
      }
      return line + markers;
    }).join("");
    return body ? `<g data-function-trend-pen="${pen.number}">${body}</g>` : "";
  });
  if (foreground) {
    const index = pens.indexOf(foreground);
    if (index >= 0) curves.push(...curves.splice(index, 1));
  }
  return curves.join("");
}

function parseXValueAxes(value: string | null): NumericXAxis[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap(entry => {
      if (!entry || typeof entry !== "object") return [];
      const source = entry as Record<string, unknown>;
      const axis: NumericXAxis = {};
      for (const key of ["name", "trendWindowName", "label", "color", "alignment"] as const)
        if (typeof source[key] === "string") axis[key] = source[key];
      for (const key of ["visible", "autoRange", "exponentialFormat"] as const)
        if (typeof source[key] === "boolean") axis[key] = source[key];
      for (const key of ["minimum", "maximum", "divisionCount", "decimalPlaces", "scaleType"] as const)
        if (typeof source[key] === "number" && Number.isFinite(source[key])) axis[key] = source[key];
      return [axis];
    });
  } catch { return []; }
}

function renderXValueAxes(axes: readonly NumericXAxis[], flipped: boolean, foregroundColor: string): string {
  const visibleAxes = axes.filter(axis => axis.visible !== false);
  let top = visibleAxes.filter(axis => axis.alignment === "Top").length;
  let bottom = visibleAxes.filter(axis => axis.alignment !== "Top").length;
  return visibleAxes.map(axis => {
    const alignment = axis.alignment === "Top" ? "top" : "bottom";
    const row = alignment === "top" ? --top : --bottom;
    const color = normalizeCssColor(axis.color, foregroundColor);
    let labels = `<span class="axis-label x-label" style="left:50%">${axis.autoRange === true ? "Automatic X range unavailable" : "X-axis range unavailable"}</span>`;
    if (axis.autoRange !== true && axis.minimum !== undefined && axis.maximum !== undefined) {
      const scaleType = axis.scaleType ?? 0;
      const supportedScale = scaleType === 0 || scaleType === 1 || scaleType === 2;
      const validRange = scaleType === 0 || scaleType === 1 && axis.minimum > 0 && axis.maximum > 0
        || scaleType === 2 && axis.minimum < 0 && axis.maximum < 0;
      if (!supportedScale || !validRange) {
        labels = `<span class="axis-label x-label" style="left:50%">${supportedScale ? "Invalid X-axis range" : "X-axis scaling unavailable"}</span>`;
      } else {
        const divisions = clamp(Math.trunc(axis.divisionCount ?? 5), 1, 100);
        const precision = axis.decimalPlaces === undefined ? automaticDecimalPlaces(axis.minimum, axis.maximum, scaleType)
          : clamp(Math.trunc(axis.decimalPlaces), 0, 12);
        labels = Array.from({ length: divisions + 1 }, (_, index) => {
          const ratio = index / divisions;
          const value = valueAtYAxisPosition((1 - ratio) * 100, axis.minimum!, axis.maximum!, scaleType);
          return `<span class="axis-label x-label" style="left:${toCss((flipped ? 1 - ratio : ratio) * 100)}%">${escapeHtml(formatAxisValue(value, precision, axis.exponentialFormat === true))}</span>`;
        }).join("");
      }
    }
    return `<div class="numeric-x-axis ${alignment}" data-x-value-axis="${escapeHtml(axis.name ?? "")}"${axis.trendWindowName ? ` data-trend-window="${escapeHtml(axis.trendWindowName)}"` : ""} style="${alignment}:-${toCss((row + 1) * xAxisRowHeight)}em;color:${escapeHtml(color)}">${labels}${axis.label ? `<span class="x-axis-title">${escapeHtml(axis.label)}</span>` : ""}</div>`;
  }).join("");
}

function renderValueAxes(
  axes: readonly TrendPen[], pens: readonly TrendPen[],
  minimum: number, maximum: number, decimalPlaces: number, foregroundColor: string, foreground?: TrendPen,
): string {
  const visibleAxes = axes.filter(axis => axis.valueAxisVisible !== false);
  let left = visibleAxes.filter(axis => axis.valueAxisAlignment !== "Right").length;
  let right = visibleAxes.filter(axis => axis.valueAxisAlignment === "Right").length;
  return visibleAxes.map(axis => {
    const alignment = axis.valueAxisAlignment === "Right" ? "right" : "left";
    // Earlier axes in WinCC's list are farther from the plot on their side.
    const column = alignment === "right" ? --right : --left;
    const trendPenIndex = foreground && foreground.valueAxisName === axis.valueAxisName ? pens.indexOf(foreground) : axis.trendWindowName
      ? pens.findIndex(pen => (pen.renderWindowName ?? pen.trendWindowName) === axis.trendWindowName)
      : pens.length ? 0 : -1;
    const color = axis.valueAxisInTrendColor === true && trendPenIndex >= 0
      ? normalizePenColor(pens[trendPenIndex]!.color, trendPenIndex) : normalizeCssColor(axis.valueAxisColor, foregroundColor);
    const scaleType = axis.axisScaleType ?? 0;
    let message: string | undefined;
    if (axis.valueAxisAutoScale === true) message = "Automatic Y range unavailable";
    else if (axis.minimum === undefined || axis.maximum === undefined) message = "Y-axis range unavailable";
    else if (scaleType !== 0 && scaleType !== 1 && scaleType !== 2) message = "Y-axis scaling unavailable";
    else if (axis.minimum === axis.maximum || scaleType === 1 && (axis.minimum <= 0 || axis.maximum <= 0)
      || scaleType === 2 && (axis.minimum >= 0 || axis.maximum >= 0)) message = "Invalid Y-axis range";
    const axisMinimum = axis.minimum ?? minimum;
    const axisMaximum = axis.maximum ?? maximum;
    const precision = axis.autoDecimalPlaces === true ? automaticDecimalPlaces(axisMinimum, axisMaximum, scaleType)
      : clamp(Math.trunc(axis.decimalPlaces ?? decimalPlaces), 0, 12);
    const labels = message ? `<span class="axis-label y-label axis-status" style="top:50%" title="${message}" aria-label="${message}">—</span>`
      : renderYLabels(axisMinimum, axisMaximum, precision, scaleType, axis.exponentialFormat === true, axis.valueAxisDivisionCount);
    return `<div class="value-axis ${alignment}" data-axis-name="${escapeHtml(axis.valueAxisName!)}"${axis.trendWindowName ? ` data-trend-window="${escapeHtml(axis.trendWindowName)}"` : ""} style="${alignment}:-${toCss((column + 1) * 4.4)}em;color:${escapeHtml(color)}">${labels}${axis.valueAxisLabel ? `<span class="value-axis-title">${escapeHtml(axis.valueAxisLabel)}</span>` : ""}</div>`;
  }).join("");
}

function renderYLabels(
  minimum: number,
  maximum: number,
  decimalPlaces: number,
  axisScaleType: number,
  exponentialFormat: boolean,
  divisionCount = 5,
): string {
  const labels: string[] = [];
  const divisions = clamp(Math.trunc(divisionCount), 1, 100);
  const step = Math.abs(maximum - minimum) / divisions;
  if (!exponentialFormat && step > 0 && step < 1)
    decimalPlaces = Math.max(decimalPlaces, Math.min(12, Math.ceil(-Math.log10(step))));
  for (let index = 0; index <= divisions; index++) {
    const ratio = index / divisions;
    const value = valueAtYAxisPosition(ratio * 100, minimum, maximum, axisScaleType);
    labels.push(`<span class="axis-label y-label" style="top:${toCss(ratio * 100)}%">${escapeHtml(formatAxisValue(value, decimalPlaces, exponentialFormat))}</span>`);
  }
  return labels.join("");
}

function renderPercentageLabels(): string {
  const labels: string[] = [];
  for (let index = 0; index <= 5; index++) {
    const ratio = index / 5;
    labels.push(`<span class="axis-label percentage-label" style="top:${toCss(ratio * 100)}%">${100 - index * 20}%</span>`);
  }
  return labels.join("");
}

/** Keep the scale endpoints where possible, then fit evenly spaced interior
 * labels. Measure in the unscaled panel coordinate system, including nested plots. */
function fitAxisLabels(plot: HTMLElement): void {
  for (const axis of [plot, ...Array.from(plot.querySelectorAll<HTMLElement>(".time-axis,.numeric-x-axis,.value-axis"))]) {
    for (const kind of ["x-label", "y-label", "percentage-label"]) {
      const ticks = Array.from(axis.querySelectorAll<HTMLElement>(":scope > ." + kind));
      if (ticks.length < 2) continue;
      const horizontal = kind === "x-label";
      if (horizontal) ticks.sort((a, b) => a.offsetLeft - b.offsetLeft);
      const available = horizontal ? axis.clientWidth : axis.clientHeight;
      const sizes = ticks.map(tick => horizontal ? tick.offsetWidth : tick.offsetHeight);
      const gap = horizontal ? 8 : 3;
      // The plot rectangle ends at the data limits. Numeric ticks can use the
      // surrounding gutter, so their centers stay on the corresponding values.
      const numeric = horizontal && axis.classList.contains("numeric-x-axis");
      const left = numeric ? plot.offsetLeft : 0;
      const right = numeric ? Math.max(0, (plot.parentElement?.clientWidth ?? 0) - left - plot.offsetWidth) : 0;
      const widest = Math.max(...sizes);
      const extra = Math.min(left, widest / 2) + Math.min(right, widest / 2);
      const count = Math.max(1, Math.min(ticks.length, Math.floor((available + extra + gap) / (widest + gap))));
      const selected = new Set<number>();
      if (count === 1) selected.add(Math.floor(ticks.length / 2));
      else for (let i = 0; i < count; i++) selected.add(Math.round(i * (ticks.length - 1) / (count - 1)));
      // Rounding to actual grid marks can still put two interior labels too close.
      const marks = ticks.map(tick => horizontal ? tick.offsetLeft : tick.offsetTop);
      const positions = marks.map((mark, i) => Math.max(-left, Math.min(available + right - sizes[i]!, mark - sizes[i]! / 2)));
      const last = ticks.length - 1;
      let previous = -Infinity;
      for (let i = 0; i <= last; i++) {
        const tick = ticks[i]!;
        const start = positions[i]!;
        const size = sizes[i]!;
        const visible = selected.has(i) && start >= previous + gap &&
          (count === 1 || i === last || start + size + gap <= positions[last]!);
        tick.style.visibility = visible ? "visible" : "hidden";
        if (!visible) continue;
        previous = start + size;
        const delta = start - marks[i]! + size / 2;
        tick.style.transform = horizontal ? "translateX(calc(-50% + " + delta + "px))"
          : "translateY(calc(-50% + " + delta + "px))";
      }
    }
  }
}

function renderXLabels(values: TimeLabel[]): string {
  return values
    .map((value, index) => {
      const left = (index / Math.max(values.length - 1, 1)) * 100;
      return `<span class="axis-label x-label" style="left:${toCss(left)}%">${escapeHtml(value.primary)}<br>${escapeHtml(value.secondary)}</span>`;
    })
    .join("");
}

function resolveTimeZone(control: Pick<Element, "getAttribute">): string | undefined | null {
  const base = control.getAttribute("time-base")?.toLowerCase();
  if (base === "utc") return "UTC";
  if (base === "server") return null;
  if (base !== "project") return undefined;
  const zone = control.getAttribute("project-time-zone");
  if (zone?.toLowerCase() === "local") return undefined;
  if (!zone) return null;
  try { new Intl.DateTimeFormat("en", { timeZone: zone }); return zone; }
  catch { return null; }
}

function unavailableTimeZoneText(control: Pick<Element, "getAttribute">): string {
  return control.getAttribute("time-base")?.toLowerCase() === "server" ? "Server time zone unavailable" : "Project time zone unavailable";
}

function renderTimeAxes(axes: readonly TimeAxis[], pens: readonly TrendPen[], flipped: boolean, locale: string | undefined, timeZone: string | undefined | null, unavailableText: string, runtime?: RuntimeTrendData, foreground?: TrendPen): string {
  const visibleAxes = axes.filter(axis => axis.attributes["x-axis-scale-visible"] !== "false");
  const columns = {
    top: visibleAxes.filter(axis => axis.attributes["x-axis-alignment"]?.toLowerCase() === "top").length,
    bottom: visibleAxes.filter(axis => axis.attributes["x-axis-alignment"]?.toLowerCase() !== "top").length,
  };
  const now = Date.now();
  return visibleAxes.map(axis => {
    const source = { getAttribute: (name: string) => axis.attributes[name] ?? null };
    const alignment = source.getAttribute("x-axis-alignment")?.toLowerCase() === "top" ? "top" : "bottom";
    const column = --columns[alignment];
    const duration = readDurationMilliseconds(readNumberAttribute(source, "x-axis-time-span", 63_000), source.getAttribute("x-axis-time-span-unit"));
    const startTime = parseAxisTimestamp(source.getAttribute("startTime"));
    const endTime = parseAxisTimestamp(source.getAttribute("endTime"));
    const fixedRange = source.getAttribute("rangeType") === "StartEnd" && startTime !== undefined && endTime !== undefined && endTime >= startTime;
    const start = runtime?.from ?? (fixedRange ? startTime : source.getAttribute("refreshEnabled") === "false" && startTime !== undefined ? startTime : now - duration);
    const span = runtime ? runtime.to-runtime.from : fixedRange ? endTime - startTime : duration;
    const labels = createTimeLabels(new Date(start), readBooleanAttribute(source, "x-axis-date-visible", true), span,
      source.getAttribute("time-format")?.toLowerCase() === "twentyfourhour" ? "twenty-four-hour" : "twelve-hour",
      readBooleanAttribute(source, "display-milliseconds", false), source.getAttribute("x-axis-date-format"), locale, timeZone ?? undefined);
    if (flipped) labels.reverse();
    const trendIndex = foreground?.timeAxisName === axis.name && foreground ? pens.indexOf(foreground)
      : axis.trendWindowName ? pens.findIndex(pen => (pen.renderWindowName ?? pen.trendWindowName) === axis.trendWindowName) : 0;
    const color = readBooleanAttribute(source, "x-axis-in-trend-color", false) && trendIndex >= 0 && pens[trendIndex]
      ? normalizePenColor(pens[trendIndex]!.color, trendIndex) : axis.color;
    const label = source.getAttribute("x-axis-label");
    const measurementMode = !runtime && source.getAttribute("rangeType") === "MeasurementPoints";
    const rangeUnavailable = source.getAttribute("rangeType") === "StartEnd" && !fixedRange;
    const rangeLabels = measurementMode ? `<span class="axis-label x-label" style="left:50%">${escapeHtml(source.getAttribute("measurementPoints") ?? "Unknown")} measurement points (timestamps unavailable)</span>`
      : rangeUnavailable ? `<span class="axis-label x-label" style="left:50%">Time range unavailable</span>`
      : timeZone === null ? `<span class="axis-label x-label" style="left:50%">${escapeHtml(unavailableText)}</span>` : renderXLabels(labels);
    return `<div class="time-axis ${alignment}" data-axis-name="${escapeHtml(axis.name)}" style="${alignment}:calc(-${toCss((column + 1) * xAxisRowHeight)}em - 1px);color:${escapeHtml(color)}">${rangeLabels}${label ? `<span class="axis-label x-axis-title">${escapeHtml(label)}</span>` : ""}</div>`;
  }).join("");
}

function parseAxisTimestamp(value: string | null): number | undefined {
  // Converters emit ISO 8601 with an explicit offset; reject browser-dependent date strings.
  if (!value || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/u.test(value)) return undefined;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? timestamp : undefined;
}

function createTimeLabels(
  start: Date,
  includeDate: boolean,
  timeSpanMilliseconds: number,
  timeFormat: "twelve-hour" | "twenty-four-hour",
  displayMilliseconds: boolean,
  dateFormat: string | null,
  locale: string | undefined,
  timeZone?: string,
): TimeLabel[] {
  const labels: TimeLabel[] = [];
  for (let index = 0; index < 8; index++) {
    const date = new Date(start.getTime() + index * timeSpanMilliseconds / 7);
    labels.push(formatTimeLabel(date, includeDate, timeFormat, displayMilliseconds, dateFormat, locale, timeZone));
  }
  return labels;
}

function readDurationMilliseconds(value: number, unit: string | null): number {
  const normalizedUnit = unit?.trim().toLowerCase();
  const multiplier = normalizedUnit === "seconds" || normalizedUnit === "second" || normalizedUnit === "s"
    ? 1_000
    : normalizedUnit === "minutes" || normalizedUnit === "minute" || normalizedUnit === "min"
      ? 60_000
      : normalizedUnit === "hours" || normalizedUnit === "hour" || normalizedUnit === "h"
        ? 3_600_000
        : normalizedUnit === "days" || normalizedUnit === "day" || normalizedUnit === "d"
          ? 86_400_000
          : 1;
  const duration = value * multiplier;
  return Number.isFinite(duration) ? Math.max(1, duration) : 63_000;
}

export function formatTimeLabel(
  date: Date,
  includeDate: boolean,
  timeFormat: "twelve-hour" | "twenty-four-hour",
  displayMilliseconds: boolean,
  dateFormat: string | null,
  locale: string | undefined,
  timeZone?: string,
  paddedTwelveHour = false,
): TimeLabel {
  const parts = dateParts(date, timeZone);
  const hours = parts.hour;
  const minutes = parts.minute.toString().padStart(2, "0");
  const seconds = parts.second.toString().padStart(2, "0");
  const milliseconds = displayMilliseconds ? `.${date.getMilliseconds().toString().padStart(3, "0")}` : "";
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  const suffix = hours >= 12 ? "PM" : "AM";
  return {
    primary: includeDate ? formatDateLabel(date, dateFormat, locale, timeZone, parts) : "",
    secondary: timeFormat === "twenty-four-hour"
      ? `${hours.toString().padStart(2, "0")}:${minutes}:${seconds}${milliseconds}`
      : `${paddedTwelveHour ? hour12.toString().padStart(2, "0") : hour12}:${minutes}:${seconds}${milliseconds}${paddedTwelveHour ? " " : ""}${suffix}`,
  };
}

function dateParts(date: Date, timeZone: string | undefined): { year: number; month: number; day: number; hour: number; minute: number; second: number } {
  if (!timeZone) return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate(), hour: date.getHours(), minute: date.getMinutes(), second: date.getSeconds() };
  const parts = new Intl.DateTimeFormat("en-US-u-ca-gregory-nu-latn", { timeZone, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" }).formatToParts(date);
  const value = (name: string) => Number(parts.find(part => part.type === name)!.value);
  return { year: value("year"), month: value("month"), day: value("day"), hour: value("hour"), minute: value("minute"), second: value("second") };
}

function formatDateLabel(date: Date, format: string | null, locale: string | undefined, timeZone: string | undefined, parts: ReturnType<typeof dateParts>): string {
  if (!format) return `${parts.month}/${parts.day}/${parts.year}`;
  if (format.toLowerCase() === "automatic") return new Intl.DateTimeFormat(locale, { timeZone }).format(date);
  const tokens: Record<string, string> = {
    dd: parts.day.toString().padStart(2, "0"),
    MM: parts.month.toString().padStart(2, "0"),
    MMM: new Intl.DateTimeFormat(locale, { month: "short", timeZone }).format(date),
    yy: (parts.year % 100).toString().padStart(2, "0"),
    yyyy: parts.year.toString().padStart(4, "0"),
  };
  return format.replace(/yyyy|yy|MMM|MM|dd/gu, token => tokens[token]);
}

function renderPenLegend(pens: readonly TrendPen[], displayIcons: boolean, useTrendNameAsLabel: boolean): string {
  if (pens.length === 0) return `<div class="pen-chip"><span class="pen-name">No configured pens</span></div>`;
  return pens.map((pen, index) => {
    const color = normalizePenColor(pen.color, index);
    const fallback = pen.name || `Pen ${pen.number || index + 1}`;
    const label = useTrendNameAsLabel ? fallback : pen.label ?? fallback;
    const unit = pen.unit ? ` (${pen.unit})` : "";
    const markerColor = pen.markerColor ?? color;
    const marker = pen.marker === undefined || pen.marker === "0"
      ? ""
      : renderMarker(pen, markerColor, 15, 7, markerRadius(pen, 3));
    const icon = displayIcons
      ? `<svg class="pen-icon" viewBox="0 0 30 14" aria-hidden="true"><line x1="1" y1="7" x2="29" y2="7" stroke="${escapeHtml(color)}" stroke-width="${toCss(clamp(pen.width ?? 2, 1, 8))}"${dashAttribute(pen.style)}></line>${marker}</svg>`
      : "";
    return `<div class="pen-chip">${icon}<span class="pen-name">${escapeHtml(label + unit)}</span></div>`;
  }).join("");
}

function renderPens(
  pens: readonly TrendPen[],
  minimumValue: number,
  maximumValue: number,
  xAxisFlipped: boolean,
  decimalPlaces: number,
  runtime?: RuntimeTrendData,
  foreground?: TrendPen,
  zoomPoints?: TrendPlotPoint[],
): string {
  const curves = pens.map((pen, index) => {
    const color = normalizePenColor(pen.color, index);
    const width = clamp(pen.width ?? 2, 1, 8);
    const penMinimum = pen.minimum ?? minimumValue;
    const penMaximumCandidate = pen.maximum ?? maximumValue;
    const penMaximum = penMaximumCandidate === penMinimum ? penMinimum + 1 : penMaximumCandidate;
    const penScaleType = pen.axisScaleType ?? 0;
    const scaledMinimum = scaledValue(penMinimum, penScaleType);
    const scaledMaximum = scaledValue(penMaximum, penScaleType);
    const span = scaledMaximum - scaledMinimum;
    const penExponentialFormat = pen.exponentialFormat === true;
    const penDecimalPlaces = pen.autoDecimalPlaces === true
      ? automaticDecimalPlaces(penMinimum, penMaximum, penScaleType)
      : clamp(Math.trunc(pen.decimalPlaces ?? decimalPlaces), 0, 12);
    const amplitude = Math.max(6, 24 - (index % 8) * 2);
    const points: Array<{ x: number; y: number; value: number; uncertain: boolean }> = [];
    const breaks: number[] = [0];
    const samples = runtime?.series.find(series => series.number === pen.number)?.points ?? [];
    if (runtime) for (const [index, point] of samples.entries()) {
      if (point.breakBefore === true && breaks.at(-1) !== points.length) breaks.push(points.length);
      if (point.time < runtime.from || point.time > runtime.to) {
        // Keep the segment at either crop edge so the plot clips it at the boundary.
        if (!runtime.zoomY) continue;
        const before = samples[index - 1]?.time ?? point.time;
        const after = samples[index + 1]?.time ?? point.time;
        if (point.time < runtime.from && Math.max(before, after) < runtime.from ||
          point.time > runtime.to && Math.min(before, after) > runtime.to) continue;
      }
      const value = point.value === null ? NaN : scaledValue(point.value, penScaleType);
      if (point.quality === 'bad' || point.value === null || !Number.isFinite(value) ||
        !Number.isFinite(span) || span === 0) {
        if (breaks.at(-1) !== points.length) breaks.push(points.length);
        continue;
      }
      const ratio = (value - scaledMinimum) / span;
      const y = 100 - ratio * 100;
      const x = runtimePosition(runtime, point.time, xAxisFlipped, false);
      zoomPoints?.push({ x, y });
      points.push({ x: runtime.zoomY ? x : clamp(x, 0, 100), y: runtime.zoomY ? y : clamp(y, 0, 100),
        value: point.value, uncertain: point.quality === "uncertain" });
    }
    else for (let point = 0; point <= 20; point++) {
      const x = xAxisFlipped ? 100 - point * 5 : point * 5;
      const y = 50 - Math.sin((point + index * 3) * 0.55) * amplitude + (index % 8) * 3;
      const clippedY = clamp(y, 3, 97);
      points.push({
        x,
        y: clippedY,
        value: valueAtYAxisPosition(clippedY, penMinimum, penMaximum, penScaleType),
        uncertain: pen.uncertainColoring === true && point >= 8 && point <= 11,
      });
    }
    if (!points.length) return '';
    const pointText = trendPointText(points, pen.lineType);
    const markerColor = pen.markerColor ?? color;
    const segments = breaks.map((start,index) => points.slice(start,breaks[index+1])).filter(segment => segment.length);
    const area = runtime && pen.fill === true ? segments.map(segment => `<polygon points="${toCss(segment[0]!.x)},100 ${trendPointText(segment,pen.lineType)} ${toCss(segment.at(-1)!.x)},100" fill="${escapeHtml(pen.fillColor ?? color)}" fill-opacity="0.3"></polygon>`).join('') : pen.fill === true
      ? `<polygon points="0,100 ${pointText} 100,100" fill="${escapeHtml(pen.fillColor ?? color)}" fill-opacity="0.3"></polygon>`
      : "";
    const markers = pen.marker === undefined || pen.marker === "0"
      ? ""
      : (pen.lineType === 0 ? points : points.filter((_point, pointIndex) => pointIndex % 5 === 0))
        .map(point => renderMarker(
          pen,
          trendSegmentColor(pen, markerColor, point.value, point.uncertain),
          point.x,
          point.y,
          markerRadius(pen, clamp(width + 1, 2, 5)),
        ))
        .join("");
    const line = pen.lineType === 4 ? renderTrendBars(pen, points, color, width, scaledMinimum, span, penScaleType)
      : segments.map(segment => runtime && segment.length === 1 && pen.lineType !== 3 && !(pen.lineType === 0 && markers)
      ? `<circle cx="${toCss(segment[0]!.x)}" cy="${toCss(segment[0]!.y)}" r="${toCss(width)}" fill="${escapeHtml(color)}"></circle>`
      : renderTrendLine(pen, segment, trendPointText(segment,pen.lineType), color, width, penExponentialFormat, penDecimalPlaces)).join('');
    const alarms = renderAlarmSymbols(pen, points);
    return `<g data-pen-number="${pen.number}"${pen.trendWindowName ? ` data-trend-window="${escapeHtml(pen.trendWindowName)}"` : ""}${pen.timeAxisName ? ` data-time-axis="${escapeHtml(pen.timeAxisName)}"` : ""}>${area}${line}${markers}${alarms}</g>`;
  });
  if (foreground) {
    const index = pens.indexOf(foreground);
    if (index >= 0) curves.push(...curves.splice(index, 1));
  }
  return curves.join("");
}

function resolveTimeSelection(range: TrendTimeSelection, live: RuntimeTrendData, archive: RuntimeTrendData | undefined, pens: readonly TrendPen[]): RuntimeTrendData {
  const { from } = range;
  if ("to" in range) {
    const matching = archive?.from === from && archive.to === range.to ? archive : live;
    return { ...matching, ...range };
  }
  const requested = range.measurementPoints;
  const data = archive?.from === from && archive.measurementPoints === requested ? archive : live;
  const visiblePens = new Set(pens.filter(pen => pen.visible !== false).map(pen => pen.number));
  const times = new Set<number>();
  for (const series of data.series) {
    if (!visiblePens.has(series.number)) continue;
    for (const point of series.points) {
      if (point.time >= from && point.value !== null && point.quality !== "bad") times.add(point.time);
    }
  }
  const available = Math.min(requested, times.size);
  const last = [...times].sort((a, b) => a - b)[available - 1];
  return {
    ...data, from, to: Math.max(from + 1, last ?? from), measurementProgress: { requested, available },
    series: data.series.map(series => ({
      ...series,
      points: last === undefined ? [] : series.points.filter(point => point.time >= from && point.time <= last),
    })),
  };
}

function parseRuntimeData(source: HTMLElement, useEmptyFallback = true, attribute = "runtime-data"): RuntimeTrendData | undefined {
  if (!source.hasAttribute(attribute)) return undefined;
  try {
    const value = JSON.parse(source.getAttribute(attribute) ?? 'null') as RuntimeTrendData;
    if (value && Number.isFinite(value.from) && Number.isFinite(value.to) && value.to > value.from && Array.isArray(value.series))
      return {...value,series:value.series.filter(series => series && typeof series.number === 'number' && Array.isArray(series.points)).map(series => ({
        ...series,
        points:series.points.filter(point => point && Number.isFinite(point.time) && (Number.isFinite(point.value) || point.value === null)),
      }))};
  } catch {}
  return useEmptyFallback ? {series:[],from:0,to:1} : undefined;
}
function runtimePosition(data: Pick<RuntimeTrendData, "from" | "to">, time: number, flipped: boolean, clip = true): number {
  const raw = (time - data.from) / (data.to - data.from) * 100;
  const position = clip ? clamp(raw, 0, 100) : raw;
  return flipped ? 100 - position : position;
}
function rulerTimeAtPointer(target: TrendRulerTarget, event: PointerEvent): number {
  const clientX = target.rotated ? event.clientY : event.clientX;
  const offset = clamp((clientX - target.left) / target.width, 0, 1);
  return target.from + (target.to - target.from) * (target.flipped ? 1 - offset : offset);
}

function readStatisticsArea(value: number[] | undefined): [number, number] | undefined {
  if (!Array.isArray(value) || value.length !== 2 || !Number.isFinite(value[0]) || !Number.isFinite(value[1])) return undefined;
  return [Math.min(value[0]!, value[1]!), Math.max(value[0]!, value[1]!)];
}

function rulerTimestamp(time: number | undefined): string | undefined {
  if (time === undefined) return undefined;
  const date = new Date(time);
  return Number.isFinite(date.getTime()) ? date.toISOString() : undefined;
}

function valueAtRuler(points: RuntimeTrendData["series"][number]["points"], time: number, lineType = 1): number | undefined {
  let lower: (typeof points)[number] | undefined;
  let upper: (typeof points)[number] | undefined;
  for (const point of points) {
    if (point.time <= time && (!lower || point.time >= lower.time)) lower = point;
    if (point.time >= time && (!upper || point.time <= upper.time)) upper = point;
  }
  if (!lower || lower.value === null || lower.quality === "bad") return undefined;
  if (lower.time === time) return lower.value;
  if (!upper || upper.breakBefore === true || upper.value === null || upper.quality === "bad") return undefined;
  if (lineType === 2) return lower.value;
  if (lineType !== 1) return undefined;
  const fraction = (time - lower.time) / (upper.time - lower.time);
  return lower.value * (1 - fraction) + upper.value * fraction;
}

function renderAlarmSymbols(
  pen: TrendPen,
  points: ReadonlyArray<{ x: number; y: number; value: number }>,
): string {
  if (pen.showAlarms !== true) return "";
  return points.filter((_point, index) => index % 4 === 0).flatMap(point => {
    const low = pen.lowerLimit !== undefined && point.value < pen.lowerLimit;
    const high = pen.upperLimit !== undefined && point.value > pen.upperLimit;
    if (!low && !high) return [];
    const size = 3;
    const y = clamp(point.y - 5, size, 100 - size);
    const pointsText = `${toCss(point.x)},${toCss(y - size)} ${toCss(point.x - size)},${toCss(y + size)} ${toCss(point.x + size)},${toCss(y + size)}`;
    return [`<g class="trend-alarm-symbol"><polygon points="${pointsText}" fill="#D71920" stroke="#FFFFFF" stroke-width="0.6"></polygon><title>${high ? "High" : "Low"} limit alarm</title></g>`];
  }).join("");
}

function valueAtYAxisPosition(
  y: number,
  minimumValue: number,
  maximumValue: number,
  axisScaleType: number,
): number {
  const ratio = y / 100;
  if (axisScaleType === 1 && minimumValue > 0 && maximumValue > 0) {
    return Math.exp(Math.log(maximumValue) - ratio * (Math.log(maximumValue) - Math.log(minimumValue)));
  }
  if (axisScaleType === 2 && minimumValue < 0 && maximumValue < 0) {
    return -Math.exp(Math.log(Math.abs(maximumValue)) + ratio * (Math.log(Math.abs(minimumValue)) - Math.log(Math.abs(maximumValue))));
  }
  return maximumValue - ratio * (maximumValue - minimumValue);
}

function cropValueRange(minimum: number, maximum: number, scaleType: number, [top, bottom]: [number, number]): { minimum: number; maximum: number } {
  if (maximum === minimum) maximum = minimum + 1;
  return {
    minimum: valueAtYAxisPosition(bottom, minimum, maximum, scaleType),
    maximum: valueAtYAxisPosition(top, minimum, maximum, scaleType),
  };
}

function formatAxisValue(value: number, decimalPlaces: number, exponentialFormat: boolean): string {
  return exponentialFormat ? value.toExponential(decimalPlaces) : value.toFixed(decimalPlaces);
}

function automaticDecimalPlaces(minimumValue: number, maximumValue: number, axisScaleType: number): number {
  const ticks = Array.from({ length: 6 }, (_value, index) =>
    valueAtYAxisPosition(index * 20, minimumValue, maximumValue, axisScaleType));
  const minimumStep = Math.min(...ticks.slice(1).map((value, index) => Math.abs(value - ticks[index]!)));
  if (!Number.isFinite(minimumStep) || minimumStep <= 0 || minimumStep >= 1) return 0;
  return clamp(Math.ceil(-Math.log10(minimumStep)), 0, 12);
}

function trendPointText(points: ReadonlyArray<{ x: number; y: number }>, lineType: number | undefined): string {
  if (lineType !== 2)
    return points.map(point => `${toCss(point.x)},${toCss(point.y)}`).join(" ");
  const result = [`${toCss(points[0]?.x ?? 0)},${toCss(points[0]?.y ?? 0)}`];
  for (let index = 1; index < points.length; index++) {
    const previous = points[index - 1]!;
    const point = points[index]!;
    result.push(`${toCss(point.x)},${toCss(previous.y)}`, `${toCss(point.x)},${toCss(point.y)}`);
  }
  return result.join(" ");
}

function renderTrendBars(pen: TrendPen, points: ReadonlyArray<{ x: number; y: number; value: number; uncertain: boolean }>,
  color: string, width: number, minimum: number, span: number, scaleType: number): string {
  let interval = Infinity;
  for (let i = 1; i < points.length; i++) {
    const delta = Math.abs(points[i]!.x - points[i - 1]!.x);
    if (delta > 0) interval = Math.min(interval, delta);
  }
  const size = Number.isFinite(interval) ? interval * clamp(pen.barWidthPercent ?? 50, 1, 100) / 100 : width;
  const zero = scaledValue(0, scaleType);
  const base = span && Number.isFinite(zero) ? clamp(100 - 100 * (zero - minimum) / span, 0, 100) : 100;
  return points.map(point => {
    const fill = trendSegmentColor(pen, color, point.value, point.uncertain);
    return `<rect x="${toCss(point.x - size / 2)}" y="${toCss(Math.min(base, point.y))}" width="${toCss(size)}" height="${toCss(Math.abs(point.y - base))}" fill="${escapeHtml(fill)}"></rect>`;
  }).join("");
}

function renderTrendLine(
  pen: TrendPen,
  points: ReadonlyArray<{ x: number; y: number; value: number; uncertain: boolean }>,
  pointText: string,
  color: string,
  width: number,
  exponentialFormat: boolean,
  decimalPlaces: number,
): string {
  const lineType = pen.lineType ?? 1;
  if (lineType === 0) return "";
  if (lineType === 3) {
    const unit = pen.unit?.trim() ? pen.unit : "";
    return points.filter((_point, index) => index % 5 === 0).map(point => {
      const valueColor = trendSegmentColor(pen, color, point.value, point.uncertain);
      const y = pen.valueAlignment === "Top" ? 6 : pen.valueAlignment === "Bottom" ? 94 : 50;
      const label = formatAxisValue(point.value, decimalPlaces, exponentialFormat) + unit;
      return `<text x="${toCss(point.x)}" y="${toCss(y)}" fill="${escapeHtml(valueColor)}" font-size="4" text-anchor="middle" dominant-baseline="middle">${escapeHtml(label)}</text>`;
    }).join("");
  }
  if (!hasLimitColoring(pen))
    return `<polyline points="${pointText}" fill="none" stroke="${escapeHtml(color)}" stroke-width="${toCss(width)}" vector-effect="non-scaling-stroke"${dashAttribute(pen.style)}></polyline>`;
  return points.slice(1).map((point, pointIndex) => {
    const previous = points[pointIndex]!;
    if (lineType === 2) {
      const horizontalColor = trendSegmentColor(pen, color, previous.value, previous.uncertain || point.uncertain);
      const verticalColor = trendSegmentColor(pen, color, (previous.value + point.value) / 2, previous.uncertain || point.uncertain);
      return `${renderTrendSegment(previous.x, previous.y, point.x, previous.y, horizontalColor, width, pen.style)}${renderTrendSegment(point.x, previous.y, point.x, point.y, verticalColor, width, pen.style)}`;
    }
    return renderTrendSegment(previous.x, previous.y, point.x, point.y, trendSegmentColor(pen, color, (previous.value + point.value) / 2, previous.uncertain || point.uncertain), width, pen.style);
  }).join("");
}

function renderTrendSegment(x1: number, y1: number, x2: number, y2: number, color: string, width: number, style: number | undefined): string {
  return `<line x1="${toCss(x1)}" y1="${toCss(y1)}" x2="${toCss(x2)}" y2="${toCss(y2)}" stroke="${escapeHtml(color)}" stroke-width="${toCss(width)}" vector-effect="non-scaling-stroke"${dashAttribute(style)}></line>`;
}

function hasLimitColoring(pen: TrendPen): boolean {
  return pen.lowerLimitColoring === true && pen.lowerLimit !== undefined && pen.lowerLimitColor !== undefined
    || pen.upperLimitColoring === true && pen.upperLimit !== undefined && pen.upperLimitColor !== undefined
    || pen.uncertainColoring === true && pen.uncertainColor !== undefined;
}

function trendSegmentColor(pen: TrendPen, fallback: string, value: number, uncertain = false): string {
  if (uncertain && pen.uncertainColoring === true && pen.uncertainColor !== undefined)
    return pen.uncertainColor;
  if (pen.lowerLimitColoring === true && pen.lowerLimit !== undefined && value < pen.lowerLimit)
    return pen.lowerLimitColor ?? fallback;
  if (pen.upperLimitColoring === true && pen.upperLimit !== undefined && value > pen.upperLimit)
    return pen.upperLimitColor ?? fallback;
  return fallback;
}

function renderMarker(pen: TrendPen, color: string, x: number, y: number, size: number): string {
  const marker = Number(pen.marker ?? 0);
  if (marker === 2 || marker === 5)
    return `<circle cx="${toCss(x)}" cy="${toCss(y)}" r="${toCss(size)}" fill="${escapeHtml(color)}"></circle>`;
  return `<rect x="${toCss(x - size)}" y="${toCss(y - size)}" width="${toCss(size * 2)}" height="${toCss(size * 2)}" fill="${escapeHtml(color)}"></rect>`;
}

function markerRadius(pen: TrendPen, fallback: number): number {
  return pen.markerSize === undefined ? fallback : clamp(pen.markerSize / 2, 1, 8);
}

function dashAttribute(style: number | undefined): string {
  switch (style) {
    case 1: return ` stroke-dasharray="6 4"`;
    case 2: return ` stroke-dasharray="2 3"`;
    case 3: return ` stroke-dasharray="6 3 2 3"`;
    case 4: return ` stroke-dasharray="6 3 2 3 2 3"`;
    default: return "";
  }
}

function parsePens(value: string | null): TrendPen[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry, index) => {
      if (entry === null || typeof entry !== "object") return [];
      const source = entry as Record<string, unknown>;
      const pen: TrendPen = { number: finiteNumber(source.number, index + 1) };
      if (typeof source.name === "string") pen.name = source.name;
      if (typeof source.label === "string") pen.label = source.label;
      if (typeof source.trendWindowName === "string") pen.trendWindowName = source.trendWindowName;
      if (typeof source.timeAxisName === "string") pen.timeAxisName = source.timeAxisName;
      if (typeof source.xValueAxisName === "string") pen.xValueAxisName = source.xValueAxisName;
      if (typeof source.xDataSourceName === "string") pen.xDataSourceName = source.xDataSourceName;
      if (typeof source.yDataSourceName === "string") pen.yDataSourceName = source.yDataSourceName;
      if (typeof source.color === "string") pen.color = source.color;
      if (typeof source.visible === "boolean") pen.visible = source.visible;
      if (typeof source.width === "number" && Number.isFinite(source.width)) pen.width = source.width;
      if (typeof source.lineType === "number" && Number.isFinite(source.lineType)) pen.lineType = source.lineType;
      if (typeof source.barWidthPercent === "number" && Number.isFinite(source.barWidthPercent)) pen.barWidthPercent = source.barWidthPercent;
      if (typeof source.style === "number" && Number.isFinite(source.style)) pen.style = source.style;
      if (typeof source.fill === "boolean") pen.fill = source.fill;
      if (typeof source.fillColor === "string") pen.fillColor = source.fillColor;
      if (typeof source.lowerLimitColoring === "boolean") pen.lowerLimitColoring = source.lowerLimitColoring;
      if (typeof source.lowerLimit === "number" && Number.isFinite(source.lowerLimit)) pen.lowerLimit = source.lowerLimit;
      if (typeof source.lowerLimitColor === "string") pen.lowerLimitColor = source.lowerLimitColor;
      if (typeof source.upperLimitColoring === "boolean") pen.upperLimitColoring = source.upperLimitColoring;
      if (typeof source.upperLimit === "number" && Number.isFinite(source.upperLimit)) pen.upperLimit = source.upperLimit;
      if (typeof source.upperLimitColor === "string") pen.upperLimitColor = source.upperLimitColor;
      if (typeof source.uncertainColoring === "boolean") pen.uncertainColoring = source.uncertainColoring;
      if (typeof source.uncertainColor === "string") pen.uncertainColor = source.uncertainColor;
      if (typeof source.showAlarms === "boolean") pen.showAlarms = source.showAlarms;
      if (source.valueAlignment === "Top" || source.valueAlignment === "Center" || source.valueAlignment === "Bottom")
        pen.valueAlignment = source.valueAlignment;
      if (typeof source.marker === "string") pen.marker = source.marker;
      if (typeof source.markerColor === "string") pen.markerColor = source.markerColor;
      if (typeof source.markerSize === "number" && Number.isFinite(source.markerSize)) pen.markerSize = source.markerSize;
      if (typeof source.minimum === "number" && Number.isFinite(source.minimum)) pen.minimum = source.minimum;
      if (typeof source.maximum === "number" && Number.isFinite(source.maximum)) pen.maximum = source.maximum;
      if (typeof source.axisScaleType === "number" && Number.isFinite(source.axisScaleType)) pen.axisScaleType = source.axisScaleType;
      if (typeof source.exponentialFormat === "boolean") pen.exponentialFormat = source.exponentialFormat;
      if (typeof source.autoDecimalPlaces === "boolean") pen.autoDecimalPlaces = source.autoDecimalPlaces;
      if (typeof source.decimalPlaces === "number" && Number.isFinite(source.decimalPlaces)) pen.decimalPlaces = source.decimalPlaces;
      if (typeof source.valueAxisDivisionCount === "number" && Number.isFinite(source.valueAxisDivisionCount)) pen.valueAxisDivisionCount = source.valueAxisDivisionCount;
      if (typeof source.valueAxisAutoScale === "boolean") pen.valueAxisAutoScale = source.valueAxisAutoScale;
      if (typeof source.valueAxisName === "string") pen.valueAxisName = source.valueAxisName;
      if (typeof source.valueAxisVisible === "boolean") pen.valueAxisVisible = source.valueAxisVisible;
      if (typeof source.valueAxisColor === "string") pen.valueAxisColor = source.valueAxisColor;
      if (typeof source.valueAxisInTrendColor === "boolean") pen.valueAxisInTrendColor = source.valueAxisInTrendColor;
      if (source.valueAxisAlignment === "Left" || source.valueAxisAlignment === "Right") pen.valueAxisAlignment = source.valueAxisAlignment;
      if (typeof source.valueAxisLabel === "string") pen.valueAxisLabel = source.valueAxisLabel;
      if (typeof source.unit === "string") pen.unit = source.unit;
      return [pen];
    });
  } catch {
    return [];
  }
}

function readBooleanAttribute(element: Pick<Element, "getAttribute">, name: string, fallback: boolean): boolean {
  const value = element.getAttribute(name);
  if (value === null) return fallback;
  if (value.toLowerCase() === "false" || value === "0") return false;
  if (value.toLowerCase() === "true" || value === "1" || value === "") return true;
  return fallback;
}

function readNumberAttribute(element: Pick<Element, "getAttribute">, name: string, fallback: number): number {
  const source = element.getAttribute(name);
  const value = Number(source);
  return source !== null && Number.isFinite(value) ? value : fallback;
}

function finiteNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function normalizePenColor(value: string | undefined, index: number): string {
  const fallback = ["#0C66B0", "#D04A35", "#299447", "#8A55B4", "#D18B17"][index % 5]!;
  return normalizeCssColor(value, fallback);
}

function normalizeCssColor(value: string | null | undefined, fallback: string, allowTransparent = false): string {
  if (!value) return fallback;
  if (allowTransparent && value.toLowerCase() === "transparent") return "transparent";
  return /^(?:#[0-9a-f]{3}|#[0-9a-f]{4}|#[0-9a-f]{6}|#[0-9a-f]{8}|rgba?\([\d.,%\s]+\))$/iu.test(value) ? value : fallback;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

function normalizeTransparent(value: string, fallback: string): string {
  return value && value !== "rgba(0, 0, 0, 0)" ? value : fallback;
}

function toCss(value: number): string {
  return Number.isInteger(value) ? value.toString() : value.toFixed(3).replace(/\.?0+$/, "");
}

function toKebabCase(value: string): string {
  return value.replace(/([A-Z])/g, (_, character: string) => `-${character.toLowerCase()}`);
}

function fromKebabCase(value: string): string {
  return value.replace(/-([a-z])/g, (_, character: string) => character.toUpperCase());
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("\"", "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function escapeCss(value: string): string {
  return value.replaceAll("\\", "\\\\").replaceAll("\"", "\\\"").replaceAll("<", "\\3c ");
}

customElements.define("hmi-trend-control", HmiTrendControl);
