namespace BaseHmiTypes.Projects;

/// <summary>Engineering identity and configuration of an HMI device.</summary>
public class HmiDeviceInfo
{
    public IReadOnlyList<HmiPaletteEntry>? DefaultColorPalette { get; set; }
    public HmiRootScreenMapping? RootScreenMapping { get; set; }

    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? DeviceType { get; set; }
    /// <summary>Runtime family of this device, if identified independently of the project.</summary>
    public HmiProjectSoftwareType? SoftwareType { get; set; }
    public HmiDeviceFrame? Frame { get; set; }
    public HmiDeviceFrameLedRouting? FrameLedRouting { get; set; }
    public string? StartScreenId { get; set; }
    /// <summary>Scale the root picture to the device display in full-screen runtime.</summary>
    public bool? FitPictureToDisplay { get; set; }
    /// <summary>Configured top-level window containing the start screen.</summary>
    public string? RootWindowName { get; set; }
    public string? ScreenHistory { get; set; }
    public int? PictureStackSize { get; set; }
    public string? ExclusiveControlTag { get; set; }
    public string? ExclusiveStatusTag { get; set; }
    public IReadOnlyList<HmiMonitorLayout>? MonitorLayouts { get; set; }
    public IReadOnlyList<HmiPictureNode>? PictureHierarchy { get; set; }
    public string? ClassicLayoutVersion { get; set; }
    public int? ClassicAlarmPageStyle { get; set; }
    public string? ClassicAlarmButtonPicture { get; set; }
    public string? ClassicAlarmListPicture { get; set; }
    public string? Author { get; set; }
    public string? Comment { get; set; }
}

public sealed record HmiPaletteEntry(int Index, string Name, uint Argb);
public sealed record HmiRootScreenMapping(string Tag, IReadOnlyList<HmiScreenRange> Ranges);
public sealed record HmiScreenRange(double From, double To, string Screen);
