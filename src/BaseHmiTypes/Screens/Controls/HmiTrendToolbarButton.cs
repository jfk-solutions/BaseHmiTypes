using BaseHmiTypes.Common;
using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Screens.Controls;

/// <summary>Stored toolbar configuration; commands are not inferred from source identities.</summary>
public sealed class HmiTrendToolbarButton
{
    /// <summary>Native toolbar command ID, distinct from an opaque source type.</summary>
    public int? ControlId { get; set; }
    public int? CustomActionId { get; set; }
    public int? Activation { get; set; }
    public bool OpensProperties { get; set; }
    public bool TogglesValueRuler { get; set; }
    public bool TogglesStatisticsRulers { get; set; }
    public bool CalculatesStatistics { get; set; }
    public bool ExportsData { get; set; }
    public bool TogglesDisplayUpdate { get; set; }
    public bool TogglesRelativeAxis { get; set; }
    public bool SelectsTimeRange { get; set; }
    public bool SelectsTrends { get; set; }
    public HmiTrendZoomCommand? ZoomCommand { get; set; }
    public HmiTrendArchiveNavigation? ArchiveNavigation { get; set; }
    public HmiTrendForegroundNavigation? ForegroundNavigation { get; set; }
    public string? SourceType { get; set; }
    public HmiProperty<bool>? Visible { get; set; }
    public HmiProperty<bool>? Enabled { get; set; }
    public HmiProperty<bool>? Active { get; set; }
    public HmiProperty<bool>? BeginGroup { get; set; }
    public HmiProperty<int>? Order { get; set; }
    public HmiMultilingualText? Tooltip { get; set; }
}

public enum HmiTrendZoomCommand
{
    Area,
    Time,
    Value,
    Move,
    MoveValue,
    Original,
    BothAxes
}

public enum HmiTrendArchiveNavigation
{
    First,
    Previous,
    Next,
    Last
}

public enum HmiTrendForegroundNavigation
{
    Previous,
    Next
}
