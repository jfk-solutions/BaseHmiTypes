namespace BaseHmiTypes.Screens.Base;

public class HmiDotNetControlContainer : HmiContainerBase
{
    public HmiDotNetControlContainer()
    {
        HmiObjectType = BaseHmiTypes.Screens.Base.HmiObjectType.HmiDotNetControlContainer;
    }

    public string? HostTechnology { get; set; }

    /// <summary>The number of persisted state bytes, when available.</summary>
    public int? StateLength { get; set; }
}
