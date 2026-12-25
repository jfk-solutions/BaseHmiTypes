using BaseHmiTypes.Common;

namespace BaseHmiTypes.Screens.Base;

public class HmiFaceplateContainer : HmiContainerBase
{
    public bool? FitToContainer { get; set; }

    public HmiFaceplateContainer()
    {
        HmiObjectType = BaseHmiTypes.Screens.Base.HmiObjectType.HmiFaceplateContainer;
    }

    public HmiProperty<bool>? ShowTitle { get; set; }
    public HmiMultilingualText? Title { get; set; }
    public HmiFont? HeaderFont { get; set; }

    public string? FaceplateId { get; set; }

    public string? FaceplateName { get; set; }

    public string? FaceplateVersion { get; set; }

    public IList<HmiFaceplateInterfaceValue> InterfaceValues { get; } = new List<HmiFaceplateInterfaceValue>();
}
