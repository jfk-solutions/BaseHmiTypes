using BaseHmiTypes.Common;
using BaseHmiTypes.Screens.Base;

namespace BaseHmiTypes.Screens.Shapes;

public class HmiText : HmiSurfaceShapeBase
{
    public HmiText()
    {
        HmiObjectType = BaseHmiTypes.Screens.Base.HmiObjectType.HmiText;
    }

    public HmiProperty<HmiMultilingualText>? Text { get; set; }

    public HmiProperty<HmiMultilingualText>? AlternateText { get; set; }
    /// <summary>Keeps the text opaque when its background and border are partially transparent.</summary>
    public bool KeepTextOpaqueUnderPartialTransparency { get; set; }

    public HmiProperty<int>? TextWrapping { get; set; }

    public HmiProperty<int>? TextTrimming { get; set; }

    /// <summary>
    /// Gets or sets whether text stretches or shrinks when the object is resized.
    /// </summary>
    public HmiProperty<bool>? SizeToFit { get; set; }

    public HmiFont? Font { get; set; }

    public HmiProperty<HmiHorizontalAlignment>? HorizontalAlignment { get; set; }

    public HmiProperty<HmiVerticalAlignment>? VerticalAlignment { get; set; }

    /// <summary>Draws borders wider than one pixel inside the frame when true, or centered on it when false.</summary>
    public HmiProperty<bool>? DrawStrokeInsideFrame { get; set; }
    public HmiProperty<bool>? ReadOnly { get; set; }

}
