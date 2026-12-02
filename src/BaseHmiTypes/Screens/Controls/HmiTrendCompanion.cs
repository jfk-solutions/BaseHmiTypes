using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Screens.Controls;

public class HmiTrendCompanion : HmiCompanionBase
{
    public string? SourceControlId { get; set; }
    public HmiProperty<string>? SourceControlName { get; set; }
    /// <summary>0: ruler, 1: statistics area, 2: statistics result.</summary>
    public HmiProperty<int>? Mode { get; set; }
    public HmiProperty<bool>? AutoShow { get; set; }
    public HmiProperty<bool>? AutoPosition { get; set; }
    public HmiProperty<bool>? ShareSpaceWithSourceControl { get; set; }
    public IList<HmiTrendCompanionColumn> Columns { get; } = new List<HmiTrendCompanionColumn>();
    public HmiProperty<bool>? AutoCompleteRows { get; set; }
    public HmiProperty<bool>? AutoCompleteColumns { get; set; }
    public HmiProperty<bool>? ShowRowLabels { get; set; }
    public HmiProperty<HmiHorizontalAlignment>? RowLabelAlignment { get; set; }
    public HmiProperty<bool>? ShowColumnHeaders { get; set; }
    public HmiProperty<HmiHorizontalAlignment>? ColumnHeaderAlignment { get; set; }
    public bool MatchColumnHeaderAlignmentToContent { get; set; }
    public HmiProperty<int>? ColumnHeaderSortTrigger { get; set; }
    public HmiProperty<int>? ColumnSortSequence { get; set; }
    public HmiProperty<bool>? ShowSortIcon { get; set; }
    public HmiProperty<bool>? ShowSortIndex { get; set; }
    public HmiProperty<bool>? ShortenCellContents { get; set; }
    public HmiProperty<bool>? ShortenColumnTitles { get; set; }
    public HmiProperty<double>? CellPaddingTop { get; set; }
    public HmiProperty<double>? CellPaddingRight { get; set; }
    public HmiProperty<double>? CellPaddingBottom { get; set; }
    public HmiProperty<double>? CellPaddingLeft { get; set; }
    public HmiProperty<HmiColor>? RowBackgroundColor { get; set; }
    public HmiProperty<HmiColor>? RowForegroundColor { get; set; }
    public HmiProperty<bool>? UseAlternatingRowColors { get; set; }
    public HmiProperty<bool>? UseSourceForegroundColors { get; set; }
    public HmiProperty<bool>? UseSourceBackgroundColors { get; set; }
    public HmiProperty<HmiColor>? AlternatingRowBackgroundColor { get; set; }
    public HmiProperty<HmiColor>? AlternatingRowForegroundColor { get; set; }
    public HmiProperty<HmiColor>? ColumnHeaderBackgroundColor { get; set; }
    public HmiProperty<HmiColor>? ColumnHeaderForegroundColor { get; set; }
    public HmiProperty<bool>? ShowHorizontalGridLines { get; set; }
    public HmiProperty<bool>? ShowVerticalGridLines { get; set; }
    public HmiProperty<int>? GridLineWidth { get; set; }
    public HmiProperty<HmiColor>? GridLineColor { get; set; }
    public HmiProperty<HmiColor>? ColumnHeaderGridLineColor { get; set; }
    public HmiProperty<int>? SelectionType { get; set; }
    public HmiProperty<int>? SelectionColoring { get; set; }
    public HmiProperty<bool>? UseSystemSelectionColors { get; set; }
    public HmiProperty<HmiColor>? SelectedCellBackgroundColor { get; set; }
    public HmiProperty<HmiColor>? SelectedCellForegroundColor { get; set; }
    public HmiProperty<HmiColor>? SelectedRowBackgroundColor { get; set; }
    public HmiProperty<HmiColor>? SelectedRowForegroundColor { get; set; }
    public HmiProperty<bool>? UseSelectedHeaderColors { get; set; }
    public HmiProperty<HmiColor>? SelectedHeaderBackgroundColor { get; set; }
    public HmiProperty<HmiColor>? SelectedHeaderForegroundColor { get; set; }
    public HmiProperty<int>? SelectionFrameMode { get; set; }
    public HmiProperty<int>? SelectionFrameWidth { get; set; }
    public HmiProperty<HmiColor>? SelectionFrameColor { get; set; }
    public HmiProperty<bool>? UseSystemSelectionFrameColor { get; set; }
    public IList<HmiTrendToolbarButton> ToolbarButtons { get; } = new List<HmiTrendToolbarButton>();
    public HmiProperty<bool>? ShowToolbar { get; set; }
    public HmiProperty<bool>? ShowToolbarTooltips { get; set; }
    public HmiProperty<HmiVerticalAlignment>? ToolbarAlignment { get; set; }
    public string? ExportFileName { get; set; }
    public string? ExportFormatName { get; set; }
    public HmiProperty<int>? ExportSelection { get; set; }
    public HmiProperty<bool>? ExportShowDialog { get; set; }
    public HmiProperty<bool>? ExportFileNameChangeable { get; set; }
    public HmiTrendCompanion()
    {
        HmiObjectType = BaseHmiTypes.Screens.Base.HmiObjectType.HmiTrendCompanion;
    }

}
