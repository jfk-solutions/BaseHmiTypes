namespace BaseHmiTypes.Projects;

/// <summary>Screen names for one monitor. Empty assignments clear the corresponding field.</summary>
public class HmiMonitorFields
{
    /// <summary>One-based monitor number.</summary>
    public int Number { get; set; } = 1;
    public string? OverviewField { get; set; }
    public string? WorkField { get; set; }
    public string? ButtonField { get; set; }
    /// <summary>Index zero addresses the first overlay.</summary>
    public IReadOnlyList<string> TopFields { get; set; } = [];
}
