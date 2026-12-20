namespace BaseHmiTypes.Projects;

/// <summary>A named, device-wide set of screen assignments.</summary>
public class HmiMonitorLayout
{
    public string Name { get; set; } = string.Empty;
    public IReadOnlyList<HmiMonitorFields> Monitors { get; set; } = [];
}
