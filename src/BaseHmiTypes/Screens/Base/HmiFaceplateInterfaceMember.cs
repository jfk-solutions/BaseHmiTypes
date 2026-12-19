namespace BaseHmiTypes.Screens.Base;

public class HmiFaceplateInterfaceMember
{
    public string? SourceId { get; set; }

    public IList<HmiFaceplateInterfaceConnection> Connections { get; } = new List<HmiFaceplateInterfaceConnection>();

    public string? Name { get; set; }

    public string? DataType { get; set; }

    public object? DefaultValue { get; set; }

    /// <summary>Relative fields allocated per instance when no external tag is bound.</summary>
    public IList<BaseHmiTypes.Tags.HmiTag>? LocalTags { get; set; }

    public bool IsTag { get; set; }
}
