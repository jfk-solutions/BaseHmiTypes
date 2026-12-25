using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Screens.Controls;

public class HmiSystemDiagnosisControl : HmiControlWindowBase
{
    public IReadOnlyList<IReadOnlyDictionary<string, string>>? ConfiguredRows { get; set; }

    public HmiSystemDiagnosisAppearance? Appearance { get; set; }

    public HmiSystemDiagnosisControl()
    {
        HmiObjectType = BaseHmiTypes.Screens.Base.HmiObjectType.HmiSystemDiagnosisControl;
    }

    public HmiSystemDiagnosisViewKind ViewKind { get; set; }
    public HmiProperty<HmiSystemDiagnosisViewType>? ViewType { get; set; }

    public HmiProperty<bool>? WrapAround { get; set; }

    public HmiProperty<HmiColor>? SelectionBackgroundColor { get; set; }

    public HmiProperty<HmiColor>? SelectionForegroundColor { get; set; }

    public HmiProperty<int>? GridSelectionMode { get; set; }

    public HmiProperty<bool>? SelectFullRow { get; set; }

    public HmiProperty<HmiColor>? SelectionBorderColor { get; set; }

    public HmiProperty<double>? SelectionBorderWidth { get; set; }

    public HmiProperty<bool>? ShowColumnHeadings { get; set; }

    public HmiProperty<int>? ColumnHeaderType { get; set; }

    public HmiProperty<int>? RowHeaderType { get; set; }

    public HmiProperty<bool>? ShowHorizontalGridLines { get; set; }

    public HmiProperty<bool>? ShowVerticalGridLines { get; set; }

    public HmiProperty<double>? RowHeight { get; set; }

    public HmiProperty<double>? CellPaddingLeft { get; set; }

    public HmiProperty<double>? CellPaddingTop { get; set; }

    public HmiProperty<double>? CellPaddingRight { get; set; }

    public HmiProperty<double>? CellPaddingBottom { get; set; }

    public HmiProperty<double>? GridLineWidth { get; set; }

    public HmiProperty<HmiColor>? GridLineColor { get; set; }

    public HmiProperty<int>? GridLineVisibility { get; set; }

    public HmiProperty<int>? HorizontalScrollBarVisibility { get; set; }

    public HmiProperty<int>? VerticalScrollBarVisibility { get; set; }

    public HmiProperty<bool>? ShowHorizontalScrollbar { get; set; }

    public HmiProperty<bool>? ShowVerticalScrollbar { get; set; }

    public HmiProperty<bool>? DetailsPaneVisible { get; set; }

    public HmiProperty<bool>? DetailsPaneAllowResize { get; set; }

    public HmiProperty<double>? DetailsPaneHeightPercent { get; set; }

    public HmiProperty<HmiColor>? DetailsPaneBackgroundColor { get; set; }

    public HmiProperty<HmiColor>? DetailsPaneForegroundColor { get; set; }

    public HmiFont? DetailsPaneFont { get; set; }

    public HmiProperty<bool>? ShowToolbar { get; set; }

    public HmiProperty<HmiColor>? ToolbarBackgroundColor { get; set; }

    public HmiProperty<HmiColor>? ToolbarForegroundColor { get; set; }

    public HmiFont? ToolbarFont { get; set; }

    public HmiProperty<string>? ToolbarIconSize { get; set; }

    public HmiProperty<bool>? ShowStatusBar { get; set; }

    public HmiProperty<HmiColor>? StatusBarBackgroundColor { get; set; }

    public HmiProperty<HmiColor>? StatusBarForegroundColor { get; set; }

    public HmiFont? StatusBarFont { get; set; }

    public HmiProperty<string>? StatusBarIconSize { get; set; }

    public HmiProperty<bool>? ShowTooltips { get; set; }

    public HmiProperty<bool>? AllowColumnResize { get; set; }

    public HmiProperty<bool>? AllowColumnReorder { get; set; }

    public HmiProperty<bool>? AllowFilterByColumn { get; set; }

    public HmiProperty<bool>? AllowSortByColumn { get; set; }

    public HmiProperty<bool>? DisplayContextMenu { get; set; }

    public HmiProperty<HmiAlarmRowDoubleClickAction>? RowDoubleClickAction { get; set; }

    public HmiProperty<bool>? DisplayErrorsInDialog { get; set; }

    public HmiProperty<bool>? ShowWaitingMessage { get; set; }

    public HmiProperty<HmiAlarmTimePrecision>? TimestampPrecision { get; set; }

    public IList<HmiSystemDiagnosisColumn> ColumnDefinitions { get; } = new List<HmiSystemDiagnosisColumn>();

    public IList<HmiAlarmToolbarButton> ToolbarButtons { get; } = new List<HmiAlarmToolbarButton>();

    public IList<HmiAlarmStatusBarPanel> StatusBarPanels { get; } = new List<HmiAlarmStatusBarPanel>();

    public HmiProperty<string>? DefaultFilter { get; set; }

    public IList<HmiAlarmDisplayFilter> DisplayFilters { get; } = new List<HmiAlarmDisplayFilter>();

    public HmiProperty<string>? SortOrder { get; set; }

    public IList<HmiSystemDiagnosisSortCriterion> SortCriteria { get; } = new List<HmiSystemDiagnosisSortCriterion>();

    public IList<HmiAlarmEventSubscription> EventSubscriptions { get; } = new List<HmiAlarmEventSubscription>();

    public IList<HmiAlarmStateAppearance> StateAppearances { get; } = new List<HmiAlarmStateAppearance>();
}
