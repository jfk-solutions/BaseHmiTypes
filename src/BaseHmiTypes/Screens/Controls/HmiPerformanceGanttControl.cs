using BaseHmiTypes.Common;
using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Screens.Controls;

public class HmiPerformanceGanttControl : HmiControlWindowBase
{
    public HmiPerformanceSelection? Performance { get; set; }

    public IReadOnlyList<HmiPerformanceTimeRange>? TimeRanges { get; set; }

    public HmiDataPrintButton? PrintButton { get; set; }
    public HmiDataReloadButton? ReloadButton { get; set; }

    public HmiPerformanceGanttControl() => HmiObjectType = nameof(HmiPerformanceGanttControl);

    public HmiMultilingualText? Caption { get; set; }
    public HmiProperty<bool>? ShowTitle { get; set; }
    public HmiProperty<bool>? ShowToolbar { get; set; }
    public HmiProperty<bool>? ShowStatusBar { get; set; }
    public HmiProperty<bool>? ShowNumberColumn { get; set; }
    public HmiProperty<bool>? ShowEquipmentColumn { get; set; }
    public HmiProperty<bool>? ShowIndicatorColumn { get; set; }
    public HmiProperty<bool>? ShowPeriodColumn { get; set; }
    public HmiProperty<bool>? ShowFrequencyColumn { get; set; }
    public HmiProperty<bool>? UseEquipmentColor { get; set; }
    public HmiProperty<bool>? UseIndicatorColor { get; set; }
    public HmiProperty<HmiColor>? AlternateRowColor { get; set; }
    public IList<HmiPerformanceGanttItem> Equipment { get; } = new List<HmiPerformanceGanttItem>();
    public IList<HmiPerformanceGanttItem> Operands { get; } = new List<HmiPerformanceGanttItem>();
    public IList<HmiPerformanceGanttTimeframe> Timeframes { get; } = new List<HmiPerformanceGanttTimeframe>();
    public IList<HmiPerformanceGanttVisibility> VisibilityOverrides { get; } = new List<HmiPerformanceGanttVisibility>();
    public IList<HmiPerformanceGanttToolbarButton> ToolbarButtons { get; } = new List<HmiPerformanceGanttToolbarButton>();
}

public sealed record HmiPerformanceGanttItem(
    string Name, string? DisplayName, bool? Visible, string? Tooltip = null, HmiColor? BackgroundColor = null, HmiColor? ForegroundColor = null);

public sealed record HmiPerformanceGanttTimeframe(
    string Name, bool? Visible, int? Mode, string? Begin, string? End, int? Length, int? LengthUnit,
    int? InPast = null, int? InPastUnit = null);

public sealed record HmiPerformanceGanttVisibility(string Equipment, string Operand, int? IndicatorType, bool Visible);

public sealed record HmiPerformanceGanttToolbarButton(int? SourceId, string? Name, bool? Visible, HmiMultilingualText? Tooltip)
{
    public bool? Enabled { get; init; }
    public bool? Active { get; init; }
    public HmiPerformanceGanttZoomCommand? ZoomCommand { get; init; }
}

public enum HmiPerformanceGanttZoomCommand { Area, In, Out, Original }

public sealed record HmiPerformanceTimeRange(string Equipment, string Name, string Source,
    double Lower, double Upper, HmiColor? Color = null);
