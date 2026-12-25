namespace BaseHmiTypes.Screens.Controls;

/// <summary>Detached presentation data supplied by a runtime independently of PLC transport.</summary>
public sealed class HmiAlarmDisplayData
{
    public HmiAlarmToolbarRequest? ToolbarRequest { get; set; }
    public HmiAlarmPage? Page { get; set; }

    public HmiAlarmColumnOptions? ColumnOptions { get; set; }
    public IReadOnlyList<HmiAlarmOperatorSort>? OperatorSort { get; set; }
    public HmiAlarmOperatorFilter? OperatorFilter { get; set; }
    public IReadOnlyList<string> SelectedKeys { get; set; } = Array.Empty<string>();
    public IReadOnlyList<HmiAlarmDisplayRow> Rows { get; set; } = Array.Empty<HmiAlarmDisplayRow>();
}
public sealed class HmiAlarmColumnOptions
{
    public int? Activation { get; set; }
    public int Language { get; set; }
    public int Source { get; set; }
    public IReadOnlyList<string> Headings { get; set; } = Array.Empty<string>();
    public IReadOnlyList<int> Defaults { get; set; } = Array.Empty<int>();
    public IReadOnlyList<int>? Selected { get; set; }
}
public sealed class HmiAlarmOperatorSort
{
    public string Column { get; set; } = "";
    public bool Descending { get; set; }
}
public sealed class HmiAlarmDisplayRow
{
    public string Key { get; set; } = "";
    public string Text { get; set; } = "";
    public bool Active { get; set; }
    public bool CanAcknowledge { get; set; }
    public bool CanLoopIn { get; set; }
    public bool Acknowledged { get; set; }
    public IReadOnlyDictionary<string, string> Cells { get; set; } = new Dictionary<string, string>();
}

public sealed record HmiAlarmToolbarRequest(int Activation, string Command, int Language);
public sealed record HmiAlarmPage(int Index, int Count);
