namespace BaseHmiTypes.Connections;

/// <summary>Shared PLC data area. A device-wide pointer can still use a named connection.</summary>
public sealed class HmiAreaPointer
{
    public int? UserVersion { get; set; }
    public string Type { get; set; } = "";
    /// <summary>device or connection, if specified by the source.</summary>
    public string? Scope { get; set; }
    public string? Connection { get; set; }
    public string? Address { get; set; }
    /// <summary>Zero-based bit offset within a split logical area, independent of PLC addressing.</summary>
    public int? StartBit { get; set; }
    public int? Length { get; set; }
    public string? Unit { get; set; }
    public string? Cycle { get; set; }
    public bool? Enabled { get; set; }
    public bool? Supported { get; set; }
    public string? Name { get; set; }
    public string? Comment { get; set; }
}
