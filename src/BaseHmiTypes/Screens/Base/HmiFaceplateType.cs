namespace BaseHmiTypes.Screens.Base;

public class HmiFaceplateType : HmiScreenBase
{
    public HmiFaceplateType()
    {
        HmiObjectType = BaseHmiTypes.Screens.Base.HmiObjectType.HmiFaceplateType;
        Kind = HmiScreenKind.Faceplate;
    }

    /// <summary>Private tag declarations with independent storage in every mounted instance.</summary>
    public IList<BaseHmiTypes.Tags.HmiTag> LocalTags { get; } = new List<BaseHmiTypes.Tags.HmiTag>();

    public string? Version { get; set; }

    public IList<HmiFaceplateInterfaceMember> InterfaceProperties { get; } = new List<HmiFaceplateInterfaceMember>();

    public IList<HmiFaceplateInterfaceMember> TagInterfaceProperties { get; } = new List<HmiFaceplateInterfaceMember>();
}
