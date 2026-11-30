using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Screens.Widgets;

public sealed class HmiPictureColorKey
{
    public HmiProperty<bool>? Enabled { get; init; }
    public HmiProperty<HmiColor>? Color { get; init; }
}
