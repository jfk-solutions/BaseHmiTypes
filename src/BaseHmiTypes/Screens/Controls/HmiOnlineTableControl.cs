using BaseHmiTypes.Common;
using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Screens.Controls;

public class HmiOnlineTableControl : HmiControlWindowBase
{
    public HmiPerformanceSelection? Performance { get; set; }

    public HmiDataPrintButton? PrintButton { get; set; }
    public HmiDataReloadButton? ReloadButton { get; set; }

    public HmiOnlineTableControl() => HmiObjectType = nameof(HmiOnlineTableControl);
    public bool GroupValueColumnsByTime { get; set; } = true;

    public HmiProperty<string>? ArchiveName { get; set; }
    public HmiProperty<string>? DefaultFilterSQL { get; set; }
    public HmiProperty<string>? FilterSQL { get; set; }
    public HmiProperty<int>? SelectedId { get; set; }
    public HmiProperty<HmiColor>? SelectedRowColor { get; set; }
    public HmiProperty<HmiColor>? SelectedRowForegroundColor { get; set; }
    public HmiMultilingualText? Caption { get; set; }
    public HmiProperty<bool>? ShowTitle { get; set; }
    public HmiProperty<bool>? ShowColumnHeaders { get; set; }
    public HmiProperty<bool>? ShowRowLabels { get; set; }
    public HmiProperty<int>? ColumnHeaderSortTrigger { get; set; }
    public HmiProperty<int>? ColumnSortSequence { get; set; }
    public HmiProperty<bool>? ShowSortIcon { get; set; }
    public HmiProperty<bool>? ShowSortIndex { get; set; }
    public HmiProperty<bool>? ShowToolbar { get; set; }
    public HmiProperty<bool>? ShowToolbarTooltips { get; set; }
    public HmiProperty<int>? ToolbarAlignment { get; set; }
    public HmiProperty<int>? ToolbarButtonSize { get; set; }
    public HmiProperty<bool>? UseToolbarBackgroundColor { get; set; }
    public HmiProperty<HmiColor>? ToolbarBackgroundColor { get; set; }
    public HmiProperty<bool>? ShowStatusBar { get; set; }
    public HmiProperty<bool>? ShowStatusBarTooltips { get; set; }
    public HmiProperty<bool>? UseStatusBarBackgroundColor { get; set; }
    public HmiProperty<HmiColor>? StatusBarBackgroundColor { get; set; }
    public HmiProperty<HmiColor>? StatusBarForegroundColor { get; set; }
    public HmiFont? StatusBarFont { get; set; }
    public HmiProperty<HmiHorizontalAlignment>? ColumnHeaderAlignment { get; set; }
    public HmiProperty<bool>? UseAlternatingRowColors { get; set; }
    public HmiProperty<HmiColor>? AlternatingRowBackgroundColor { get; set; }
    public HmiProperty<HmiColor>? AlternatingRowForegroundColor { get; set; }
    public HmiProperty<bool>? UseColumnBackgroundColors { get; set; }
    public HmiProperty<bool>? UseColumnForegroundColors { get; set; }
    public HmiProperty<bool>? ShowHorizontalGridLines { get; set; }
    public HmiProperty<bool>? ShowVerticalGridLines { get; set; }
    public HmiProperty<HmiColor>? GridLineColor { get; set; }
    public HmiProperty<int>? GridLineWidth { get; set; }
    public string? ExportFileName { get; set; }
    public HmiProperty<int>? ExportSelection { get; set; }
    public HmiProperty<bool>? ExportShowDialog { get; set; }
    public HmiProperty<bool>? ExportFileNameChangeable { get; set; }
    public IList<HmiOnlineTableColumn> Columns { get; } = new List<HmiOnlineTableColumn>();
    public IList<HmiOnlineTableToolbarButton> ToolbarButtons { get; } = new List<HmiOnlineTableToolbarButton>();
    public IList<HmiOnlineTableStatusBarPanel> StatusBarPanels { get; } = new List<HmiOnlineTableStatusBarPanel>();
}

public enum HmiOnlineTableStatusBarPanelKind
{
    Text, SelectedRow, SelectedColumn, ConnectionState, Date, Time, TimeBase, QueryError
}

public sealed class HmiOnlineTableStatusBarPanel
{
    public string? Name { get; init; }
    public int? SourceId { get; init; }
    public int? IconId { get; init; }
    public HmiOnlineTableStatusBarPanelKind Kind { get; init; }
    public HmiProperty<bool>? Visible { get; set; }
    public HmiProperty<bool>? AutoSize { get; set; }
    public HmiProperty<int>? Width { get; set; }
    public HmiMultilingualText? Text { get; init; }
    public HmiMultilingualText? Tooltip { get; init; }
}

public sealed record HmiOnlineTableToolbarButton(
    int? SourceId, string? Name, HmiProperty<bool>? Visible, HmiProperty<bool>? BeginGroup,
    HmiMultilingualText? Text, HmiMultilingualText? Tooltip)
{
    public bool PrintsView { get; init; }
    public bool ExportsData { get; init; }
    public bool Editing { get; init; }
    public HmiProperty<bool>? Enabled { get; init; }
    public HmiProperty<bool>? Active { get; init; }
}

public sealed class HmiOnlineTableColumn
{
    public HmiProperty<bool>? ReadOnly { get; init; }
    public HmiProperty<int>? Length { get; init; }
    public string? Name { get; init; }
    public int? SourceId { get; init; }
    public HmiMultilingualText? Caption { get; init; }
    public bool IsTimeColumn { get; init; }
    public string? TimeColumnName { get; init; }
    public string? DataSourceName { get; init; }
    public string? SourceProviderId { get; init; }
    public HmiProperty<bool>? Visible { get; init; }
    public HmiProperty<bool>? HideTitleText { get; init; }
    public HmiProperty<bool>? HideText { get; init; }
    public HmiProperty<int>? SortDirection { get; init; }
    public HmiProperty<int>? SortIndex { get; init; }
    public HmiProperty<double>? Width { get; init; }
    public HmiProperty<HmiHorizontalAlignment>? Alignment { get; init; }
    public HmiProperty<HmiColor>? BackgroundColor { get; init; }
    public HmiProperty<HmiColor>? ForegroundColor { get; init; }
    public HmiProperty<int>? DecimalPlaces { get; init; }
    public HmiProperty<bool>? AutoDecimalPlaces { get; init; }
    public HmiProperty<bool>? ExponentialFormat { get; init; }
    public HmiProperty<bool>? ShowDate { get; init; }
    public string? DateFormat { get; init; }
    public string? TimeFormat { get; init; }
    public IList<HmiOnlineTableCellColorRule> ColorRules { get; } = new List<HmiOnlineTableCellColorRule>();
}

public enum HmiOnlineTableCellColorCondition
{
    BelowLimit,
    AboveLimit,
    UncertainText
}

public sealed record HmiOnlineTableCellColorRule(
    HmiOnlineTableCellColorCondition Condition, bool Enabled, double? Limit,
    HmiProperty<HmiColor>? BackgroundColor, HmiProperty<HmiColor>? ForegroundColor);

/// <summary>Optional quality annotation for a host-supplied cell value.</summary>
public sealed record HmiOnlineTableCellValue(object? Value, bool IsUncertain = false);
