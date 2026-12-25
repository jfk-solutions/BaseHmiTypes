using BaseHmiTypes.Screens.Base;
using BaseHmiTypes.Screens.Controls;

namespace BaseHmiTypes.Converters.Html;

public class HmiHtmlConvertOptions
{
    public Func<BaseHmiTypes.Screens.Widgets.HmiIOField, string, HmiDateTimeInput?>? DateTimeInput { get; set; }
    public Func<BaseHmiTypes.Screens.HmiScreenWindow, CancellationToken, ValueTask<HmiScreenWindowRuntime?>>? ScreenWindowRuntime { get; set; }

    internal HmiScreenBase[] AncestorScreens { get; private set; } = [];
    internal string KeyPrefix { get; private set; } = "";

    internal HmiHtmlConvertOptions ForWindow(IDictionary<string, object> models, HmiHtmlConvertOptions parent,
        IList<HmiScreenBase> stack)
    {
        var copy = (HmiHtmlConvertOptions)MemberwiseClone();
        copy.ModelsByKey = models;
        copy.AncestorScreens = parent.AncestorScreens.Concat(stack).ToArray();
        copy.KeyPrefix = parent.KeyPrefix + "window:" + (parent.ModelsByKey?.Count ?? models.Count) + "/";
        return copy;
    }

    /// <summary>Optional interaction index populated during rendering. Supply a fresh map per mounted screen.</summary>
    public IDictionary<string, object>? ModelsByKey { get; set; }
    public Func<HmiScreenItemBase, HmiGraphSnapshot?>? GraphSnapshot { get; set; }
    public Func<HmiCustomWidgetContainer, byte[]?>? SimulatedWidgetSvg { get; set; }
    public Func<HmiCustomWidgetContainer, CancellationToken, ValueTask<IReadOnlyDictionary<string, HmiWidgetEvent>>>? SimulatedWidgetEvents { get; set; }
    public Func<IReadOnlyList<string>>? ScriptTrace { get; set; }
    public Func<HmiScreenItemBase, HmiAlarmDisplayData?>? AlarmSnapshot { get; set; }
    public Func<HmiOnlineTableControl, IReadOnlyCollection<int>?>? ArchiveSelection { get; set; }
    public IHmiPerformanceHistory? PerformanceHistory { get; set; }
    public Func<HmiTrendControlBase, HmiTrendSnapshot?>? TrendSnapshot { get; set; }

    /// <summary>Optional observation of actual renderer dispatch. Does not establish per-property support.</summary>
    public Action<HmiHtmlItemDiagnostic>? ItemDiagnostic { get; set; }

    public bool IncludeMetaCharset { get; set; } = true;
    /// <summary>Render invisible items and layers at half opacity for engineering previews without changing model visibility or opacity.</summary>
    public bool IncludeInvisibleItems { get; set; }
    public bool UseRuntimeLayerVisibility { get; set; }

    public int? CultureLcid { get; set; }
    /// <summary>Optional tag value snapshot for rendering mapped properties.</summary>
    public IReadOnlyDictionary<string, object?>? TagValues { get; set; }
    /// <summary>Evaluated tag-limit states keyed by the same scoped names as TagValues.</summary>
    public IReadOnlyDictionary<string, HmiTagLimitState>? TagLimitStates { get; set; }
    /// <summary>
    /// Supplies a table snapshot. The supplied order breaks ties in the table's saved sort, and
    /// is kept when there is no sort. Row keys are saved column names. A null result
    /// means the archive is unavailable. Use DateTimeOffset for timestamps and scalar values for cells.
    /// Wrap a cell in HmiOnlineTableCellValue to supply its quality.
    /// </summary>
    public Func<HmiOnlineTableControl, IReadOnlyList<IReadOnlyDictionary<string, object?>>?>? OnlineTableRows { get; set; }
    /// <summary>Supplies paired samples keyed by trend number, in their original order.</summary>
    public Func<HmiFunctionTrendControl, IReadOnlyList<HmiFunctionTrendSeries>?>? FunctionTrendSeries { get; set; }
    /// <summary>Supplies evaluated timeframes and operand intervals keyed by saved names.</summary>
    public Func<HmiPerformanceGanttControl, IReadOnlyList<HmiPerformanceGanttSnapshot>?>? PerformanceGanttSnapshots { get; set; }
    /// <summary>How the target visualization selects a row when a multi-bit mapping is active.</summary>
    public HmiMultiBitSelection MultiBitSelection { get; set; }
    /// <summary>Optional instance-aware resolution. A null result suppresses project fallback.</summary>
    public Func<BaseHmiTypes.Screens.Base.HmiScreenBase, CancellationToken, ValueTask<BaseHmiTypes.Screens.Base.HmiScreenBase?>>? TemplateResolver { get; set; }
    public Func<BaseHmiTypes.Screens.HmiScreenWindow, CancellationToken, ValueTask<BaseHmiTypes.Screens.Base.HmiScreenBase?>>? ScreenWindowResolver { get; set; }
    public Func<BaseHmiTypes.Screens.Base.HmiFaceplateContainer, CancellationToken, ValueTask<BaseHmiTypes.Screens.Base.HmiFaceplateType?>>? FaceplateResolver { get; set; }

    public string MissingScreenPlaceholderCssClass { get; set; } = "hmi-missing-screen";

    public string UnsupportedItemPlaceholderCssClass { get; set; } = "hmi-unsupported-item";
}

public enum HmiTagLimitState
{
    WithinLimits,
    AboveUpperLimit,
    BelowLowerLimit,
}

public sealed record HmiFunctionTrendSeries(int Number, IReadOnlyList<HmiFunctionTrendPoint> Points);

/// <summary>A missing coordinate or bad quality breaks the curve.</summary>
public sealed record HmiFunctionTrendPoint(double? X, double? Y, string? Quality = null)
{
    public bool? BreakBefore { get; init; }
}

public sealed record HmiPerformanceGanttSnapshot(
    string Timeframe, DateTimeOffset Start, DateTimeOffset End, IReadOnlyList<HmiPerformanceGanttLane> Lanes);

public sealed record HmiPerformanceGanttLane(
    string Equipment, string Operand, IReadOnlyList<HmiPerformanceGanttInterval> Intervals, double? PeriodSeconds = null, int? Frequency = null);

public sealed record HmiPerformanceGanttInterval(DateTimeOffset Start, DateTimeOffset End, string? Tooltip = null, HmiColor? Color = null);


public sealed class HmiHtmlItemDiagnostic
{
    public string? ItemId { get; set; }
    public string? ItemName { get; set; }
    public string? ModelType { get; set; }
    public string? HmiObjectType { get; set; }
    public string? SourceFormat { get; set; }
    public string? NativeTypeName { get; set; }
    public string? NativeSubtype { get; set; }
    public string? NativeClassName { get; set; }
    public string? NativeClassId { get; set; }
    public string? RendererRoute { get; set; }
    public bool IsPlaceholder { get; set; }
    public int ChildCount { get; set; }
    public IReadOnlyList<string> SourcePropertyNames { get; set; } = Array.Empty<string>();
}

public sealed record HmiDateTimeInput(string Text, string Part, string Initial);
public sealed record HmiScreenWindowRuntime(HmiScreenBase Screen, BaseHmiTypes.Projects.IHmiProject Project,
    HmiHtmlConvertOptions Options, IDictionary<string, object> ModelsByKey);
public sealed record HmiGraphSnapshot(string Title, string Status, double Zoom,
    IReadOnlyList<HmiGraphRow> Rows, bool OpenViewer = false, string? DiagramSvg = null);
public sealed record HmiGraphRow(string Label, bool Selected = false, bool Active = false);

/// <summary>Time coordinates use Unix milliseconds. An empty series suppresses preview waveforms.</summary>
public sealed record HmiTrendSnapshot(double From, double To, bool Running, IReadOnlyList<HmiTrendSeries> Series);
public sealed record HmiTrendSeries(int Number, IReadOnlyList<HmiTrendPoint> Points);
public sealed record HmiTrendPoint(double Time,
    [property: System.Text.Json.Serialization.JsonIgnore(Condition = System.Text.Json.Serialization.JsonIgnoreCondition.Never)]
    double? Value, string? Quality = null, bool? BreakBefore = null);

public interface IHmiPerformanceHistory
{
    bool Attached { get; }
    HmiHistoryWindow? Window(HmiPerformanceGanttTimeframe frame);
    HmiStateChanges? StateChanges(string source, IReadOnlyList<HmiHistoryState> states, HmiHistoryWindow? range = null);
    IReadOnlyList<HmiHistorySource> Sources(string tag, HmiHistoryWindow? range = null);
}

public sealed record HmiHistoryWindow(double From, double To);
public sealed record HmiStateChanges(IReadOnlyList<int> Entries, int Pairs, int Gaps, int Unmapped);
public sealed record HmiHistorySource(string Source, double From, double To, int Good, int Bad,
    double? Minimum = null, double? Maximum = null, double? Latest = null);
