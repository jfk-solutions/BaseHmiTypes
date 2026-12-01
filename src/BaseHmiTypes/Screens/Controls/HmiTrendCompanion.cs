using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Screens.Controls;

public class HmiTrendCompanion : HmiCompanionBase
{
    public string? SourceControlId { get; set; }
    public HmiProperty<string>? SourceControlName { get; set; }
    /// <summary>0: ruler, 1: statistics area, 2: statistics result.</summary>
    public HmiProperty<int>? Mode { get; set; }
    public IList<HmiTrendCompanionColumn> Columns { get; } = new List<HmiTrendCompanionColumn>();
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
