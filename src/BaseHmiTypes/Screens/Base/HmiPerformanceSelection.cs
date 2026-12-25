using BaseHmiTypes.Common;
using BaseHmiTypes.Screens.Controls;

namespace BaseHmiTypes.Screens.Base;

/// <summary>Optional saved PerformanceMonitor selection shared by tables, timelines and embedded views.</summary>
public sealed class HmiPerformanceSelection
{
    public IReadOnlyList<HmiPerformanceGanttItem> Equipment { get; set; } = [];
    public IReadOnlyList<HmiPerformanceGanttItem> Operands { get; set; } = [];
    public IReadOnlyList<HmiPerformanceGanttItem> Kpis { get; set; } = [];
    public IReadOnlyList<HmiPerformanceGanttTimeframe> Timeframes { get; set; } = [];
    public IReadOnlyList<HmiPerformanceIndicator> Indicators { get; set; } = [];
    public IReadOnlyList<HmiNumericSource> NumericSources { get; set; } = [];
    public string? ContextGroupBy { get; set; }
    public IReadOnlyList<HmiSpecFilter> SpecFilters { get; set; } = [];
    public bool PerformanceToolbarVisible { get; set; }
    public bool PerformanceStatusVisible { get; set; }
    public IReadOnlyList<HmiPerformanceStatusElement> PerformanceStatusElements { get; set; } = [];
}

public sealed record HmiNumericSource(string Equipment, string Name, string Source);
public sealed record HmiSpecFilter(string Name, string? SpecId = null, int? Operator = null, string? Operand = null);
public sealed record HmiPerformanceStatusElement(string? Name, bool? Visible, HmiMultilingualText? Text);
public sealed record HmiPerformanceIndicator(string Equipment, string Name, IReadOnlyList<HmiPerformanceInput> Inputs,
    string? Unit = null, string? Formula = null, IReadOnlyList<HmiPerformanceOutput>? Outputs = null);
public sealed record HmiPerformanceOutput(string Cycle, string Tag);
public sealed record HmiPerformanceInput(string Equipment, string Name, string Kind, string? Source = null,
    IReadOnlyList<HmiHistoryState>? States = null);
public sealed record HmiHistoryState(string Name, double Minimum, double Maximum);
