namespace BaseHmiTypes.Screens.Base;

public class HmiOcxControl : HmiCustomWidgetContainer
{
    public HmiPerformanceSelection? Performance { get; set; }

    public HmiProperty<HmiComboBoxState>? ComboBox { get; set; }
    public HmiOfficeChart? OfficeChart { get; set; }
    public IReadOnlyList<IReadOnlyList<string>>? OfficeSheet { get; set; }
    public bool? PlcCodeViewer { get; set; }
    public string? PlcCodeMessage { get; set; }
    public string? PlcCodeDiagram { get; set; }
    public IReadOnlyList<HmiPlcCodeSignal>? PlcCodeSignals { get; set; }
    public HmiProcessDiagnosticOverview? ProcessDiagnostics { get; set; }
    public HmiCriteriaTable? CriteriaTable { get; set; }

    public HmiDataPrintButton? PrintButton { get; set; }
    public HmiDataReloadButton? ReloadButton { get; set; }

    public HmiOcxControl()
    {
        HmiObjectType = BaseHmiTypes.Screens.Base.HmiObjectType.HmiOcxControl;
    }

    public string? PickerMode { get; set; }
    public HmiProperty<string>? PickerValue { get; set; }

    public string? OcxGuid { get; set; }

    public string? OcxName { get; set; }

    public string? OcxProgramId { get; set; }

    public string? OcxFileName { get; set; }

    public string? OcxFileVersion { get; set; }

    public string? OcxTypeLibrary { get; set; }

    public string? OcxTypeLibraryVersion { get; set; }

    public byte[]? OcxState { get; set; }

    public string? OcxStateFormat { get; set; }

    /// <summary>
    /// XML document embedded in <see cref="OcxState"/>, when the source format exposes one.
    /// The original state bytes remain authoritative and are preserved unchanged.
    /// </summary>
    public string? OcxStateXml { get; set; }

    public HmiAxHostState? AxHostState { get; set; }
}

public sealed record HmiComboBoxState(IReadOnlyList<string> Entries, int Index);
public sealed record HmiOfficeChart(string Type, IReadOnlyList<string> Categories,
    IReadOnlyList<HmiOfficeSeries> Series, string? Title = null, string? Legend = null,
    string? Background = null, string? Border = null, bool? Percent = null);
public sealed record HmiOfficeSeries(IReadOnlyList<double> Values, string? Caption = null, string? Color = null);
public sealed record HmiPlcCodeSignal(string Name, bool? Trigger = null, bool? Live = null);
public sealed record HmiCriteriaTable(string Source, IReadOnlyList<string> Columns, IReadOnlyList<IReadOnlyList<string>>? Rows = null);
public sealed record HmiProcessDiagnosticOverview(string Controller, string Block, string Member,
    uint HeaderColor, uint HeaderTextColor, uint Background, uint Foreground,
    HmiProcessDiagnosticRow? Categories = null, HmiProcessDiagnosticRow? Supervision = null);
public sealed record HmiProcessDiagnosticRow(IReadOnlyList<HmiProcessDiagnosticCell> Cells,
    BaseHmiTypes.Common.HmiMultilingualText? Label = null);
public sealed record HmiProcessDiagnosticCell(int Index, BaseHmiTypes.Common.HmiMultilingualText Text,
    uint Color, bool? Active = null, HmiProperty<bool>? Signal = null);
